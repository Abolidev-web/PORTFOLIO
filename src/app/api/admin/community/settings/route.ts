import { NextResponse } from "next/server";
import { logAudit } from "@/lib/db/repositories";
import { errorResponse } from "@/lib/errors";
import { getCommunitySettings, updateCommunitySettings } from "@/lib/community/repository";
import { settingsSchema } from "@/lib/community/validation";
import { requireCommunityPermission } from "@/lib/community/permissions";
import { assertSameOrigin } from "@/lib/security/request";
import { readJsonLimited } from "@/lib/community/request";

export const runtime = "nodejs";

export async function GET() {
  try {
    await requireCommunityPermission("settings");
    return NextResponse.json({ ok: true, settings: getCommunitySettings() });
  } catch (error) { return errorResponse(error); }
}

export async function PUT(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("settings");
    const values = settingsSchema.parse(await readJsonLimited(request, 10_000));
    const settings = updateCommunitySettings(values as Record<string, string>);
    logAudit(admin.id, "update", "community_settings", "public", { keys: Object.keys(values) });
    return NextResponse.json({ ok: true, settings });
  } catch (error) { return errorResponse(error); }
}
