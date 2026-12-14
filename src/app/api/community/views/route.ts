import { NextResponse } from "next/server";
import { AppError, errorResponse } from "@/lib/errors";
import { recordCommunityView } from "@/lib/community/repository";
import { hashIp } from "@/lib/db/repositories";
import { clientIp, consumeRateLimit } from "@/lib/security/rate-limit";
import { assertSameOrigin } from "@/lib/security/request";
import { readJsonLimited } from "@/lib/community/request";

export const runtime = "nodejs";

const publicPath = /^\/(?:$|about|history|news|announcements|events|calendar|gallery|archive|donations|culture|staff|contact|search|privacy|live|blog)(?:\/[a-z0-9-]+)?\/?$/;

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const parsed = await readJsonLimited(request, 2_000);
    const body = parsed && typeof parsed === "object" ? parsed as { path?: unknown } : {};
    const path = typeof body.path === "string" ? body.path.split(/[?#]/, 1)[0].slice(0, 120) : "";
    if (!publicPath.test(path) || path.startsWith("/admin")) throw new AppError(400, "مسیر قابل ثبت نیست.", "INVALID_PATH");
    const ipHash = hashIp(clientIp(request));
    const limit = consumeRateLimit(`community-views:${ipHash}`, 180, 60 * 60 * 24);
    if (!limit.allowed) return NextResponse.json({ ok: true, recorded: false }, { status: 202 });
    recordCommunityView(path || "/", new Date().toISOString().slice(0, 10));
    return NextResponse.json({ ok: true, recorded: true }, { status: 202 });
  } catch (error) {
    return errorResponse(error);
  }
}
