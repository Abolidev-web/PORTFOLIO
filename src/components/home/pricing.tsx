import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, Check, Clock3, Info, Sparkles } from "lucide-react";
import { SampleBadge } from "@/components/ui/sample-badge";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Locale, PackagePlan } from "@/lib/db/types";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { cx, formatNumber } from "@/lib/utils";

export function PricingSection({ packages, locale }: { packages: PackagePlan[]; locale: Locale }) {
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const Arrow = locale === "fa" ? ArrowUpLeft : ArrowUpRight;

  return (
    <section id="pricing" className="section pricing-section">
      <div className="container">
        <SectionHeading eyebrow={t("pricing.eyebrow")} title={t("pricing.title")} description={t("pricing.description")} />
        <div className={cx("pricing-grid", packages.length === 3 && "pricing-grid-three")}>
          {packages.map((plan, index) => (
            <article key={plan.id} className={cx("pricing-card", plan.isPopular && "is-popular")} data-reveal>
              {plan.isPopular && (
                <div className="popular-ribbon"><Sparkles size={13} />{t("pricing.popular")}</div>
              )}
              <div className="pricing-card-head">
                <div>
                  <span className="pricing-index mono">0{index + 1}</span>
                  <h3>{plan.name[locale]}</h3>
                </div>
                {plan.isSample && <SampleBadge subtle label={t("common.samplePricing")} />}
              </div>
              <p className="pricing-tagline">{plan.tagline[locale]}</p>
              <div className="pricing-price">
                <strong>{plan.price[locale]}</strong>
                <span>{plan.unit[locale]}</span>
              </div>
              {plan.timeline[locale] && (
                <p className="pricing-timeline"><Clock3 size={15} />{plan.timeline[locale]}</p>
              )}
              <div className="pricing-divider" />
              <ul className="pricing-features">
                {plan.features[locale].map((feature) => (
                  <li key={feature}><span><Check size={13} /></span>{feature}</li>
                ))}
              </ul>
              <Link
                href={`/?package=${encodeURIComponent(plan.slug)}#order`}
                className={cx("button button-block", plan.isPopular ? "button-primary" : "button-secondary")}
              >
                {t("action.choosePackage")}<Arrow size={16} />
              </Link>
            </article>
          ))}
        </div>
        <div className="pricing-note" data-reveal>
          <Info size={17} />
          <p>{t("pricing.note")}</p>
          <span className="mono" dir="ltr">{formatNumber(packages.length, locale)} PLANS</span>
        </div>
      </div>
    </section>
  );
}
