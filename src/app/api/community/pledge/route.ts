import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/connection";
import { AppError, errorResponse } from "@/lib/errors";
import { pledgeInputSchema } from "@/lib/community/validation";
import { assertSameOrigin } from "@/lib/security/request";
import { clientIp, consumeRateLimit } from "@/lib/security/rate-limit";
import { hashIp } from "@/lib/db/repositories";
import { readJsonLimited } from "@/lib/community/request";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const data = pledgeInputSchema.parse(await readJsonLimited(request, 8_000));
    const ipHash = hashIp(clientIp(request));
    const limit = consumeRateLimit(`community-pledge:${ipHash}`, 3, 60 * 60);
    if (!limit.allowed) throw new AppError(429, "درخواست‌های زیادی ثبت شده است. کمی بعد دوباره تلاش کنید.", "RATE_LIMITED", undefined, limit.retryAfterSeconds);
    getDb().prepare(`INSERT INTO community_pledges (name,phone,amount_toman,purpose,message)
      VALUES (?,?,?,?,?)`).run(data.name, data.phone, data.amountToman, data.purpose, data.message);
    return NextResponse.json({ ok: true, message: "درخواست تماس درباره نذر ثبت شد؛ این فرم پرداخت یا انتقال وجه انجام نمی‌دهد." }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
