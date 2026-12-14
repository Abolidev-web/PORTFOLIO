import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/connection";
import { errorResponse } from "@/lib/errors";
import { requireCommunityPermission } from "@/lib/community/permissions";

export const runtime = "nodejs";

export async function GET() {
  try {
    await requireCommunityPermission("media");
    const rows = getDb()
      .prepare("SELECT id, original_name, size, mime_type, stored_name, created_at FROM uploads WHERE is_public = 1 ORDER BY created_at DESC LIMIT 100")
      .all() as Array<{
      id: string;
      original_name: string;
      size: number;
      mime_type: string;
      stored_name: string;
      created_at: string;
    }>;
    return NextResponse.json({
      ok: true,
      media: rows.map((row) => ({
        id: row.id,
        name: row.original_name,
        size: row.size,
        mimeType: row.mime_type,
        url: `/api/media/${row.stored_name}`,
        createdAt: row.created_at,
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
