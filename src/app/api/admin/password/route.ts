import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/connection";
import { logAudit } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import {
  issueSession,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/security/auth";
import { requireCommunityPermission } from "@/lib/community/permissions";
import { hashPassword, verifyPassword } from "@/lib/security/password";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { assertSameOrigin } from "@/lib/security/request";
import { passwordSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("settings");
    const rate = consumeRateLimit(`password:${admin.id}`, 5, 30 * 60);
    if (!rate.allowed) {
      throw new AppError(429, "Too many password attempts.", "RATE_LIMITED", undefined, rate.retryAfterSeconds);
    }
    const input = passwordSchema.parse(await request.json());
    const db = getDb();
    const row = db.prepare("SELECT password_hash FROM admins WHERE id = ?").get(admin.id) as
      | { password_hash: string }
      | undefined;
    if (!row || !(await verifyPassword(input.currentPassword, row.password_hash))) {
      throw new AppError(403, "رمز عبور فعلی صحیح نیست.", "INVALID_CURRENT_PASSWORD");
    }
    const nextHash = await hashPassword(input.newPassword);
    db.transaction(() => {
      db.prepare("UPDATE admins SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(nextHash, admin.id);
      db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(admin.id);
    })();
    const session = await issueSession(admin, { userAgent: request.headers.get("user-agent") || undefined }, db);
    logAudit(admin.id, "password_changed", "admins", admin.id, {}, db);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(session.expiresAt));
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
