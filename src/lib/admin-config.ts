import type { ContentCollection } from "@/lib/db/types";

export type AdminFieldType = "text" | "textarea" | "number" | "checkbox" | "select" | "image";

export interface AdminFieldConfig {
  name: string;
  label: string;
  type: AdminFieldType;
  required?: boolean;
  half?: boolean;
  mono?: boolean;
  placeholder?: string;
  help?: string;
  rows?: number;
  options?: Array<{ value: string; label: string }>;
}

export interface CollectionConfig {
  slug: ContentCollection;
  title: string;
  singular: string;
  description: string;
  titleKey: string;
  secondaryKey?: string;
  hasSample?: boolean;
  fields: AdminFieldConfig[];
}

const publishFields: AdminFieldConfig[] = [
  { name: "isPublished", label: "نمایش عمومی", type: "checkbox", half: true },
  { name: "sortOrder", label: "ترتیب نمایش", type: "number", half: true },
];
const sampleField: AdminFieldConfig = {
  name: "isSample",
  label: "برچسب «نمونه» (برای محتوای واقعی غیرفعال کنید)",
  type: "checkbox",
  half: true,
};
const categoryOptions = [
  { value: "personal", label: "شخصی" },
  { value: "ecommerce", label: "فروشگاهی" },
  { value: "corporate", label: "شرکتی" },
  { value: "service", label: "خدماتی" },
  { value: "custom", label: "اختصاصی" },
  { value: "wordpress", label: "وردپرسی" },
];

