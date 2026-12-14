import { z } from "zod";

const cleanText = (max: number) => z.string().trim().max(max);
const phoneDigitCount = (value: string) => [...value].filter((character) => /[0-9۰-۹٠-٩]/.test(character)).length;
const safePhone = z.string().trim().max(32).regex(/^[+\d۰-۹٠-٩()\-\s.]*$/, "شماره تماس معتبر نیست.").refine((value) => !value || phoneDigitCount(value) >= 7, "شماره تماس کوتاه است.");
const emptyOrEmail = z.string().trim().max(160).refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "ایمیل معتبر نیست.");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}, "تاریخ معتبر نیست.");
const iranLocalDateTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/).refine((value) => {
  const [datePart, timePart] = value.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day && hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}, "زمان معتبر نیست.");

export const contactInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: safePhone.default(""),
  email: emptyOrEmail.default(""),
  subject: cleanText(120).default(""),
  message: z.string().trim().min(10).max(2500),
  kind: z.enum(["general", "cooperation", "donation"]).default("general"),
  consent: z.literal(true),
}).refine((value) => Boolean(value.phone || value.email), { message: "یک راه تماس برای پاسخ‌گویی وارد کنید.", path: ["phone"] });

export const pledgeInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: safePhone.min(7),
  amountToman: z.preprocess((value) => value === "" || value === undefined ? undefined : value, z.coerce.number().int().min(0).max(2_000_000_000_000).optional()).transform((value) => value ?? null),
  purpose: z.string().trim().min(2).max(180),
  message: cleanText(1200).default(""),
  consent: z.literal(true),
});

const status = z.enum(["draft", "published"]);
const httpsOrLocal = z.string().trim().max(500).refine((value) => {
  if (!value) return true;
  if (value.startsWith("/")) return !value.startsWith("//") && !value.includes("..") && /^\/(images|api\/media)\/[a-zA-Z0-9._/-]+$/.test(value);
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}, "نشانی باید HTTPS یا رسانه‌ی محلی معتبر باشد.");

export const collectionSchemas = {
  announcements: z.object({
    title: z.string().trim().min(2).max(180), excerpt: cleanText(400).default(""), body: cleanText(8000).default(""),
    category: z.enum(["announcement", "notice"]), status, isPinned: z.boolean().default(false),
  }),
  events: z.object({
    title: z.string().trim().min(2).max(180), summary: cleanText(400).default(""), details: cleanText(8000).default(""),
    startsAt: iranLocalDateTime, endsAt: z.union([iranLocalDateTime, z.literal("")]).default(""),
    location: cleanText(180).default(""), eventKind: z.string().trim().min(2).max(80).default("مذهبی"),
    livestreamUrl: z.string().trim().max(500).url().refine((v) => v.startsWith("https://"), "پیوند پخش باید HTTPS باشد.").or(z.literal("")),
    streamStatus: z.enum(["scheduled", "live", "ended"]).default("scheduled"), status,
  }).refine((value) => value.streamStatus !== "live" || Boolean(value.livestreamUrl), { message: "برای اعلام پخش زنده، پیوند HTTPS لازم است.", path: ["livestreamUrl"] })
    .refine((value) => !value.endsAt || value.endsAt >= value.startsAt, { message: "زمان پایان باید بعد از زمان آغاز باشد.", path: ["endsAt"] }),
  media: z.object({
    title: z.string().trim().min(2).max(180), description: cleanText(800).default(""),
    mediaType: z.enum(["image", "audio", "video", "document"]), fileUrl: httpsOrLocal.refine(Boolean, "فایل یا پیوند رسانه لازم است."),
    thumbnailUrl: httpsOrLocal.default(""), status,
  }),
  staff: z.object({
    name: z.string().trim().min(2).max(100), roleTitle: z.string().trim().min(2).max(120), bio: cleanText(1000).default(""),
    photoUrl: httpsOrLocal.default(""), sortOrder: z.coerce.number().int().min(0).max(10000).default(0), status,
  }),
  donations: z.object({
    amountToman: z.coerce.number().int().positive().max(2_000_000_000_000), purpose: z.string().trim().min(2).max(180),
    receivedAt: isoDate, publicNote: cleanText(500).default(""), status: z.enum(["verified", "hidden"]).default("verified"),
  }),
} as const;

export const messageStatusSchema = z.object({ status: z.enum(["new", "read", "replied", "archived"]) });
export const pledgeStatusSchema = z.object({ status: z.enum(["new", "contacted", "completed", "cancelled"]) });
export const donationUpdateSchema = collectionSchemas.donations.partial();

export const settingsSchema = z.object({
  contactPhone: safePhone.default(""),
  contactEmail: emptyOrEmail.default(""),
  instagramUrl: z.string().trim().max(300).refine((v) => !v || /^https:\/\//.test(v), "فقط HTTPS مجاز است.").default(""),
  telegramUrl: z.string().trim().max(300).refine((v) => !v || /^https:\/\//.test(v), "فقط HTTPS مجاز است.").default(""),
  liveUrl: z.string().trim().max(500).refine((v) => !v || /^https:\/\//.test(v), "فقط HTTPS مجاز است.").default(""),
  liveStatus: z.enum(["offline", "live"]).default("offline"),
}).refine((v) => v.liveStatus !== "live" || Boolean(v.liveUrl), { message: "برای فعال‌کردن پخش زنده، پیوند HTTPS وارد کنید.", path: ["liveUrl"] });

export const newAdminSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  password: z.string().min(12).max(128).regex(/[A-Za-z]/).regex(/[0-9]/),
  role: z.enum(["owner", "editor", "finance", "media", "viewer"]),
});
export const adminRoleSchema = z.object({ role: z.enum(["owner", "editor", "finance", "media", "viewer"]) });
