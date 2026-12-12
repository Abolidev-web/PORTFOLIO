import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, Clock3 } from "lucide-react";
import { SampleBadge } from "@/components/ui/sample-badge";
import type { Locale, Post } from "@/lib/db/types";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { cardPreview } from "@/lib/card-preview";
import { assetPath } from "@/lib/paths";
import { formatDate, formatNumber } from "@/lib/utils";

export function PostCard({ post, locale, priority = false }: { post: Post; locale: Locale; priority?: boolean }) {
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const Arrow = locale === "fa" ? ArrowUpLeft : ArrowUpRight;
  return (
    <article className="post-card" data-reveal>
      <Link href={`/blog/${post.slug}`} className="post-media" tabIndex={-1} aria-hidden="true">
        {post.coverUrl ? (
          <Image src={assetPath(cardPreview(post.coverUrl))} alt="" fill priority={priority} sizes="(max-width: 800px) 100vw, 390px" className="post-image" />
        ) : (
          <div className="post-media-fallback">SYED / NOTES</div>
        )}
        <div className="post-badges">
          <span className="post-category">{post.category[locale]}</span>
          {post.isSample && <SampleBadge label={t("common.sampleArticle")} />}
        </div>
      </Link>
      <div className="post-body">
        <div className="post-meta">
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
          <span><Clock3 size={13} />{formatNumber(post.readMinutes, locale)} {t("common.readMinutes")}</span>
        </div>
        <h3><Link href={`/blog/${post.slug}`}>{post.title[locale]}</Link></h3>
        <p>{post.excerpt[locale]}</p>
        <Link href={`/blog/${post.slug}`} className="text-link">
          {t("action.readArticle")}<Arrow size={15} />
        </Link>
      </div>
    </article>
  );
}