export const collectionConfigs: Record<ContentCollection, CollectionConfig> = {
  projects: {
    slug: "projects",
    title: "نمونه‌کارها",
    singular: "نمونه‌کار",
    description: "مدیریت کارت‌ها و صفحات اختصاصی مطالعه موردی؛ پروژه مفهومی باید برچسب نمونه داشته باشد.",
    titleKey: "titleFa",
    secondaryKey: "slug",
    hasSample: true,
    fields: [
      { name: "titleFa", label: "عنوان فارسی", type: "text", required: true, half: true },
      { name: "titleEn", label: "English title", type: "text", required: true, half: true, mono: true },
      { name: "slug", label: "نامک انگلیسی (URL)", type: "text", required: true, half: true, mono: true, placeholder: "project-slug" },
      { name: "category", label: "دسته‌بندی", type: "select", required: true, half: true, options: categoryOptions },
      { name: "summaryFa", label: "خلاصه فارسی", type: "textarea", required: true, half: true, rows: 3 },
      { name: "summaryEn", label: "English summary", type: "textarea", required: true, half: true, rows: 3 },
      { name: "descriptionFa", label: "معرفی کامل فارسی", type: "textarea", half: true, rows: 4 },
      { name: "descriptionEn", label: "Full English overview", type: "textarea", half: true, rows: 4 },
      { name: "challengeFa", label: "چالش (فارسی)", type: "textarea", half: true, rows: 3 },
      { name: "challengeEn", label: "Challenge (English)", type: "textarea", half: true, rows: 3 },
      { name: "solutionFa", label: "راه‌حل (فارسی)", type: "textarea", half: true, rows: 3 },
      { name: "solutionEn", label: "Solution (English)", type: "textarea", half: true, rows: 3 },
      { name: "imageUrl", label: "تصویر کاور", type: "image", half: true },
      { name: "year", label: "سال یا Concept", type: "text", half: true },
      { name: "featuresFa", label: "ویژگی‌ها فارسی (هر خط یک مورد)", type: "textarea", half: true, rows: 3 },
      { name: "featuresEn", label: "Features EN (one per line)", type: "textarea", half: true, rows: 3 },
      { name: "tags", label: "برچسب‌ها (با ویرگول)", type: "text", half: true, placeholder: "UI/UX, Next.js" },
      { name: "stack", label: "فناوری‌ها (با ویرگول)", type: "text", half: true, placeholder: "TypeScript, SQLite" },
      sampleField,
      { name: "isFeatured", label: "نمایش شاخص", type: "checkbox", half: true },
      ...publishFields,
    ],
  },
  services: {
    slug: "services",
    title: "خدمات",
    singular: "خدمت",
    description: "خدمات قابل انتخاب در سایت و فرم ثبت سفارش.",
    titleKey: "titleFa",
    secondaryKey: "slug",
    hasSample: true,
    fields: [
      { name: "titleFa", label: "عنوان فارسی", type: "text", required: true, half: true },
      { name: "titleEn", label: "English title", type: "text", required: true, half: true, mono: true },
      { name: "slug", label: "نامک انگلیسی", type: "text", required: true, half: true, mono: true },
      { name: "icon", label: "نام آیکن Lucide", type: "text", half: true, mono: true, placeholder: "Code2" },
      { name: "summaryFa", label: "خلاصه فارسی", type: "textarea", required: true, half: true, rows: 3 },
      { name: "summaryEn", label: "English summary", type: "textarea", required: true, half: true, rows: 3 },
      { name: "descriptionFa", label: "توضیح فارسی", type: "textarea", half: true, rows: 3 },
      { name: "descriptionEn", label: "English description", type: "textarea", half: true, rows: 3 },
      { name: "featuresFa", label: "ویژگی‌ها فارسی (هر خط یک مورد)", type: "textarea", half: true, rows: 3 },
      { name: "featuresEn", label: "Features EN (one per line)", type: "textarea", half: true, rows: 3 },
      sampleField,
      ...publishFields,
    ],
  },
  packages: {
    slug: "packages",
    title: "بسته‌های تعرفه",
    singular: "بسته",
    description: "تعرفه‌های اولیه تا زمان نهایی‌شدن با برچسب نمونه نمایش داده می‌شوند.",
    titleKey: "nameFa",
    secondaryKey: "priceFa",
    hasSample: true,
    fields: [
      { name: "nameFa", label: "نام بسته فارسی", type: "text", required: true, half: true },
      { name: "nameEn", label: "English name", type: "text", required: true, half: true, mono: true },
      { name: "slug", label: "نامک انگلیسی", type: "text", required: true, half: true, mono: true },
      { name: "isPopular", label: "بسته پیشنهادی", type: "checkbox", half: true },
      { name: "priceFa", label: "قیمت / عبارت فارسی", type: "text", required: true, half: true },
      { name: "priceEn", label: "Price / English label", type: "text", required: true, half: true },
      { name: "unitFa", label: "واحد فارسی", type: "text", half: true },
      { name: "unitEn", label: "English unit", type: "text", half: true },
      { name: "timelineFa", label: "زمان تقریبی فارسی", type: "text", half: true },
      { name: "timelineEn", label: "English estimate", type: "text", half: true },
      { name: "taglineFa", label: "توضیح کوتاه فارسی", type: "textarea", required: true, half: true, rows: 2 },
      { name: "taglineEn", label: "English tagline", type: "textarea", required: true, half: true, rows: 2 },
      { name: "featuresFa", label: "امکانات فارسی (هر خط یک مورد)", type: "textarea", half: true, rows: 5 },
      { name: "featuresEn", label: "Features EN (one per line)", type: "textarea", half: true, rows: 5 },
      sampleField,
      ...publishFields,
    ],
  },
  posts: {
    slug: "posts",
    title: "مقالات وبلاگ",
    singular: "مقاله",
    description: "متن با سطرهای «## عنوان» و «- مورد» بدون اجرای HTML خام رندر می‌شود.",
    titleKey: "titleFa",
    secondaryKey: "categoryFa",
    hasSample: true,
    fields: [
      { name: "titleFa", label: "عنوان فارسی", type: "text", required: true, half: true },
      { name: "titleEn", label: "English title", type: "text", required: true, half: true, mono: true },
      { name: "slug", label: "نامک انگلیسی", type: "text", required: true, half: true, mono: true },
      { name: "readMinutes", label: "زمان مطالعه (دقیقه)", type: "number", half: true },
      { name: "categoryFa", label: "دسته فارسی", type: "text", required: true, half: true },
      { name: "categoryEn", label: "English category", type: "text", required: true, half: true },
      { name: "excerptFa", label: "چکیده فارسی", type: "textarea", required: true, half: true, rows: 3 },
      { name: "excerptEn", label: "English excerpt", type: "textarea", required: true, half: true, rows: 3 },
      { name: "coverUrl", label: "تصویر کاور", type: "image" },
      { name: "contentFa", label: "متن مقاله فارسی", type: "textarea", required: true, half: true, rows: 16 },
      { name: "contentEn", label: "English article body", type: "textarea", required: true, half: true, rows: 16 },
      sampleField,
      ...publishFields.filter((field) => field.name !== "sortOrder"),
    ],
  },
  testimonials: {
    slug: "testimonials",
    title: "نظرات مشتریان",
    singular: "نظر",
    description: "تنها نظرات تأییدشده را بدون برچسب نمونه منتشر کنید.",
    titleKey: "clientNameFa",
    secondaryKey: "roleFa",
    hasSample: true,
    fields: [
      { name: "clientNameFa", label: "نام / عنوان فارسی", type: "text", required: true, half: true },
      { name: "clientNameEn", label: "Name / English label", type: "text", required: true, half: true },
      { name: "roleFa", label: "نقش / توضیح فارسی", type: "text", required: true, half: true },
      { name: "roleEn", label: "English role / note", type: "text", required: true, half: true },
      { name: "initials", label: "حروف کوتاه آواتار", type: "text", half: true },
      { name: "rating", label: "امتیاز ۱ تا ۵ (اختیاری)", type: "number", half: true },
      { name: "quoteFa", label: "متن نظر فارسی", type: "textarea", required: true, half: true, rows: 5 },
      { name: "quoteEn", label: "English quote", type: "textarea", required: true, half: true, rows: 5 },
      sampleField,
      ...publishFields,
    ],
  },
  faqs: {
    slug: "faqs",
    title: "سؤالات متداول",
    singular: "سؤال",
    description: "پرسش‌وپاسخ‌های دو‌زبانه بخش پایانی سایت و جست‌وجو.",
    titleKey: "questionFa",
    secondaryKey: "questionEn",
    fields: [
      { name: "questionFa", label: "پرسش فارسی", type: "text", required: true, half: true },
      { name: "questionEn", label: "English question", type: "text", required: true, half: true },
      { name: "answerFa", label: "پاسخ فارسی", type: "textarea", required: true, half: true, rows: 5 },
      { name: "answerEn", label: "English answer", type: "textarea", required: true, half: true, rows: 5 },
      ...publishFields,
    ],
  },
};

export function isContentCollection(value: string): value is ContentCollection {
  return Object.prototype.hasOwnProperty.call(collectionConfigs, value);
}
