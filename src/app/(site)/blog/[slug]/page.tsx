import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, Clock3, FlaskConical } from "lucide-react";
import { PostCard } from "@/components/cards/post-card";
import { ArticleBody } from "@/components/ui/article-body";
import { SampleBadge } from "@/components/ui/sample-badge";
import { getPostBySlug, listPosts } from "@/lib/db/repositories";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { absoluteSiteUrl, assetPath, canonicalHref, siteBaseUrl } from "@/lib/paths";
import { getRequestPreferences } from "@/lib/server-preferences";
import { formatDate, formatNumber } from "@/lib/utils";

export function generateStaticParams() {
  return listPosts(true).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getRequestPreferences();
  const post = getPostBySlug(slug);
  if (!post) return { title: "Not found", robots: { index: false, follow: false } };
  return {
    title: post.title[locale],
    description: post.excerpt[locale],
    alternates: { canonical: canonicalHref(`/blog/${post.slug}`) },
    openGraph: {
      type: "article",
      title: post.title[locale],
      description: post.excerpt[locale],
      publishedTime: post.publishedAt,
      ...(post.coverUrl ? { images: [{ url: absoluteSiteUrl(post.coverUrl), alt: post.title[locale] }] } : {}),
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, { locale }] = await Promise.all([params, getRequestPreferences()]);
  const post = getPostBySlug(slug);
  if (!post) notFound();
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const Back = locale === "fa" ? ArrowLeft : ArrowRight;
  const Diagonal = locale === "fa" ? ArrowUpLeft : ArrowUpRight;
  const related = listPosts(true).filter((item) => item.id !== post.id).slice(0, 2);
  const base = siteBaseUrl();
  const isoDate = (value: string) => new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`).toISOString();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title[locale],
    description: post.excerpt[locale],
    articleSection: post.category[locale],
    inLanguage: locale === "fa" ? "fa-IR" : "en",
    mainEntityOfPage: `${base}/blog/${post.slug}`,
    datePublished: isoDate(post.publishedAt),
    dateModified: post.updatedAt ? isoDate(post.updatedAt) : isoDate(post.publishedAt),
    author: { "@id": `${base}/#person` },
    publisher: { "@id": `${base}/#person` },
    ...(post.coverUrl ? { image: [`${base}${post.coverUrl}`] } : {}),
    isAccessibleForFree: true,
    ...(post.isSample ? { isBasedOn: "Sample editorial content" } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <article className="article-page">
        <header className="article-header">
          <div className="container article-header-inner">
            <Link href="/blog" className="back-link"><Back size={15} />{t("action.backToBlog")}</Link>
            <div className="article-badges">
              <span className="post-category">{post.category[locale]}</span>
              {post.isSample && <SampleBadge label={t("common.sampleArticle")} />}
            </div>
            <h1>{post.title[locale]}</h1>
            <p className="article-deck">{post.excerpt[locale]}</p>
            <div className="article-byline">
              <span className="about-avatar mono" dir="ltr">SA</span>
              <div><strong>SYED ABOLFAZL</strong><small>{t("hero.visualRole")}</small></div>
              <span className="byline-sep" />
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
              <span><Clock3 size={14} />{formatNumber(post.readMinutes, locale)} {t("common.readMinutes")}</span>
            </div>
          </div>
        </header>

        <div className="container article-content-wrap">
          {post.coverUrl && (
            <div className="article-cover" data-reveal>
              <Image src={assetPath(post.coverUrl)} alt="" width={1568} height={1000} priority sizes="(max-width: 1000px) 94vw, 920px" />
              {post.isSample && <span className="article-cover-note"><FlaskConical size={13} />{t("common.sample")}</span>}
            </div>
          )}
          <div className="article-body-column">
            <ArticleBody content={post.content[locale]} />
            <div className="article-end-cta">
              <p>{t("blog.shareHint")}</p>
              <Link href="/#order" className="button button-primary">{t("action.startProject")}<Diagonal size={16} /></Link>
            </div>
          </div>

          {related.length > 0 && (
            <section className="related-posts">
              <h2>{t("action.viewAllPosts")}</h2>
              <div className="posts-grid posts-grid-two">
                {related.map((item) => <PostCard key={item.id} post={item} locale={locale} />)}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
