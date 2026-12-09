import { getSettings } from "@/lib/db/repositories";
import { siteBaseUrl } from "@/lib/paths";
import { buildVcard } from "@/lib/vcard";

export const runtime = "nodejs";

export async function GET() {
  const body = buildVcard(getSettings(), siteBaseUrl());
  return new Response(body, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'attachment; filename="syed-abolfazl.vcf"',
      "Cache-Control": "no-store",
    },
  });
}
