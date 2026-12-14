import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/connection";
import { AppError, errorResponse } from "@/lib/errors";
import { contactInputSchema } from "@/lib/community/validation";
import { assertSameOrigin } from "@/lib/security/request";
import { clientIp, consumeRateLimit } from "@/lib/security/rate-limit";
import { hashIp } from "@/lib/db/repositories";
import { readJsonLimited } from "@/lib/community/request";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const data = contactInputSchema.parse(await readJsonLimited(request, 12_000));
    const ipHash = hashIp(clientIp(request));
    const limit = consumeRateLimit(`community-contact:${ipHash}`, 5, 60 * 60);
    if (!limit.allowed) throw new AppError(429, "درخواست‌های زیادی ثبت شده است. کمی بعد دوباره تلاش کنید.", "RATE_LIMITED", undefined, limit.retryAfterSeconds);
    getDb().prepare(`INSERT INTO community_messages (name,phone,email,subject,message,message_kind,consent)
      VALUES (?,?,?,?,?,?,1)`).run(data.name, data.phone, data.email.toLowerCase(), data.subject, data.message, data.kind);
    return NextResponse.json({ ok: true, message: "پیام شما ثبت شد. پاسخ‌گویی پس از بررسی انجام می‌شود." }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
