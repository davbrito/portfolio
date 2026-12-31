import type { Database } from "@/db";
import { rateLimits } from "@/db/schema";
import { sql } from "drizzle-orm";
import { v7 as uuidv7 } from "uuid";

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Límite simple por clave (normalmente IP) con ventana fija en la tabla
 * `rateLimits`. Suficiente para acciones públicas puntuales como el CV.
 *
 * Se resuelve en una sola sentencia `INSERT ... ON CONFLICT DO UPDATE`
 * mediante una CTE de Drizzle, de modo que PostgreSQL serializa las peticiones
 * concurrentes por clave sin carreras entre lectura y escritura.
 */
export async function checkRateLimit(
  db: Database,
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const now = Date.now();

  const rateLimitUpsert = db.$with("rate_limit_upsert").as(
    db
      .insert(rateLimits)
      .values({ id: uuidv7(), key, count: 1, lastRequest: now })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: {
          count: sql`
            CASE
              WHEN ${now} - ${rateLimits.lastRequest} >= ${windowMs} THEN 1
              WHEN ${rateLimits.count} >= ${limit} THEN ${limit + 1}
              ELSE ${rateLimits.count} + 1
            END
          `,
          lastRequest: sql`
            CASE
              WHEN ${now} - ${rateLimits.lastRequest} >= ${windowMs} THEN ${now}
              ELSE ${rateLimits.lastRequest}
            END
          `,
        },
      })
      .returning({ count: rateLimits.count, lastRequest: rateLimits.lastRequest }),
  );

  const [row] = await db.with(rateLimitUpsert).select().from(rateLimitUpsert);
  if (!row) throw new Error("No se pudo actualizar el límite de peticiones");

  const count = Number(row.count);
  const lastRequest = Number(row.lastRequest);
  const allowed = count <= limit;

  return {
    allowed,
    remaining: Math.max(0, limit - count),
    retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil((lastRequest + windowMs - now) / 1000)),
  };
}
