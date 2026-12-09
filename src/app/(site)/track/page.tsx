import type { Metadata } from "next";
import { Suspense } from "react";
import { LockKeyhole, Radar } from "lucide-react";
import { InnerHero } from "@/components/layout/inner-hero";
import { TrackingForm } from "@/components/tracking/tracking-form";
import { listPackages, listServices } from "@/lib/db/repositories";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { canonicalHref } from "@/lib/paths";
import { getRequestPreferences } from "@/lib/server-preferences";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestPreferences();
  return {
    title: dictionaries[locale]["nav.track"],
    description: dictionaries[locale]["track.description"],
    alternates: { canonical: canonicalHref("/track") },
    robots: { index: false, follow: true },
  };
}

export default async function TrackPage() {
  const { locale } = await getRequestPreferences();
  const t = (key: DictionaryKey) => dictionaries[locale][key];

  return (
    <>
      <InnerHero
        eyebrow={t("track.eyebrow")}
        title={t("track.title")}
        description={t("track.description")}
        aside={
          <div className="tracking-assurance-card">
            <LockKeyhole size={24} />
            <strong>CODE + CONTACT</strong>
            <p>{t("track.description")}</p>
            <span><Radar size={14} />SYD-YYYY-XXXXXX</span>
          </div>
        }
      />
      <section className="section section-tight-top">
        <div className="container container-narrow">
          <Suspense fallback={<div className="form-loading">{t("common.loading")}</div>}>
            <TrackingForm services={listServices(true)} packages={listPackages(true)} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
