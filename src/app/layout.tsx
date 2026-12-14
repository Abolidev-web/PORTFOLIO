import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn/wght.css";
import "@fontsource-variable/inter/wght.css";
import "./globals.css";
import { AppProvider } from "@/components/providers/app-provider";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "حسینیه حضرت موسی بن جعفر (ع) روستای سیوجان | پایگاه رسمی",
    template: "%s | حسینیه حضرت موسی بن جعفر (ع)",
  },
  description: "پایگاه رسمی حسینیه حضرت موسی بن جعفر (ع) روستای سیوجان؛ اطلاع‌رسانی مراسم، اخبار، تاریخچه، آرشیو و راه‌های ارتباطی.",
  applicationName: "حسینیه حضرت موسی بن جعفر (ع)",
  authors: [{ name: "هیئت و مؤسسه حضرت موسی بن جعفر (ع)" }],
  publisher: "حسینیه حضرت موسی بن جعفر (ع) روستای سیوجان",
  keywords: ["حسینیه حضرت موسی بن جعفر", "روستای سیوجان", "هیئت", "مراسم مذهبی", "اطلاعیه حسینیه", "آرشیو مذهبی"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "حسینیه حضرت موسی بن جعفر (ع)",
    title: "حسینیه حضرت موسی بن جعفر (ع) روستای سیوجان",
    description: "پایگاه رسمی اطلاع‌رسانی هیئت و مؤسسه حضرت موسی بن جعفر (ع).",
    images: [{ url: "/images/hosseiniyeh-seal.jpg", width: 640, height: 640, alt: "نشان حسینیه حضرت موسی بن جعفر (ع)" }],
  },
  twitter: { card: "summary_large_image", title: "حسینیه حضرت موسی بن جعفر (ع) روستای سیوجان", images: ["/images/hosseiniyeh-seal.jpg"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  category: "religion",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
  themeColor: "#0b2a21",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fa" dir="rtl" data-theme="light" suppressHydrationWarning>
    <head><meta name="color-scheme" content="light" /></head>
    <body><AppProvider initialLocale="fa" initialTheme="light">{children}</AppProvider></body>
  </html>;
}
