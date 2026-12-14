import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageViewTracker } from "@/components/layout/page-view-tracker";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export default function PublicSiteLayout({ children }: { children: ReactNode }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "حسینیه حضرت موسی بن جعفر (ع) روستای سیوجان",
        alternateName: "هیئت و مؤسسه حضرت موسی بن جعفر (ع)",
        url: `${siteUrl}/`,
        logo: `${siteUrl}/images/hosseiniyeh-seal.jpg`,
        description: "پایگاه رسمی اطلاع‌رسانی حسینیه حضرت موسی بن جعفر (ع) روستای سیوجان.",
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: "حسینیه حضرت موسی بن جعفر (ع)",
        url: `${siteUrl}/`,
        inLanguage: "fa-IR",
        publisher: { "@id": `${siteUrl}/#organization` },
        potentialAction: { "@type": "SearchAction", target: `${siteUrl}/search?q={search_term_string}`, "query-input": "required name=search_term_string" },
      },
    ],
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <SiteHeader />
    <main id="main-content">{children}</main>
    <SiteFooter />
    <PageViewTracker />
  </>;
}
