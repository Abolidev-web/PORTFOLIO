import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight } from "lucide-react";
import { PostCard } from "@/components/cards/post-card";
import { AboutSection } from "@/components/home/about";
import { ContactOrderSection } from "@/components/home/contact";
import { FaqSection } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { PricingSection } from "@/components/home/pricing";
import { ProcessSection } from "@/components/home/process";
import { ServicesSection } from "@/components/home/services";
import { SkillsSection } from "@/components/home/skills";
import { TestimonialsSection } from "@/components/home/testimonials";
import { SectionHeading } from "@/components/ui/section-heading";
import { projectSummary } from "@/lib/project-summary";
import { PortfolioExplorer } from "@/components/work/portfolio-explorer";
import { getHomeData } from "@/lib/db/repositories";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { getRequestPreferences } from "@/lib/server-preferences";

export default async function HomePage() {
  const [{ locale }, data] = await Promise.all([getRequestPreferences(), Promise.resolve(getHomeData())]);
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const Arrow = locale === "fa" ? ArrowUpLeft : ArrowUpRight;

  const faqSchema = data.faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        inLanguage: locale === "fa" ? "fa-IR" : "en",
        mainEntity: data.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question[locale],
          acceptedAnswer: { "@type": "Answer", text: faq.answer[locale] },
        })),
      }
    : null;

  return (
    <>
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }} />
      )}
      <Hero settings={data.settings} locale={locale} serviceCount={data.services.length} />
      <AboutSection settings={data.settings} locale={locale} />
      <ServicesSection services={data.services} locale={locale} />

      <section id="work" className="section work-section">
        <div className="container">
          <SectionHeading
            eyebrow={t("work.eyebrow")}
            title={t("work.title")}
            description={t("work.description")}
            action={
              <Link href="/work" className="text-link text-link-lg">
                {t("action.viewAllWork")}<Arrow size={17} />
              </Link>
            }
          />
          <PortfolioExplorer projects={data.projects.map(projectSummary)} />
        </div>
      </section>

      <SkillsSection locale={locale} />
      <TestimonialsSection testimonials={data.testimonials} locale={locale} />
      <PricingSection packages={data.packages} locale={locale} />
      <ProcessSection />

      <section id="blog" className="section blog-section">
        <div className="container">
          <SectionHeading
            eyebrow={t("blog.eyebrow")}
            title={t("blog.title")}
            description={t("blog.description")}
            action={
              <Link href="/blog" className="text-link text-link-lg">
                {t("action.viewAllPosts")}<Arrow size={17} />
              </Link>
            }
          />
          {data.posts.length ? (
            <div className="posts-grid">
              {data.posts.slice(0, 3).map((post) => <PostCard key={post.id} post={post} locale={locale} priority={false} />)}
            </div>
          ) : (
            <div className="empty-state"><p>{t("common.noResults")}</p></div>
          )}
        </div>
      </section>

      <FaqSection faqs={data.faqs} locale={locale} />
      <ContactOrderSection
        settings={data.settings}
        services={data.services}
        packages={data.packages}
        locale={locale}
      />
    </>
  );
}
