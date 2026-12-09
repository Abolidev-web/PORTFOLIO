import Link from "next/link";
import {
  ArrowUpLeft,
  ArrowUpRight,
  ContactRound,
  FileText,
  GraduationCap,
  MonitorCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Locale, SiteSettings } from "@/lib/db/types";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { vcardHref } from "@/lib/paths";
import { formatNumber } from "@/lib/utils";

export function AboutSection({ settings, locale }: { settings: SiteSettings; locale: Locale }) {
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const fa = locale === "fa";
  const Arrow = fa ? ArrowUpLeft : ArrowUpRight;
  const principles = [
    { icon: Sparkles, title: t("about.principleOne"), text: t("about.principleOneText") },
    { icon: ShieldCheck, title: t("about.principleTwo"), text: t("about.principleTwoText") },
    { icon: MonitorCheck, title: t("about.principleThree"), text: t("about.principleThreeText") },
  ];

  return (
    <section id="about" className="section about-section">
      <div className="container">
        <SectionHeading
          eyebrow={t("about.eyebrow")}
          title={t("about.title")}
          description={t("about.description")}
          action={
            <div className="heading-actions">
              <Link href="/resume" className="button button-secondary button-sm"><FileText size={16} />{t("action.downloadResume")}</Link>
              <a href={vcardHref()} className="button button-ghost button-sm"><ContactRound size={16} />{t("action.saveContact")}</a>
            </div>
          }
        />

        <div className="about-bento">
          <article className="about-story surface-card" data-reveal>
            <div className="about-story-top">
              <span className="about-avatar mono" dir="ltr">SA</span>
              <div>
                <strong>{fa ? settings.ownerNameFa : settings.ownerNameEn}</strong>
                <span>{fa ? settings.roleFa : settings.roleEn}</span>
              </div>
              <span className="about-signature mono" dir="ltr">SYED.</span>
            </div>
            <h3>{t("about.profileTitle")}</h3>
            <p>{fa ? settings.aboutFa : settings.aboutEn}</p>
            <div className="about-focus">
              <span>{t("about.focusLabel")}</span>
              <p>{t("about.focusValue")}</p>
            </div>
          </article>

          <div className="about-side">
            <article className="about-stat-card experience-card" data-reveal>
              <div className="about-stat-label"><span>{t("about.experienceLabel")}</span><Sparkles size={17} /></div>
              <div className="about-big-number" dir="ltr">
                <strong>{formatNumber(settings.experienceYears, locale)}</strong><span>{t("common.years")}</span>
              </div>
              <p>{t("common.experience")}</p>
              <div className="experience-bars" aria-hidden="true"><i /><i /><i className="active" /></div>
            </article>

            <article className="about-stat-card education-card" data-reveal>
              <div className="education-icon"><GraduationCap size={24} /></div>
              <div>
                <span>{t("about.educationLabel")}</span>
                <h3>{fa ? settings.educationFa : settings.educationEn}</h3>
                <p>{t("skills.journey2Text")}</p>
              </div>
              <Link href="/resume" className="circle-link" aria-label={t("nav.resume")}><Arrow size={17} /></Link>
            </article>
          </div>

          <div className="principles-grid">
            {principles.map(({ icon: Icon, title, text }, index) => (
              <article key={title} className="principle-card" data-reveal>
                <span className="principle-index mono">0{index + 1}</span>
                <Icon size={21} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
