import { NextResponse } from "next/server";
import { logAudit, updateSettings } from "@/lib/db/repositories";
import { errorResponse } from "@/lib/errors";
import { requireAdmin } from "@/lib/security/auth";
import { assertSameOrigin } from "@/lib/security/request";
import { settingsSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function PUT(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await requireAdmin();
    const values = settingsSchema.parse(await request.json());
    const settings = updateSettings(values);
    logAudit(admin.id, "update", "settings", "site", { keys: Object.keys(values) });
    return NextResponse.json({ ok: true, settings });
  } catch (error) {
    return errorResponse(error);
  }
}
