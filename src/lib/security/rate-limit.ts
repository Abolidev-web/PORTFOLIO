import { createHash } from "node:crypto";
import { getDb, type SqliteDatabase } from "@/lib/db/connection";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function consumeRateLimit(
  bucket: string,
  limit: number,
  windowSeconds: number,
  db: SqliteDatabase = getDb(),
): RateLimitResult {
  const now = Math.floor(Date.now() / 1000);
  const key = createHash("sha256").update(bucket).digest("hex");

  return db.transaction(() => {
    if (Math.floor(now / 60) % 10 === 0) {
      db.prepare("DELETE FROM rate_limits WHERE reset_at < ?").run(now - 60);
    }
    const current = db
      .prepare("SELECT hits, reset_at FROM rate_limits WHERE bucket = ?")
      .get(key) as { hits: number; reset_at: number } | undefined;

    if (!current || current.reset_at <= now) {
      const resetAt = now + windowSeconds;
      db.prepare(
        "INSERT INTO rate_limits (bucket, hits, reset_at) VALUES (?, 1, ?) ON CONFLICT(bucket) DO UPDATE SET hits = 1, reset_at = excluded.reset_at",
      ).run(key, resetAt);
      return { allowed: true, remaining: limit - 1, retryAfterSeconds: windowSeconds };
    }

    if (current.hits >= limit) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, current.reset_at - now),
      };
    }

    db.prepare("UPDATE rate_limits SET hits = hits + 1 WHERE bucket = ?").run(key);
    return {
      allowed: true,
      remaining: Math.max(0, limit - current.hits - 1),
      retryAfterSeconds: Math.max(1, current.reset_at - now),
    };
  })();
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim().slice(0, 64);
  return (request.headers.get("x-real-ip") || "local").trim().slice(0, 64);
}
