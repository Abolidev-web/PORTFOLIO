import type { Metadata } from "next";
import { Suspense } from "react";
import { InnerHero } from "@/components/layout/inner-hero";
import { SearchPageClient } from "@/components/layout/search-page-client";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { getRequestPreferences } from "@/lib/server-preferences";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestPreferences();
  return { title: dictionaries[locale]["search.pageTitle"], robots: { index: false, follow: true } };
}

export default async function SearchPage() {
  const { locale } = await getRequestPreferences();
  const t = (key: DictionaryKey) => dictionaries[locale][key];

  return (
    <>
      <InnerHero eyebrow="SEARCH / SYED" title={t("search.pageTitle")} description={t("search.initial")}>
        <Suspense fallback={<div className="form-loading">{t("common.loading")}</div>}>
          <SearchPageClient />
        </Suspense>
      </InnerHero>
    </>
  );
}
