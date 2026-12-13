import { z } from "zod";
import { defaultSettings } from "@/lib/db/seed";
import { budgetSlugs } from "@/lib/i18n/dictionaries";
import { isSafeExternalUrl, isSafeMediaPath, toEnglishDigits } from "@/lib/utils";

const cleanSingleLine = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((value) => !/[\u0000-\u001f\u007f]/.test(value), "Control characters are not allowed.");

export const orderInputSchema = z.object({
  customerName: z.string().trim().min(2, "نام باید حداقل ۲ نویسه باشد.").max(80),
  email: z.string().trim().toLowerCase().email("ایمیل معتبر وارد کنید.").max(160),
  phone: z
    .string()
    .trim()
    .min(7, "شماره تماس معتبر وارد کنید.")
    .max(24)
    .transform(toEnglishDigits)
    .refine((value) => /^[+()0-9\s-]{7,24}$/.test(value) && value.replace(/\D/g, "").length >= 7, "شماره تماس معتبر نیست."),
  company: cleanSingleLine(120).optional().default(""),
  projectType: z.string().trim().min(2, "نوع پروژه را انتخاب کنید.").max(80).regex(/^[a-z0-9-]+$/),
  packageSlug: z.string().trim().max(80).regex(/^[a-z0-9-]*$/).optional().default(""),
  // Also accept submissions from older cached forms.
  budget: z.enum([...budgetSlugs, "under-20", "40-80", "80-plus"] as const, {
    message: "بازه بودجه را انتخاب کنید.",
  }),
  timeline: z.enum(["flexible", "1-month", "1-3-months", "urgent", "specific"]).optional().default("flexible"),
  description: z.string().trim().min(20, "توضیحات باید حداقل ۲۰ نویسه باشد.").max(6000),
  locale: z.enum(["fa", "en"]).optional().default("fa"),
  consent: z.literal(true, { message: "تأیید حریم خصوصی برای ثبت درخواست لازم است." }),
  website: z.string().max(0).optional().default(""),
  startedAt: z.coerce.number().int().nonnegative().optional(),
});

export const trackingSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^SYD-\d{4}-[A-Z0-9]{6,12}$/, "قالب کد پیگیری صحیح نیست."),
  contact: z.string().trim().min(5, "ایمیل یا شماره تماس ثبت‌شده را وارد کنید.").max(160),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(1).max(256),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(256),
  newPassword: z
    .string()
    .min(12, "رمز عبور باید حداقل ۱۲ نویسه باشد.")
    .max(128)
    .regex(/[a-zA-Z]/, "حداقل یک حرف لاتین لازم است.")
    .regex(/\d/, "حداقل یک عدد لازم است."),
});

