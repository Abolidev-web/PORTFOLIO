import { getUploadByStoredName, readUploadFile } from "@/lib/security/uploads";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const upload = getUploadByStoredName(name);
  if (!upload || upload.is_public !== 1 || upload.kind === "order" || !upload.mime_type.startsWith("image/")) {
    return new Response("Not found", { status: 404 });
  }
  const bytes = readUploadFile(upload.stored_name);
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": upload.mime_type,
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}
