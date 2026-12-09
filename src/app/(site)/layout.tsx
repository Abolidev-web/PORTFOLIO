import type { ReactNode } from "react";
import { FloatingTools } from "@/components/layout/floating-tools";
import { SearchDialog } from "@/components/layout/search-dialog";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getSettings } from "@/lib/db/repositories";
import { getRequestPreferences } from "@/lib/server-preferences";

export default async function PublicSiteLayout({ children }: { children: ReactNode }) {
  const { locale, theme } = await getRequestPreferences();
  const settings = getSettings();
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const sameAs = [settings.githubUrl, settings.linkedinUrl, settings.instagramUrl, settings.telegramUrl].filter(Boolean);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${base}/#person`,
        name: settings.ownerNameEn,
        alternateName: settings.ownerNameFa,
        jobTitle: settings.roleEn,
        description: locale === "fa" ? settings.aboutFa : settings.aboutEn,
        url: `${base}/`,
        ...(settings.portraitUrl ? { image: `${base}${settings.portraitUrl}` } : {}),
        ...(settings.email ? { email: `mailto:${settings.email}` } : {}),
        ...(sameAs.length ? { sameAs } : {}),
        knowsAbout: [
          "Web Design",
          "Web Development",
          "UI/UX Design",
          "Personal Websites",
          "E-commerce Websites",
          "Corporate Websites",
          "WordPress",
          "Next.js",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        name: "SYED ABOLFAZL",
        url: `${base}/`,
        inLanguage: ["fa-IR", "en"],
        publisher: { "@id": `${base}/#person` },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${base}/search?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        {locale === "fa" ? "پرش به محتوای اصلی" : "Skip to main content"}
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <SiteHeader />
      <main id="main-content">{children}</main>
      <SiteFooter />
      <SearchDialog key={`${locale}-${theme}`} />
      <FloatingTools />
    </>
  );
}
