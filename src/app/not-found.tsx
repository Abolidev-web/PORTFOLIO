import Link from "next/link";
import { ArrowLeft, ArrowRight, Compass, Search } from "lucide-react";
import { FloatingTools } from "@/components/layout/floating-tools";
import { SearchDialog } from "@/components/layout/search-dialog";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BrandMark } from "@/components/ui/brand-mark";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { searchFormAction } from "@/lib/paths";
import { getRequestPreferences } from "@/lib/server-preferences";

export default async function NotFound() {
  const { locale } = await getRequestPreferences();
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const Arrow = locale === "fa" ? ArrowLeft : ArrowRight;
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="not-found-page">
        <div className="not-found-grid" aria-hidden="true" />
        <div className="container not-found-inner">
          <div className="not-found-code mono" dir="ltr" aria-hidden="true">4<span>0</span>4</div>
          <BrandMark />
          <p className="eyebrow"><span />{t("notFound.code")}</p>
          <h1>{t("notFound.title")}</h1>
          <p>{t("notFound.text")}</p>
          <form action={searchFormAction()} method="get" className="search-page-form not-found-search">
            <Search size={18} />
            <label htmlFor="nf-q" className="sr-only">{t("search.queryLabel")}</label>
            <input id="nf-q" name="q" minLength={2} maxLength={80} required placeholder={t("search.placeholder")} />
            <button type="submit" className="button button-primary button-sm">{t("search.submit")}</button>
          </form>
          <div className="not-found-links">
            <Link href="/" className="button button-primary"><Compass size={17} />{t("action.backHome")}</Link>
            <Link href="/work" className="button button-secondary">{t("nav.work")}<Arrow size={16} /></Link>
            <Link href="/track" className="button button-ghost">{t("nav.track")}</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
      <SearchDialog />
      <FloatingTools />
    </>
  );
}
