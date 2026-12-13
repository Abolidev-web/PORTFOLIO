import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/lib/db/repositories";
import { absoluteSiteUrl, canonicalHref } from "@/lib/paths";
import { aurvanaDemo } from "@/lib/project-summary";
import { getRequestPreferences } from "@/lib/server-preferences";
import { AurvanaStore } from "./store";

export const viewport: Viewport = { colorScheme: "dark", themeColor: "#03050a" };

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestPreferences();
  const title = locale === "fa" ? "دموی فروشگاه هدفون Aurvana One" : "Aurvana One · Interactive store demo";
  const description = locale === "fa"
    ? "دموی تعاملی یک فروشگاه تک‌محصولی؛ رنگ هدفون را انتخاب کنید و خرید آزمایشی را بدون پرداخت واقعی تجربه کنید."
    : "Explore the Aurvana One headphones and try the cart and simulated checkout. A portfolio concept, not a real store.";
  const images = [{ url: absoluteSiteUrl("/images/projects/nova-commerce-concept.jpg"), alt: title }];
  return {
    title,
    description,
    alternates: { canonical: canonicalHref(aurvanaDemo.href) },
    openGraph: { title, description, url: absoluteSiteUrl(aurvanaDemo.href), images },
    twitter: { card: "summary_large_image", title, description, images },
    robots: { index: false, follow: true },
  };
}

export default function AurvanaPage() {
  if (!getProjectBySlug(aurvanaDemo.slug)?.isSample) notFound();
  return <AurvanaStore />;
}
