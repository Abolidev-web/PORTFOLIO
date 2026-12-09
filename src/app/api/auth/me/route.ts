import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/security/auth";
import { errorResponse } from "@/lib/errors";

export const runtime = "nodejs";

export async function GET() {
  try {
    const admin = await getCurrentAdmin();
    return NextResponse.json({ ok: true, authenticated: Boolean(admin), admin });
  } catch (error) {
    return errorResponse(error);
  }
}
