export type Locale = "fa" | "en";
export type Theme = "dark" | "light";

export type OrderStatus =
  | "new"
  | "reviewing"
  | "quoted"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface AdminUser {
  id: number;
  email: string;
  name: string;
}

export interface LocalizedString {
  fa: string;
  en: string;
}

export interface Service {
  id: number;
  slug: string;
  icon: string;
  title: LocalizedString;
  summary: LocalizedString;
  description: LocalizedString;
  features: { fa: string[]; en: string[] };
  isSample: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface Project {
  id: number;
  slug: string;
  category: string;
  title: LocalizedString;
  summary: LocalizedString;
  description: LocalizedString;
  challenge: LocalizedString;
  solution: LocalizedString;
  imageUrl: string;
  year: string;
  tags: string[];
  features: { fa: string[]; en: string[] };
  stack: string[];
  isSample: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface PackagePlan {
  id: number;
  slug: string;
  name: LocalizedString;
  tagline: LocalizedString;
  price: LocalizedString;
  unit: LocalizedString;
  timeline: LocalizedString;
  features: { fa: string[]; en: string[] };
  isPopular: boolean;
  isSample: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface Post {
  id: number;
  slug: string;
  title: LocalizedString;
  excerpt: LocalizedString;
  content: LocalizedString;
  category: LocalizedString;
  coverUrl: string;
  readMinutes: number;
  isSample: boolean;
  isPublished: boolean;
  publishedAt: string;
  updatedAt?: string;
}

export interface Testimonial {
  id: number;
  clientName: LocalizedString;
  role: LocalizedString;
  quote: LocalizedString;
  rating: number | null;
  initials: string;
  isSample: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface Faq {
  id: number;
  question: LocalizedString;
  answer: LocalizedString;
  isPublished: boolean;
  sortOrder: number;
}

export interface OrderAttachment {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface OrderEvent {
  id: number;
  status: OrderStatus;
  note: string | null;
  actor: string;
  createdAt: string;
}

export interface Order {
  id: number;
  trackingCode: string;
  customerName: string;
  email: string;
  phone: string;
  company: string | null;
  projectType: string;
  packageSlug: string | null;
  budget: string;
  timeline: string | null;
  description: string;
  attachment: OrderAttachment | null;
  locale: Locale;
  status: OrderStatus;
  publicNote: string | null;
  adminNotes: string | null;
  emailStatus: string;
  smsStatus: string;
  createdAt: string;
  updatedAt: string;
  events?: OrderEvent[];
}

export interface SiteSettings {
  brandName: string;
  ownerNameFa: string;
  ownerNameEn: string;
  roleFa: string;
  roleEn: string;
  experienceYears: string;
  educationFa: string;
  educationEn: string;
  availabilityFa: string;
  availabilityEn: string;
  heroTitleFa: string;
  heroTitleEn: string;
  heroHighlightFa: string;
  heroHighlightEn: string;
  heroDescriptionFa: string;
  heroDescriptionEn: string;
  aboutFa: string;
  aboutEn: string;
  portraitUrl: string;
  email: string;
  phone: string;
  rubikaId: string;
  locationFa: string;
  locationEn: string;
  responseTimeFa: string;
  responseTimeEn: string;
  githubUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  telegramUrl: string;
  whatsappUrl: string;
  seoTitleFa: string;
  seoTitleEn: string;
  seoDescriptionFa: string;
  seoDescriptionEn: string;
}

export interface HomeData {
  settings: SiteSettings;
  services: Service[];
  projects: Project[];
  packages: PackagePlan[];
  posts: Post[];
  testimonials: Testimonial[];
  faqs: Faq[];
}

export type ContentCollection =
  | "projects"
  | "services"
  | "packages"
  | "posts"
  | "testimonials"
  | "faqs";

export interface SearchItem {
  type: "project" | "service" | "post" | "faq";
  title: string;
  excerpt: string;
  href: string;
  category: string;
  isSample: boolean;
}
