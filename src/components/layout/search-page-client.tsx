"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpLeft, ArrowUpRight, BriefcaseBusiness, FileQuestion, FileText, Layers3, LoaderCircle, Search } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { SampleBadge } from "@/components/ui/sample-badge";
import { searchContentClient } from "@/lib/client-search";
import type { SearchItem } from "@/lib/db/types";
import type { DictionaryKey } from "@/lib/i18n/dictionaries";
import { searchFormAction } from "@/lib/paths";
import { formatNumber } from "@/lib/utils";

const icons = { project: BriefcaseBusiness, service: Layers3, post: FileText, faq: FileQuestion };

export function SearchPageClient() {
  const params = useSearchParams();
  const query = (params.get("q") || "").trim().slice(0, 80);
  return <SearchPageView key={query} query={query} />;
}

function SearchPageView({ query }: { query: string }) {
  const { locale, t } = useApp();
  const router = useRouter();
  const [draft, setDraft] = useState(query);
  const [results, setResults] = useState<SearchItem[]>([]);
  const [loading, setLoading] = useState(query.length >= 2);
  const Arrow = locale === "fa" ? ArrowUpLeft : ArrowUpRight;

  useEffect(() => {
    if (query.length < 2) return;
    const controller = new AbortController();
    let cancelled = false;
    searchContentClient(query, locale, controller.signal)
      .then((items) => {
        if (cancelled) return;
        setResults(items);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled || (error as Error).name === "AbortError") return;
        setResults([]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [query, locale]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = draft.trim().slice(0, 80);
    if (clean.length < 2) return;
    if (clean === query) return;
    setLoading(true);
    router.push(`/search?q=${encodeURIComponent(clean)}`);
  }

  return (
    <>
      <form action={searchFormAction()} method="get" className="search-page-form" onSubmit={onSubmit} role="search">
        {loading ? <LoaderCircle size={19} className="spin" /> : <Search size={19} />}
        <label htmlFor="full-search-q" className="sr-only">{t("search.queryLabel")}</label>
        <input
          id="full-search-q"
          name="q"
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t("search.placeholder")}
          minLength={2}
          maxLength={80}
          required
        />
        <button type="submit" className="button button-primary button-sm">{t("search.submit")}</button>
      </form>
      <section className="section section-tight-top">
        <div className="container container-narrow" aria-live="polite">
          {query.length >= 2 && !loading && (
            <p className="search-page-summary">
              <strong>{formatNumber(results.length, locale)} {t("search.results")}</strong> · <span>“{query}”</span>
            </p>
          )}
          {query.length >= 2 && !loading && results.length === 0 && (
            <div className="empty-state"><p>{t("common.noResults")}</p></div>
          )}
          <div className="search-page-results">
            {results.map((item) => {
              const Icon = icons[item.type];
              return (
                <Link key={`${item.type}-${item.href}`} href={item.href} className="search-page-item">
                  <span className="search-result-icon"><Icon size={20} /></span>
                  <div>
                    <div className="search-result-meta">{t(`type.${item.type}` as DictionaryKey)} · {item.category}{item.isSample && <SampleBadge subtle />}</div>
                    <h2>{item.title}</h2>
                    <p>{item.excerpt}</p>
                  </div>
                  <Arrow size={18} />
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
