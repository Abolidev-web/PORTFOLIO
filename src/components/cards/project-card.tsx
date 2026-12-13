import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, Play } from "lucide-react";
import { SampleBadge } from "@/components/ui/sample-badge";
import { projectDemoHref, type ProjectSummary } from "@/lib/project-summary";
import type { Locale } from "@/lib/db/types";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { cardPreview } from "@/lib/card-preview";
import { assetPath } from "@/lib/paths";
import { cx, formatNumber } from "@/lib/utils";

export function ProjectCard({
  project,
  locale,
  index = 0,
  priority = false,
}: {
  project: ProjectSummary;
  locale: Locale;
  index?: number;
  priority?: boolean;
}) {
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const Arrow = locale === "fa" ? ArrowUpLeft : ArrowUpRight;
  const demo = projectDemoHref(project);
  const categoryKey = `category.${project.category}` as DictionaryKey;
  const category = dictionaries[locale][categoryKey] || project.category;
  const number = formatNumber(index + 1, locale).padStart(2, locale === "fa" ? "۰" : "0");
  const yearLabel = !project.year || project.year.trim().toLowerCase() === "concept" ? t("common.sample") : project.year;

  return (
    <article className={cx("project-card", project.isFeatured && "project-card-featured")} data-reveal>
      <Link
        href={demo ?? `/work/${project.slug}`}
        className="project-media"
        aria-label={`${t(demo ? "action.demo" : "action.caseStudy")}: ${project.title[locale]}`}
      >
        {project.imageUrl ? (
          <Image
            src={assetPath(cardPreview(project.imageUrl))}
            alt={`${project.title[locale]} — ${t("common.concept")}`}
            fill
            priority={priority}
            sizes="(max-width: 760px) 100vw, (max-width: 1200px) 50vw, 600px"
            className="project-image"
          />
        ) : (
          <div className="project-media-fallback" aria-hidden="true"><span>SYED</span></div>
        )}
        <div className="project-media-shade" />
        <div className="project-media-top">
          {project.isSample ? <SampleBadge label={t("common.concept")} /> : <span className="verified-badge">{t("common.verified")}</span>}
          <span className="project-number mono">{number}</span>
        </div>
        {demo ? (
          <span className="button button-primary project-demo"><Play size={14} fill="currentColor" />{t("action.demo")}</span>
        ) : (
          <span className="project-open-icon" aria-hidden="true"><Arrow size={21} /></span>
        )}
      </Link>
      <div className="project-body">
        <div className="project-meta">
          <span>{category}</span>
          <span className="meta-dot" />
          <span dir="auto" className="mono">{yearLabel}</span>
        </div>
        <h3><Link href={`/work/${project.slug}`}>{project.title[locale]}</Link></h3>
        <p>{project.summary[locale]}</p>
        <div className="project-footer">
          <div className="tag-list">
            {(project.tags.length ? project.tags : project.stack).slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}
          </div>
          <Link href={`/work/${project.slug}`} className="text-link">
            {t("action.caseStudy")}<Arrow size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
