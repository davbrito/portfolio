import { config } from "dotenv";
import { definePrismaConfig } from "prisma/config";
import { defineConfig as definePostgresConfig, postgres18, postgresDriver } from "@prisma/orm-postgres/config";

config({ path: [".env", ".env.local"], quiet: true });

export default definePrismaConfig({
  orm: definePostgresConfig({
    contract: {
      path: "./prisma8/contract.prisma",
      requiredCapabilities: [...postgres18, ...postgresDriver],
    },
    output: "./prisma8/generated",
    db: {
      connection: process.env["DATABASE_URL"]!,
    },
  }),
});
