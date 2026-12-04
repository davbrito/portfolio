import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: [".env", ".env.local"], quiet: true });

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL!,
  },
  schemaFilter: ["public"],
  // Prisma's own migration ledger is intentionally left out of the Drizzle schema.
  tablesFilter: ["!_prisma_migrations"],
});