export const orderPatchSchema = z
  .object({
    status: z.enum(["new", "reviewing", "quoted", "in_progress", "completed", "cancelled"]).optional(),
    publicNote: z.string().trim().max(2000).nullable().optional(),
    adminNotes: z.string().trim().max(4000).nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "No changes supplied.");

const localizedRequired = (max = 180) => ({
  titleFa: z.string().trim().min(2).max(max),
  titleEn: z.string().trim().min(2).max(max),
});

const commonContentFields = {
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(-9999).max(9999).default(0),
};

export const projectContentSchema = z.object({
  slug: z.string().trim().min(2).max(90).regex(/^[a-z0-9-]+$/),
  category: z.enum(["personal", "ecommerce", "corporate", "service", "custom", "wordpress"]),
  ...localizedRequired(),
  summaryFa: z.string().trim().min(5).max(500),
  summaryEn: z.string().trim().min(5).max(500),
  descriptionFa: z.string().trim().max(5000).default(""),
  descriptionEn: z.string().trim().max(5000).default(""),
  challengeFa: z.string().trim().max(3000).default(""),
  challengeEn: z.string().trim().max(3000).default(""),
  solutionFa: z.string().trim().max(3000).default(""),
  solutionEn: z.string().trim().max(3000).default(""),
  imageUrl: z.string().trim().max(300).refine(isSafeMediaPath, "Use a local project image or uploaded media.").default(""),
  year: cleanSingleLine(40).default(""),
  tags: z.string().max(400).default(""),
  featuresFa: z.string().max(2000).default(""),
  featuresEn: z.string().max(2000).default(""),
  stack: z.string().max(400).default(""),
  isSample: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  ...commonContentFields,
});

export const serviceContentSchema = z.object({
  slug: z.string().trim().min(2).max(90).regex(/^[a-z0-9-]+$/),
  icon: z.string().trim().max(40).regex(/^[A-Za-z0-9]+$/).default("Code2"),
  ...localizedRequired(),
  summaryFa: z.string().trim().min(5).max(500),
  summaryEn: z.string().trim().min(5).max(500),
  descriptionFa: z.string().trim().max(3000).default(""),
  descriptionEn: z.string().trim().max(3000).default(""),
  featuresFa: z.string().max(2000).default(""),
  featuresEn: z.string().max(2000).default(""),
  isSample: z.boolean().default(false),
  ...commonContentFields,
});

export const packageContentSchema = z.object({
  slug: z.string().trim().min(2).max(90).regex(/^[a-z0-9-]+$/),
  nameFa: z.string().trim().min(2).max(100),
  nameEn: z.string().trim().min(2).max(100),
  taglineFa: z.string().trim().min(3).max(300),
  taglineEn: z.string().trim().min(3).max(300),
  priceFa: z.string().trim().min(1).max(100),
  priceEn: z.string().trim().min(1).max(100),
  unitFa: z.string().trim().max(80).default("تومان"),
  unitEn: z.string().trim().max(80).default("Toman"),
  timelineFa: z.string().trim().max(100).default(""),
  timelineEn: z.string().trim().max(100).default(""),
  featuresFa: z.string().max(2500).default(""),
  featuresEn: z.string().max(2500).default(""),
  isPopular: z.boolean().default(false),
  isSample: z.boolean().default(true),
  ...commonContentFields,
});

export const postContentSchema = z.object({
  slug: z.string().trim().min(2).max(90).regex(/^[a-z0-9-]+$/),
  ...localizedRequired(220),
  excerptFa: z.string().trim().min(10).max(600),
  excerptEn: z.string().trim().min(10).max(600),
  contentFa: z.string().trim().min(30).max(40000),
  contentEn: z.string().trim().min(30).max(40000),
  categoryFa: z.string().trim().min(2).max(100),
  categoryEn: z.string().trim().min(2).max(100),
  coverUrl: z.string().trim().max(300).refine(isSafeMediaPath).default(""),
  readMinutes: z.coerce.number().int().min(1).max(120).default(5),
  isSample: z.boolean().default(true),
  publishedAt: z.string().trim().max(40).optional(),
  isPublished: z.boolean().default(true),
});

export const testimonialContentSchema = z.object({
  clientNameFa: z.string().trim().min(2).max(140),
  clientNameEn: z.string().trim().min(2).max(140),
  roleFa: z.string().trim().min(2).max(180),
  roleEn: z.string().trim().min(2).max(180),
  quoteFa: z.string().trim().min(10).max(1600),
  quoteEn: z.string().trim().min(10).max(1600),
  rating: z.union([z.literal(""), z.coerce.number().int().min(1).max(5)]).default(""),
  initials: z.string().trim().min(1).max(3).default("SA"),
  isSample: z.boolean().default(true),
  ...commonContentFields,
});

export const faqContentSchema = z.object({
  questionFa: z.string().trim().min(5).max(300),
  questionEn: z.string().trim().min(5).max(300),
  answerFa: z.string().trim().min(10).max(3000),
  answerEn: z.string().trim().min(10).max(3000),
  ...commonContentFields,
});

const settingsShape: Record<keyof typeof defaultSettings, z.ZodType<string>> = {
  brandName: cleanSingleLine(80).min(2),
  ownerNameFa: cleanSingleLine(100).min(2),
  ownerNameEn: cleanSingleLine(100).min(2),
  roleFa: cleanSingleLine(140).min(2),
  roleEn: cleanSingleLine(140).min(2),
  experienceYears: z.string().trim().regex(/^\d{1,2}$/),
  educationFa: cleanSingleLine(160),
  educationEn: cleanSingleLine(160),
  availabilityFa: cleanSingleLine(160),
  availabilityEn: cleanSingleLine(160),
  heroTitleFa: cleanSingleLine(160).min(3),
  heroTitleEn: cleanSingleLine(160).min(3),
  heroHighlightFa: cleanSingleLine(160).min(3),
  heroHighlightEn: cleanSingleLine(160).min(3),
  heroDescriptionFa: z.string().trim().min(20).max(800),
  heroDescriptionEn: z.string().trim().min(20).max(800),
  aboutFa: z.string().trim().min(20).max(3000),
  aboutEn: z.string().trim().min(20).max(3000),
  portraitUrl: z.string().trim().max(300).refine((v) => v === "" || isSafeMediaPath(v), "Upload an image or choose local media."),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().email().max(160)]),
  phone: cleanSingleLine(32).refine((v) => v === "" || /^[+()0-9\s-]{7,32}$/.test(toEnglishDigits(v)), "Invalid phone number."),
  rubikaId: cleanSingleLine(64).regex(/^[A-Za-z0-9_]*$/, "آیدی روبیکا را بدون @ یا لینک وارد کنید."),
  locationFa: cleanSingleLine(160),
  locationEn: cleanSingleLine(160),
  responseTimeFa: cleanSingleLine(160),
  responseTimeEn: cleanSingleLine(160),
  githubUrl: cleanSingleLine(300).refine(isSafeExternalUrl, "Invalid URL."),
  linkedinUrl: cleanSingleLine(300).refine(isSafeExternalUrl, "Invalid URL."),
  instagramUrl: cleanSingleLine(300).refine(isSafeExternalUrl, "Invalid URL."),
  telegramUrl: cleanSingleLine(300).refine(isSafeExternalUrl, "Invalid URL."),
  whatsappUrl: cleanSingleLine(300).refine(isSafeExternalUrl, "Invalid URL."),
  seoTitleFa: cleanSingleLine(180).min(5),
  seoTitleEn: cleanSingleLine(180).min(5),
  seoDescriptionFa: z.string().trim().min(20).max(320),
  seoDescriptionEn: z.string().trim().min(20).max(320),
};

export const settingsSchema = z.object(settingsShape);
