import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/connection";
import { logAudit } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { requireCommunityPermission } from "@/lib/community/permissions";
import { assertSameOrigin } from "@/lib/security/request";
import { removeUpload } from "@/lib/security/uploads";

export const runtime = "nodejs";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("media");
    const { id } = await params;
    const db = getDb();
    const media = db
      .prepare("SELECT id, stored_name, original_name FROM uploads WHERE id = ? AND is_public = 1")
      .get(id) as { id: string; stored_name: string; original_name: string } | undefined;
    if (!media) throw new AppError(404, "رسانه پیدا نشد.", "NOT_FOUND");

    const url = `/api/media/${media.stored_name}`;
    const usedBy: string[] = [];
    const count = (sql: string) => (db.prepare(sql).get(url) as { c: number }).c;
    if (count("SELECT COUNT(*) AS c FROM projects WHERE image_url = ?") > 0) usedBy.push("projects");
    if (count("SELECT COUNT(*) AS c FROM posts WHERE cover_url = ?") > 0) usedBy.push("posts");
    if (count("SELECT COUNT(*) AS c FROM settings WHERE value = ?") > 0) usedBy.push("settings");

    if (usedBy.length > 0) {
      throw new AppError(
        409,
        "این تصویر در محتوای سایت استفاده می‌شود؛ ابتدا آن را از بخش مربوطه جایگزین کنید.",
        "MEDIA_IN_USE",
        { usedBy },
      );
    }

    removeUpload(media.id, db);
    logAudit(admin.id, "delete", "media", media.id, { name: media.original_name }, db);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
