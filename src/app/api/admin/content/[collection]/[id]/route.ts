import { NextResponse } from "next/server";
import { deleteContent, saveContent, serializeContent } from "@/lib/db/content-admin";
import { logAudit } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { isContentCollection } from "@/lib/admin-config";
import { requireCommunityPermission } from "@/lib/community/permissions";
import { assertSameOrigin } from "@/lib/security/request";

export const runtime = "nodejs";

function parseId(raw: string) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new AppError(400, "Invalid record id.", "INVALID_ID");
  return id;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ collection: string; id: string }> },
) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("settings");
    const { collection, id: rawId } = await params;
    if (!isContentCollection(collection)) throw new AppError(404, "Unknown collection.", "NOT_FOUND");
    const id = parseId(rawId);
    saveContent(collection, await request.json(), id);
    logAudit(admin.id, "update", collection, id);
    return NextResponse.json({ ok: true, id, items: serializeContent(collection) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ collection: string; id: string }> },
) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("settings");
    const { collection, id: rawId } = await params;
    if (!isContentCollection(collection)) throw new AppError(404, "Unknown collection.", "NOT_FOUND");
    const id = parseId(rawId);
    deleteContent(collection, id);
    logAudit(admin.id, "delete", collection, id);
    return NextResponse.json({ ok: true, items: serializeContent(collection) });
  } catch (error) {
    return errorResponse(error);
  }
}
