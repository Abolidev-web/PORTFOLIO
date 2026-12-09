import type { Locale, SearchItem } from "@/lib/db/types";
import { assetPath, IS_STATIC_EXPORT } from "@/lib/paths";
import { searchStaticIndex, type StaticSearchIndex } from "@/lib/static-search";

let staticIndexPromise: Promise<StaticSearchIndex> | null = null;

function loadStaticIndex(): Promise<StaticSearchIndex> {
  if (!staticIndexPromise) {
    staticIndexPromise = fetch(assetPath("/search-index.json"), { cache: "force-cache" })
      .then((response) => {
        if (!response.ok) throw new Error(`Search index unavailable (${response.status})`);
        return response.json() as Promise<StaticSearchIndex>;
      })
      .catch((error: unknown) => {
        staticIndexPromise = null;
        throw error;
      });
  }
  return staticIndexPromise;
}

export async function searchContentClient(query: string, locale: Locale, signal?: AbortSignal): Promise<SearchItem[]> {
  const clean = query.trim().slice(0, 80);
  if (clean.length < 2) return [];

  if (IS_STATIC_EXPORT) {
    const index = await loadStaticIndex();
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    return searchStaticIndex(index, clean, locale);
  }

  const response = await fetch(assetPath(`/api/search?q=${encodeURIComponent(clean)}&locale=${locale}`), { signal });
  if (!response.ok) throw new Error(`Search request failed (${response.status})`);
  const data = (await response.json()) as { results?: SearchItem[] };
  return data.results || [];
}
