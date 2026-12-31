import type { Database } from "@/db";
import { rateLimits } from "@/db/schema";
import { eq } from "drizzle-orm";
import { v7 as uuidv7 } from "uuid";

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Límite simple por clave (normalmente IP) con ventana fija en la tabla
 * `rateLimits`. Suficiente para acciones públicas puntuales como el CV.
 */
export async function checkRateLimit(
  db: Database,
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const now = Date.now();
  const [row] = await db.select().from(rateLimits).where(eq(rateLimits.key, key)).limit(1);

  if (!row) {
    await db.insert(rateLimits).values({ id: uuidv7(), key, count: 1, lastRequest: now });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (now - row.lastRequest >= windowMs) {
    await db.update(rateLimits).set({ count: 1, lastRequest: now }).where(eq(rateLimits.id, row.id));
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (row.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((row.lastRequest + windowMs - now) / 1000)),
    };
  }

  await db
    .update(rateLimits)
    .set({ count: row.count + 1 })
    .where(eq(rateLimits.id, row.id));
  return { allowed: true, remaining: limit - row.count - 1, retryAfterSeconds: 0 };
}
