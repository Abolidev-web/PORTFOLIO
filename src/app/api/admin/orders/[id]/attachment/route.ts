import { getOrderById } from "@/lib/db/repositories";
import { requireCommunityPermission } from "@/lib/community/permissions";
import { getUploadByStoredName, readUploadFile, safeContentDispositionFilename } from "@/lib/security/uploads";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireCommunityPermission("settings").catch(() => null);
  if (!admin) return new Response("Unauthorized", { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return new Response("Invalid id", { status: 400 });
  const order = getOrderById(id);
  if (!order?.attachment) return new Response("Not found", { status: 404 });
  const row = (
    await import("@/lib/db/connection")
  ).getDb()
    .prepare("SELECT stored_name FROM uploads WHERE id = ? AND kind = 'order'")
    .get(order.attachment.id) as { stored_name: string } | undefined;
  if (!row) return new Response("Not found", { status: 404 });
  const upload = getUploadByStoredName(row.stored_name);
  if (!upload || upload.kind !== "order") return new Response("Not found", { status: 404 });
  const bytes = readUploadFile(upload.stored_name);
  if (!bytes) return new Response("File missing", { status: 410 });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": upload.mime_type,
      "Content-Length": String(bytes.length),
      "Content-Disposition": safeContentDispositionFilename(upload.original_name),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
