import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getCurrentAdmin, revokeSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/security/auth";
import { logAudit } from "@/lib/db/repositories";
import { errorResponse } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/security/request";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await getCurrentAdmin();
    const jar = await cookies();
    const token = jar.get(SESSION_COOKIE)?.value;
    if (token) revokeSession(token);
    if (admin) logAudit(admin.id, "logout", "auth", admin.id);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
