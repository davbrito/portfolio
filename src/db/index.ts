import "@tanstack/react-start/server-only";

import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { DATABASE_URL } from "@/lib/server-env";
import { relations } from "./relations";
import * as schema from "./schema";

const pool = new Pool({ connectionString: DATABASE_URL });

// Keeps idle connections alive long enough for Vercel Fluid compute to reuse
// them, instead of being killed when the function invocation freezes.
attachDatabasePool(pool);

export const db = drizzle({ client: pool, relations });

export { schema };
export type Database = typeof db;
