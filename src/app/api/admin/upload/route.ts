import { NextResponse } from "next/server";
import { logAudit } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { requireCommunityPermission } from "@/lib/community/permissions";
import { assertSameOrigin } from "@/lib/security/request";
import { MEDIA_UPLOAD_MAX_BYTES, storeUploadedFile } from "@/lib/security/uploads";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("media");
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MEDIA_UPLOAD_MAX_BYTES + 32 * 1024) {
      throw new AppError(413, "Image exceeds the 5 MB limit.", "FILE_TOO_LARGE");
    }
    const form = await request.formData();
    const file = form.get("file");
    const kindValue = form.get("kind");
    const kind = kindValue === "portrait" ? "portrait" : "media";
    if (!(file instanceof File) || file.size === 0) {
      throw new AppError(422, "Choose a JPG, PNG or WebP image.", "FILE_REQUIRED");
    }
    const saved = await storeUploadedFile(file, kind);
    logAudit(admin.id, "upload", "media", saved.id, { kind, size: saved.size, mimeType: saved.mimeType });
    return NextResponse.json({ ok: true, upload: saved }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
