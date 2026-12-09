import type { Locale, SearchItem } from "@/lib/db/types";

export type SearchResultType = SearchItem["type"];

export interface StaticSearchLocalized {
  title: string;
  excerpt: string;
  category: string;
  haystack: string;
}

export interface StaticSearchEntry {
  type: SearchResultType;
  href: string;
  isSample: boolean;
  fa: StaticSearchLocalized;
  en: StaticSearchLocalized;
}

export interface StaticSearchIndex {
  version: 1;
  generatedAt: string;
  entries: StaticSearchEntry[];
}

export const STATIC_SEARCH_TYPE_LIMITS: Record<SearchResultType, number> = {
  project: 5,
  service: 4,
  post: 5,
  faq: 3,
};

export const STATIC_SEARCH_MAX_RESULTS = 14;

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670]/g, "");
}

/**
 * Client-side equivalent of searchSite() for static exports: published entries are pre-grouped in the
 * same type order (projects, services, posts, faqs) and capped per type and overall.
 */
export function searchStaticIndex(index: StaticSearchIndex, query: string, locale: Locale): SearchItem[] {
  const needle = normalizeSearchText(query.trim()).slice(0, 80);
  if (needle.length < 2) return [];

  const counts: Record<SearchResultType, number> = { project: 0, service: 0, post: 0, faq: 0 };
  const results: SearchItem[] = [];
  const otherLocale: Locale = locale === "fa" ? "en" : "fa";

  for (const entry of index.entries) {
    if (counts[entry.type] >= STATIC_SEARCH_TYPE_LIMITS[entry.type]) continue;
    const current = entry[locale];
    const other = entry[otherLocale];
    const searchable = normalizeSearchText(`${current.haystack}\n${other.haystack}`);
    if (!searchable.includes(needle)) continue;

    counts[entry.type] += 1;
    results.push({
      type: entry.type,
      title: current.title,
      excerpt: current.excerpt,
      href: entry.href,
      category: current.category,
      isSample: entry.isSample,
    });
    if (results.length >= STATIC_SEARCH_MAX_RESULTS) break;
  }

  return results;
}
