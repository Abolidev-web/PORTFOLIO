import type { Metadata } from "next";
import { BookOpenText, Languages } from "lucide-react";
import { BlogExplorer } from "@/components/blog/blog-explorer";
import { InnerHero } from "@/components/layout/inner-hero";
import { listPosts } from "@/lib/db/repositories";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { canonicalHref } from "@/lib/paths";
import { getRequestPreferences } from "@/lib/server-preferences";
import { formatNumber } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestPreferences();
  return {
    title: locale === "fa" ? "وبلاگ و مقالات طراحی و توسعه وب" : "Journal — Web Design & Development Notes",
    description: dictionaries[locale]["blog.description"],
    alternates: { canonical: canonicalHref("/blog") },
  };
}

export default async function BlogPage() {
  const { locale } = await getRequestPreferences();
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const posts = listPosts(true);
  const minutes = posts.reduce((sum, post) => sum + post.readMinutes, 0);

  return (
    <>
      <InnerHero
        eyebrow={t("blog.eyebrow")}
        title={t("blog.title")}
        description={t("blog.description")}
        aside={
          <div className="inner-stat-card">
            <div><BookOpenText size={18} /><strong>{formatNumber(posts.length, locale)}</strong><span>{t("nav.blog")}</span></div>
            <div><Languages size={18} /><strong>{formatNumber(minutes, locale)}</strong><span>{t("common.readMinutes")}</span></div>
            <p>{t("footer.honesty")}</p>
          </div>
        }
      />
      <section className="section section-tight-top">
        <div className="container"><BlogExplorer posts={posts} /></div>
      </section>
    </>
  );
}
