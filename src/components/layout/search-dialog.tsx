"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  FileQuestion,
  FileText,
  Layers3,
  LoaderCircle,
  Search,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { SampleBadge } from "@/components/ui/sample-badge";
import { searchContentClient } from "@/lib/client-search";
import type { SearchItem } from "@/lib/db/types";
import type { DictionaryKey } from "@/lib/i18n/dictionaries";
import { cx } from "@/lib/utils";

const typeIcons = {
  project: BriefcaseBusiness,
  service: Layers3,
  post: FileText,
  faq: FileQuestion,
};

export function SearchDialog() {
  const { searchOpen, setSearchOpen, locale, dir, t } = useApp();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  useEffect(() => {
    if (!searchOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previous;
    };
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const clean = query.trim();
    if (clean.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const items = await searchContentClient(clean, locale, controller.signal);
        setResults(items);
        setActiveIndex(0);
      } catch (error) {
        if ((error as Error).name !== "AbortError") setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 200);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale, searchOpen]);

  function updateQuery(value: string) {
    setQuery(value);
    if (value.trim().length < 2) {
      setResults([]);
      setLoading(false);
    }
  }

  function navigate(href: string) {
    setSearchOpen(false);
    router.push(href);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown" && results.length) {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp" && results.length) {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && results[activeIndex] && event.target === inputRef.current) {
      event.preventDefault();
      navigate(results[activeIndex].href);
    } else if (event.key === "Tab") {
      const focusable = panelRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  if (!searchOpen) return null;

  return (
    <div className="search-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}>
      <div ref={panelRef} className="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-dialog-title" onKeyDown={onKeyDown}>
        <div className="search-dialog-top">
          <h2 id="search-dialog-title">{t("search.title")}</h2>
          <button type="button" className="icon-button" onClick={() => setSearchOpen(false)} aria-label={t("nav.closeMenu")}>
            <X size={18} />
          </button>
        </div>
        <div className="search-input-wrap">
          {loading ? <LoaderCircle size={20} className="spin" /> : <Search size={20} />}
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder={t("search.placeholder")}
            aria-label={t("search.queryLabel")}
            autoComplete="off"
          />
          {query && (
            <button type="button" onClick={() => { updateQuery(""); inputRef.current?.focus(); }} aria-label="Clear">
              <X size={16} />
            </button>
          )}
        </div>
        <div className="search-results" aria-live="polite">
          {query.trim().length < 2 ? (
            <div className="search-empty">
              <p>{t("search.initial")}</p>
              <div className="search-quick-links">
                <button type="button" onClick={() => navigate("/work")}>{t("nav.work")}<Arrow size={14} /></button>
                <button type="button" onClick={() => navigate("/blog")}>{t("nav.blog")}<Arrow size={14} /></button>
                <button type="button" onClick={() => navigate("/track")}>{t("nav.track")}<Arrow size={14} /></button>
              </div>
            </div>
          ) : !loading && results.length === 0 ? (
            <div className="search-empty">
              <p>{t("common.noResults")}</p>
            </div>
          ) : (
            <>
              <div className="search-results-count mono">
                {results.length} {t("search.results")}
              </div>
              <ul>
                {results.map((item, index) => {
                  const Icon = typeIcons[item.type];
                  return (
                    <li key={`${item.type}-${item.href}`}>
                      <button
                        type="button"
                        className={cx("search-result-item", index === activeIndex && "is-active")}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => navigate(item.href)}
                      >
                        <span className="search-result-icon"><Icon size={18} /></span>
                        <span className="search-result-copy">
                          <span className="search-result-meta">
                            {t(`type.${item.type}` as DictionaryKey)} · {item.category}
                            {item.isSample && <SampleBadge subtle />}
                          </span>
                          <strong>{item.title}</strong>
                          <small>{item.excerpt}</small>
                        </span>
                        <Arrow size={16} className="search-result-arrow" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
        <div className="search-dialog-footer">
          <span>{t("search.hint")}</span>
          {query.trim().length >= 2 && (
            <button type="button" onClick={() => navigate(`/search?q=${encodeURIComponent(query.trim())}`)}>
              {t("search.fullPage")}<Arrow size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
