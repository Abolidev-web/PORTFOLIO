import { getCommunitySettings } from "@/lib/community/repository";
import { siteBaseUrl } from "@/lib/paths";

export const runtime = "nodejs";

function escapeVcard(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export async function GET() {
  const settings = getCommunitySettings();
  const name = "حسینیه حضرت موسی بن جعفر (ع)";
  const organization = "هیئت و مؤسسه حضرت موسی بن جعفر (ع)";
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVcard(name)};;;;`,
    `FN:${escapeVcard(name)}`,
    `ORG:${escapeVcard(organization)}`,
    `NOTE:${escapeVcard("روستای سیوجان")}`,
    `URL:${escapeVcard(siteBaseUrl())}`,
    ...(settings.contactEmail ? [`EMAIL;TYPE=INTERNET,WORK:${escapeVcard(settings.contactEmail)}`] : []),
    ...(settings.contactPhone ? [`TEL;TYPE=WORK,VOICE:${escapeVcard(settings.contactPhone)}`] : []),
    `REV:${new Date().toISOString()}`,
    "END:VCARD",
  ];
  return new Response(`\uFEFF${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'attachment; filename="hosseiniyeh-siojan.vcf"',
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
