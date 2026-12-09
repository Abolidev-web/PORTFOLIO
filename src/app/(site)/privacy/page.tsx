import type { Metadata } from "next";
import Link from "next/link";
import { BellRing, FileLock2, Fingerprint, FolderLock, Trash2 } from "lucide-react";
import { InnerHero } from "@/components/layout/inner-hero";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { canonicalHref } from "@/lib/paths";
import { getRequestPreferences } from "@/lib/server-preferences";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestPreferences();
  return { title: dictionaries[locale]["footer.privacy"], description: dictionaries[locale]["privacy.intro"], alternates: { canonical: canonicalHref("/privacy") } };
}

export default async function PrivacyPage() {
  const { locale } = await getRequestPreferences();
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const items = [
    { icon: FileLock2, title: t("privacy.dataTitle"), text: t("privacy.dataText") },
    { icon: FolderLock, title: t("privacy.filesTitle"), text: t("privacy.filesText") },
    { icon: Fingerprint, title: t("privacy.techTitle"), text: t("privacy.techText") },
    { icon: BellRing, title: t("privacy.notifyTitle"), text: t("privacy.notifyText") },
    { icon: Trash2, title: t("privacy.rightsTitle"), text: t("privacy.rightsText") },
  ];
  return (
    <>
      <InnerHero eyebrow={t("privacy.eyebrow")} title={t("privacy.title")} description={t("privacy.intro")} />
      <section className="section section-tight-top">
        <div className="container container-narrow privacy-list">
          {items.map(({ icon: Icon, title, text }, index) => (
            <article key={title} className="privacy-item surface-card" data-reveal>
              <span className="service-icon"><Icon size={20} /></span>
              <div><small className="mono">0{index + 1}</small><h2>{title}</h2><p>{text}</p></div>
            </article>
          ))}
          <Link href="/#order" className="button button-primary">{t("action.startProject")}</Link>
        </div>
      </section>
    </>
  );
}
