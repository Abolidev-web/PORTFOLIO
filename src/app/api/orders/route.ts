import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST() {
  return NextResponse.json(
    {
      ok: false,
      code: "LEGACY_ENDPOINT_DISABLED",
      message: "ثبت سفارش در پایگاه حسینیه فعال نیست؛ برای ارتباط از فرم تماس استفاده کنید.",
    },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}
