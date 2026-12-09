"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { PostCard } from "@/components/cards/post-card";
import { useApp } from "@/components/providers/app-provider";
import type { Post } from "@/lib/db/types";
import { cx, formatNumber } from "@/lib/utils";

export function BlogExplorer({ posts }: { posts: Post[] }) {
  const { locale, t } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const categories = useMemo(
    () => Array.from(new Set(posts.map((post) => post.category[locale]))),
    [posts, locale],
  );

  const filtered = useMemo(() => {
    const clean = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory = category === "all" || post.category[locale] === category;
      const haystack = `${post.title.fa} ${post.title.en} ${post.excerpt.fa} ${post.excerpt.en} ${post.content.fa} ${post.content.en}`.toLowerCase();
      return matchesCategory && (!clean || haystack.includes(clean));
    });
  }, [posts, category, query, locale]);

  return (
    <div className="blog-explorer">
      <div className="blog-toolbar" data-reveal>
        <div className="filter-pills">
          <button type="button" className={cx("filter-pill", category === "all" && "is-active")} onClick={() => setCategory("all")}>{t("blog.allCategories")}</button>
          {categories.map((item) => (
            <button key={item} type="button" className={cx("filter-pill", category === item && "is-active")} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </div>
        <label className="inline-search">
          <Search size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("blog.searchPlaceholder")} aria-label={t("nav.search")} />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear"><X size={14} /></button>}
        </label>
      </div>
      <p className="sr-only" aria-live="polite">{formatNumber(filtered.length, locale)} {t("search.results")}</p>
      {filtered.length ? (
        <div className="posts-grid">
          {filtered.map((post, index) => <PostCard key={post.id} post={post} locale={locale} priority={index < 3} />)}
        </div>
      ) : (
        <div className="empty-state"><p>{t("common.noResults")}</p></div>
      )}
    </div>
  );
}
