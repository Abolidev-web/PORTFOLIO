import { NextResponse } from "next/server";
import { defaultContentRecord, saveContent, serializeContent } from "@/lib/db/content-admin";
import { logAudit } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { isContentCollection } from "@/lib/admin-config";
import { requireCommunityPermission } from "@/lib/community/permissions";
import { assertSameOrigin } from "@/lib/security/request";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ collection: string }> }) {
  try {
    await requireCommunityPermission("settings");
    const { collection } = await params;
    if (!isContentCollection(collection)) throw new AppError(404, "Unknown collection.", "NOT_FOUND");
    return NextResponse.json({
      ok: true,
      items: serializeContent(collection),
      defaults: defaultContentRecord(collection),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ collection: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("settings");
    const { collection } = await params;
    if (!isContentCollection(collection)) throw new AppError(404, "Unknown collection.", "NOT_FOUND");
    const id = saveContent(collection, await request.json());
    logAudit(admin.id, "create", collection, id);
    return NextResponse.json({ ok: true, id, items: serializeContent(collection) }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
