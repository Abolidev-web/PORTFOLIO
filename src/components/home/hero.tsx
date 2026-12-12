import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowDownRight,
  Braces,
  Check,
  CodeXml,
  Fingerprint,
  Gauge,
  GraduationCap,
  ImagePlus,
  Layers3,
  MoveUpLeft,
  MoveUpRight,
  SearchCheck,
  Sparkles,
} from "lucide-react";
import type { Locale, SiteSettings } from "@/lib/db/types";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { assetPath } from "@/lib/paths";
import { formatNumber } from "@/lib/utils";

export function Hero({ settings, locale, serviceCount }: { settings: SiteSettings; locale: Locale; serviceCount: number }) {
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const fa = locale === "fa";
  const Arrow = fa ? ArrowDownLeft : ArrowDownRight;
  const Diagonal = fa ? MoveUpLeft : MoveUpRight;
  const years = formatNumber(settings.experienceYears, locale);
  const count = formatNumber(serviceCount, locale).padStart(2, fa ? "۰" : "0");

  const ribbon = [
    { icon: Sparkles, label: t("strip.design"), code: "01 / UX" },
    { icon: CodeXml, label: t("strip.code"), code: "02 / DEV" },
    { icon: Gauge, label: t("strip.performance"), code: "03 / FAST" },
    { icon: SearchCheck, label: t("strip.seo"), code: "04 / SEO" },
  ];

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-grid-lines" aria-hidden="true" />
      <div className="hero-glow hero-glow-one" aria-hidden="true" />
      <div className="hero-glow hero-glow-two" aria-hidden="true" />
      <div className="container hero-container">
        <div className="hero-layout">
          <div className="hero-copy" data-reveal>
            <div className="availability-pill">
              <span className="status-dot" aria-hidden="true" />
              <span>{fa ? settings.availabilityFa : settings.availabilityEn}</span>
              <span className="availability-sep" />
              <span className="mono" dir="ltr">FA · EN</span>
            </div>
            <p className="hero-eyebrow">{t("hero.eyebrow")}</p>
            <h1 id="hero-title">
              <span>{fa ? settings.heroTitleFa : settings.heroTitleEn}</span>
              <em>{fa ? settings.heroHighlightFa : settings.heroHighlightEn}</em>
            </h1>
            <p className="hero-description">{fa ? settings.heroDescriptionFa : settings.heroDescriptionEn}</p>
            <div className="hero-actions">
              <Link href="#order" className="button button-primary button-lg">
                {t("action.startProject")}<Arrow size={18} />
              </Link>
              <Link href="#work" className="button button-secondary button-lg">
                {t("action.viewWork")}<Diagonal size={17} />
              </Link>
            </div>
            <dl className="hero-facts">
              <div>
                <dt className="mono" dir="ltr"><span>{years}</span><small>+</small></dt>
                <dd>{t("common.experience")}</dd>
              </div>
              <div>
                <dt className="mono" dir="ltr">{count}</dt>
                <dd>{t("nav.services")}</dd>
              </div>
              <div>
                <dt><GraduationCap size={23} /></dt>
                <dd>{fa ? settings.educationFa : settings.educationEn}</dd>
              </div>
            </dl>
          </div>

          <div className="hero-visual" data-reveal>
            <div className="hero-visual-orbit orbit-one" aria-hidden="true" />
            <div className="hero-visual-orbit orbit-two" aria-hidden="true" />
            <div className="hero-stage">
              <div className="stage-topbar">
                <div className="stage-dots" aria-hidden="true"><i /><i /><i /></div>
                <span className="mono" dir="ltr">SYED / PORTFOLIO</span>
                <Fingerprint size={16} aria-hidden="true" />
              </div>

              {settings.portraitUrl ? (
                <>
                  <div className="portrait-stage">
                    <Image
                      src={assetPath(settings.portraitUrl)}
                      alt={t("hero.photoAlt")}
                      fill
                      priority
                      sizes="(max-width: 900px) 90vw, 520px"
                      className="portrait-image"
                    />
                  </div>
                  <div className="portrait-caption">
                    <span className="mono" dir="ltr">SYED ABOLFAZL</span>
                    <strong>{fa ? settings.roleFa : settings.roleEn}</strong>
                  </div>
                </>
              ) : (
                <div className="monogram-stage">
                  <div className="monogram-grid" aria-hidden="true" />
                  <svg className="stage-blueprint" viewBox="0 0 420 360" fill="none" aria-hidden="true">
                    <circle cx="214" cy="170" r="118" stroke="currentColor" strokeDasharray="3 7" />
                    <circle cx="214" cy="170" r="86" stroke="currentColor" opacity=".45" />
                    <path d="M36 170h356M214 18v304" stroke="currentColor" opacity=".25" />
                    <path d="M82 265 335 64M92 75l244 190" stroke="currentColor" opacity=".18" />
                  </svg>
                  <div className="monogram-core" aria-hidden="true">
                    <span className="monogram-letter">S</span>
                    <span className="monogram-ring" />
                  </div>
                  <div className="monogram-word" dir="ltr">
                    <strong>SYED</strong>
                    <span>ABOLFAZL</span>
                  </div>
                  <div className="stage-chip stage-chip-top" dir="ltr">
                    <Braces size={15} />
                    <span>UI/UX ↔ CODE</span>
                  </div>
                  <div className="stage-chip stage-chip-side">
                    <Layers3 size={15} />
                    <span>{t("common.languages")}</span>
                  </div>
                  <div className="photo-slot-note">
                    <ImagePlus size={16} />
                    <span>{t("hero.photoPlaceholder")}</span>
                  </div>
                </div>
              )}

              <div className="stage-code-card" dir="ltr">
                <div className="stage-code-head">
                  <span><span className="code-live-dot" />{t("hero.codeStatus")}</span>
                  <span className="mono">v1.0</span>
                </div>
                <div className="code-line"><span className="code-key">const</span> craft = {'{'}</div>
                <div className="code-line code-indent"><span>ui_ux</span>: <span className="code-value">true</span>,</div>
                <div className="code-line code-indent"><span>clean_code</span>: <span className="code-value">true</span>,</div>
                <div className="code-line code-indent"><span>seo_ready</span>: <span className="code-value">true</span></div>
                <div className="code-line">{'}'};</div>
              </div>
            </div>

            <div className="hero-floating-note">
              <div className="floating-note-icon"><Check size={18} /></div>
              <div>
                <strong>{t("hero.noteTitle")}</strong>
                <p>{t("hero.noteText")}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="capability-ribbon" data-reveal>
          {ribbon.map(({ icon: Icon, label, code }) => (
            <div key={code} className="capability-item">
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
              <small className="mono" dir="ltr">{code}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
