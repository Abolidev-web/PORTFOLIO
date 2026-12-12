"use client";

import { useMemo, useState } from "react";
import { LayoutGrid } from "lucide-react";
import { ProjectCard } from "@/components/cards/project-card";
import { useApp } from "@/components/providers/app-provider";
import type { ProjectSummary } from "@/lib/project-summary";
import { categorySlugs, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { cx, formatNumber } from "@/lib/utils";

export function PortfolioExplorer({ projects, prioritizeFirst = false }: { projects: ProjectSummary[]; prioritizeFirst?: boolean }) {
  const { locale, t } = useApp();
  const [category, setCategory] = useState("all");
  const available = useMemo(
    () => categorySlugs.filter((slug) => projects.some((project) => project.category === slug)),
    [projects],
  );
  const filtered = category === "all" ? projects : projects.filter((project) => project.category === category);

  return (
    <div className="portfolio-explorer">
      <div className="portfolio-toolbar" data-reveal>
        <div className="filter-pills" role="group" aria-label={t("work.filterLabel")}>
          <button type="button" className={cx("filter-pill", category === "all" && "is-active")} onClick={() => setCategory("all")} aria-pressed={category === "all"}>
            <LayoutGrid size={14} />{t("common.all")}
            <span>{formatNumber(projects.length, locale)}</span>
          </button>
          {available.map((slug) => {
            const count = projects.filter((project) => project.category === slug).length;
            return (
              <button
                key={slug}
                type="button"
                className={cx("filter-pill", category === slug && "is-active")}
                onClick={() => setCategory(slug)}
                aria-pressed={category === slug}
              >
                {t(`category.${slug}` as DictionaryKey)}<span>{formatNumber(count, locale)}</span>
              </button>
            );
          })}
        </div>
        <p className="portfolio-count mono" aria-live="polite">
          {formatNumber(filtered.length, locale)} / {formatNumber(projects.length, locale)}
        </p>
      </div>

      {filtered.length ? (
        <div className="projects-grid">
          {filtered.map((project, index) => (
            <ProjectCard key={project.id} project={project} locale={locale} index={index} priority={prioritizeFirst && index === 0} />
          ))}
        </div>
      ) : (
        <div className="empty-state"><p>{t("common.noResults")}</p></div>
      )}
    </div>
  );
}
