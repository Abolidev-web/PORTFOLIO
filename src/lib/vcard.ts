import type { SiteSettings } from "@/lib/db/types";

export function vcardEscape(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export function buildVcard(settings: SiteSettings, siteUrl: string, now: Date = new Date()): string {
  const site = siteUrl.replace(/\/+$/, "");
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${vcardEscape(settings.ownerNameEn)};;;;`,
    `FN:${vcardEscape(settings.ownerNameEn)}`,
    `TITLE:${vcardEscape(settings.roleEn)}`,
    `NOTE:${vcardEscape(`${settings.educationEn} · ${settings.experienceYears} years experience`)}`,
    `URL:${vcardEscape(site)}`,
    ...(settings.email ? [`EMAIL;TYPE=INTERNET,WORK:${vcardEscape(settings.email)}`] : []),
    ...(settings.phone ? [`TEL;TYPE=WORK,VOICE:${vcardEscape(settings.phone)}`] : []),
    ...(settings.githubUrl ? [`X-SOCIALPROFILE;TYPE=github:${vcardEscape(settings.githubUrl)}`] : []),
    ...(settings.linkedinUrl ? [`X-SOCIALPROFILE;TYPE=linkedin:${vcardEscape(settings.linkedinUrl)}`] : []),
    `REV:${now.toISOString()}`,
    "END:VCARD",
  ];
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
