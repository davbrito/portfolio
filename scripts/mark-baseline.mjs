#!/usr/bin/env node
/**
 * Marks the first Drizzle migration (the baseline pulled from an existing
 * Prisma-managed database) as applied, without executing its DDL.
 *
 * Use this once against a database that already has the schema, before the
 * first deploy that runs `drizzle-kit migrate`. Fresh databases do not need it:
 * `drizzle-kit migrate` applies the baseline normally.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { config } from "dotenv";
import pg from "pg";

config({ path: [".env", ".env.local"], quiet: true });

const connectionString = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL_UNPOOLED or DATABASE_URL must be set");
  process.exit(1);
}

const migrationsDir = join(process.cwd(), "drizzle");
const migrations = readdirSync(migrationsDir)
  .filter((name) => /^\d{14}_/.test(name))
  .filter((name) => existsSync(join(migrationsDir, name, "migration.sql")))
  .sort();

const baseline = migrations[0];
if (!baseline) {
  console.error("No baseline migration found in ./drizzle");
  process.exit(1);
}

const migrationSql = readFileSync(join(migrationsDir, baseline, "migration.sql"), "utf8");
const hash = createHash("sha256").update(migrationSql).digest("hex");

// Drizzle RC stores the folder timestamp (UTC) in milliseconds.
const date = baseline.slice(0, 14);
const createdAt = Date.UTC(
  Number(date.slice(0, 4)),
  Number(date.slice(4, 6)) - 1,
  Number(date.slice(6, 8)),
  Number(date.slice(8, 10)),
  Number(date.slice(10, 12)),
  Number(date.slice(12, 14)),
);

const client = new pg.Client({ connectionString });

try {
  await client.connect();

  const { rows } = await client.query(`select to_regclass('public.users') is not null as "exists"`);
  if (!rows[0]?.exists) {
    console.log("Database is empty; nothing to baseline. Run `pnpm db:migrate` instead.");
    process.exit(0);
  }

  await client.query(`create schema if not exists drizzle`);
  await client.query(`
    create table if not exists drizzle.__drizzle_migrations (
      id serial primary key,
      hash text not null,
      created_at bigint,
      name text,
      applied_at timestamp with time zone default now()
    )
  `);

  const inserted = await client.query(
    `insert into drizzle.__drizzle_migrations (hash, created_at, name)
     select $1, $2, $3
     where not exists (
       select 1 from drizzle.__drizzle_migrations where name = $3
     )
     returning id`,
    [hash, createdAt, baseline],
  );

  if (inserted.rowCount) {
    console.log(`Baseline marked as applied: ${baseline}`);
  } else {
    console.log(`Baseline already marked as applied: ${baseline}`);
  }
} finally {
  await client.end();
}
