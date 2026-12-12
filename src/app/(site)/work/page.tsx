import type { Metadata } from "next";
import { FlaskConical, Layers3 } from "lucide-react";
import { InnerHero } from "@/components/layout/inner-hero";
import { projectSummary } from "@/lib/project-summary";
import { PortfolioExplorer } from "@/components/work/portfolio-explorer";
import { listProjects } from "@/lib/db/repositories";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { canonicalHref } from "@/lib/paths";
import { getRequestPreferences } from "@/lib/server-preferences";
import { formatNumber } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestPreferences();
  return {
    title: locale === "fa" ? "نمونه‌کارها و کانسپت‌های طراحی" : "Selected Work & Design Concepts",
    description: dictionaries[locale]["work.description"],
    alternates: { canonical: canonicalHref("/work") },
  };
}

export default async function WorkPage() {
  const { locale } = await getRequestPreferences();
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const projects = listProjects(true);
  const categories = new Set(projects.map((project) => project.category)).size;

  return (
    <>
      <InnerHero
        eyebrow={t("work.eyebrow")}
        title={t("work.title")}
        description={t("work.description")}
        aside={
          <div className="inner-stat-card">
            <div><Layers3 size={18} /><strong>{formatNumber(projects.length, locale)}</strong><span>{t("nav.work")}</span></div>
            <div><FlaskConical size={18} /><strong>{formatNumber(categories, locale)}</strong><span>{t("work.filterLabel")}</span></div>
            <p>{t("work.disclaimer")}</p>
          </div>
        }
      />
      <section className="section section-tight-top">
        <div className="container"><PortfolioExplorer projects={projects.map(projectSummary)} prioritizeFirst /></div>
      </section>
    </>
  );
}
