import { NextResponse } from "next/server";
import { hashIp, logAudit } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import {
  authenticateAdmin,
  issueSession,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/security/auth";
import { clientIp, consumeRateLimit } from "@/lib/security/rate-limit";
import { assertSameOrigin } from "@/lib/security/request";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const body = loginSchema.parse(await request.json());
    const ip = hashIp(clientIp(request));
    const ipRate = consumeRateLimit(`login:ip:${ip}`, 12, 15 * 60);
    const accountRate = consumeRateLimit(`login:account:${ip}:${body.email}`, 5, 15 * 60);
    if (!ipRate.allowed || !accountRate.allowed) {
      throw new AppError(
        429,
        "Too many sign-in attempts. Try again in 15 minutes.",
        "RATE_LIMITED",
        undefined,
        Math.max(ipRate.retryAfterSeconds, accountRate.retryAfterSeconds),
      );
    }

    const admin = await authenticateAdmin(body.email, body.password);
    if (!admin) {
      logAudit(null, "login_failed", "auth", null, { email: body.email });
      throw new AppError(401, "ایمیل یا رمز عبور صحیح نیست.", "INVALID_CREDENTIALS");
    }

    const session = await issueSession(admin, {
      userAgent: request.headers.get("user-agent") || undefined,
      ipHash: ip,
    });
    logAudit(admin.id, "login", "auth", admin.id);
    const response = NextResponse.json({ ok: true, admin });
    response.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(session.expiresAt));
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
