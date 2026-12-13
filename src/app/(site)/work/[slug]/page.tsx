import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  Check,
  FlaskConical,
  Layers3,
  Lightbulb,
  Play,
  Target,
} from "lucide-react";
import { ProjectCard } from "@/components/cards/project-card";
import { SampleBadge } from "@/components/ui/sample-badge";
import { getProjectBySlug, listProjects } from "@/lib/db/repositories";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { absoluteSiteUrl, assetPath, canonicalHref, siteBaseUrl } from "@/lib/paths";
import { projectDemoHref } from "@/lib/project-summary";
import { getRequestPreferences } from "@/lib/server-preferences";

export function generateStaticParams() {
  return listProjects(true).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getRequestPreferences();
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Not found", robots: { index: false, follow: false } };
  const prefix = project.isSample ? (locale === "fa" ? "نمونه مفهومی: " : "Concept: ") : "";
  return {
    title: `${prefix}${project.title[locale]}`,
    description: project.summary[locale],
    alternates: { canonical: canonicalHref(`/work/${project.slug}`) },
    openGraph: {
      type: "article",
      title: `${prefix}${project.title[locale]}`,
      description: project.summary[locale],
      ...(project.imageUrl ? { images: [{ url: absoluteSiteUrl(project.imageUrl), alt: project.title[locale] }] } : {}),
    },
  };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, { locale }] = await Promise.all([params, getRequestPreferences()]);
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  const demo = projectDemoHref(project);
  const all = listProjects(true);
  const index = all.findIndex((item) => item.id === project.id);
  const next = all[(index + 1) % all.length];
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const Arrow = locale === "fa" ? ArrowLeft : ArrowRight;
  const Diagonal = locale === "fa" ? ArrowUpLeft : ArrowUpRight;
  const category = dictionaries[locale][`category.${project.category}` as DictionaryKey] || project.category;
  const base = siteBaseUrl();
  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title[locale],
    description: project.summary[locale],
    url: `${base}/work/${project.slug}`,
    inLanguage: locale === "fa" ? "fa-IR" : "en",
    creator: { "@id": `${base}/#person` },
    ...(project.imageUrl ? { image: `${base}${project.imageUrl}` } : {}),
    keywords: [...project.tags, ...project.stack].join(", "),
    ...(project.isSample ? { creativeWorkStatus: "Concept / self-initiated sample" } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <article className="case-study">
        <header className="case-hero">
          <div className="case-hero-glow" aria-hidden="true" />
          <div className="container">
            <div className="case-breadcrumbs" data-reveal>
              <Link href="/work"><Arrow size={15} />{t("action.backToWork")}</Link>
              <span>/</span><span>{category}</span>
            </div>
            <div className="case-hero-layout">
              <div data-reveal>
                <div className="case-badges">
                  {project.isSample && <SampleBadge label={t("common.concept")} />}
                  <span className="case-category">{category}</span>
                  <span className="mono" dir="auto">
                    {!project.year || project.year.trim().toLowerCase() === "concept" ? t("common.sample") : project.year}
                  </span>
                </div>
                <h1>{project.title[locale]}</h1>
                <p>{project.summary[locale]}</p>
                {demo && (
                  <Link href={demo} className="button button-primary case-demo">
                    <Play size={16} fill="currentColor" />{t("action.demo")}
                  </Link>
                )}
                <div className="tag-list">
                  {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
              </div>
              <dl className="case-summary-list" data-reveal>
                <div><dt>{t("work.categoryLabel")}</dt><dd>{category}</dd></div>
                <div><dt>{t("common.sample")}</dt><dd>{project.isSample ? t("common.concept") : t("common.verified")}</dd></div>
                <div><dt>{t("work.stack")}</dt><dd dir="auto">{project.stack.join(" · ")}</dd></div>
              </dl>
            </div>
          </div>
        </header>

        <div className="container case-content">
          {project.isSample && (
            <div className="concept-notice" data-reveal>
              <FlaskConical size={20} />
              <div><strong>{t("work.disclaimerTitle")}</strong><p>{t("work.disclaimer")}</p></div>
            </div>
          )}

          {project.imageUrl && (
            <div className="case-cover" data-reveal>
              <Image src={assetPath(project.imageUrl)} alt={project.title[locale]} width={1568} height={1000} priority sizes="(max-width: 1280px) 94vw, 1200px" />
            </div>
          )}

          {project.description[locale] && (
            <div className="case-overview" data-reveal>
              <span className="case-section-label mono">01 / OVERVIEW</span>
              <p>{project.description[locale]}</p>
            </div>
          )}

          <div className="case-duo">
            {project.challenge[locale] && (
              <section className="case-insight" data-reveal>
                <span className="case-insight-icon"><Target size={21} /></span>
                <small className="mono">02 / CHALLENGE</small>
                <h2>{t("work.challenge")}</h2>
                <p>{project.challenge[locale]}</p>
              </section>
            )}
            {project.solution[locale] && (
              <section className="case-insight" data-reveal>
                <span className="case-insight-icon"><Lightbulb size={21} /></span>
                <small className="mono">03 / APPROACH</small>
                <h2>{t("work.solution")}</h2>
                <p>{project.solution[locale]}</p>
              </section>
            )}
          </div>

          <div className="case-duo case-details-bottom">
            {project.features[locale].length > 0 && (
              <section className="case-list-block" data-reveal>
                <Layers3 size={21} />
                <h2>{t("work.features")}</h2>
                <ul>{project.features[locale].map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul>
              </section>
            )}
            <section className="case-cta-mini" data-reveal>
              <span className="mono" dir="ltr">YOUR PROJECT →</span>
              <h2>{t("work.ctaTitle")}</h2>
              <p>{t("work.ctaText")}</p>
              <Link href={`/?service=${encodeURIComponent(project.category === "ecommerce" ? "ecommerce-websites" : project.category === "corporate" ? "corporate-websites" : project.category === "personal" ? "personal-websites" : project.category === "service" ? "service-websites" : project.category === "wordpress" ? "wordpress-design" : "custom-development")}#order`} className="button button-primary">
                {t("action.startProject")}<Diagonal size={16} />
              </Link>
            </section>
          </div>

          {next && next.id !== project.id && (
            <section className="case-next">
              <p className="eyebrow"><span />{t("work.nextProject")}</p>
              <ProjectCard project={next} locale={locale} index={(index + 1) % all.length} />
            </section>
          )}
        </div>
      </article>
    </>
  );
}
