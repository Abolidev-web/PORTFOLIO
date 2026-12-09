import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, Check, MessageSquareCode } from "lucide-react";
import { SampleBadge } from "@/components/ui/sample-badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { ServiceIcon } from "@/components/ui/service-icon";
import type { Locale, Service } from "@/lib/db/types";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { cx, formatNumber } from "@/lib/utils";

export function ServicesSection({ services, locale }: { services: Service[]; locale: Locale }) {
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const Arrow = locale === "fa" ? ArrowUpLeft : ArrowUpRight;

  return (
    <section id="services" className="section services-section">
      <div className="container">
        <SectionHeading eyebrow={t("services.eyebrow")} title={t("services.title")} description={t("services.description")} />
        <div className="services-grid">
          {services.map((service, index) => (
            <article key={service.id} className={cx("service-card", index === 6 && "service-card-wide")} data-reveal>
              <div className="service-card-top">
                <span className="service-icon"><ServiceIcon name={service.icon} /></span>
                <div className="service-card-badges">
                  {service.isSample && <SampleBadge subtle />}
                  <span className="service-number mono">{formatNumber(String(index + 1).padStart(2, "0"), locale)}</span>
                </div>
              </div>
              <h3>{service.title[locale]}</h3>
              <p>{service.summary[locale]}</p>
              <ul>
                {service.features[locale].slice(0, 3).map((feature) => (
                  <li key={feature}><Check size={14} />{feature}</li>
                ))}
              </ul>
              <Link href={`/?service=${encodeURIComponent(service.slug)}#order`} className="service-link">
                {t("action.discussService")}<Arrow size={16} />
              </Link>
            </article>
          ))}
          <article className="service-cta-card" data-reveal>
            <MessageSquareCode size={28} aria-hidden="true" />
            <p className="mono" dir="ltr">CUSTOM SCOPE?</p>
            <h3>{t("services.other")}</h3>
            <p>{t("contact.afterThree")}</p>
            <Link href="/?service=other#order" className="button button-primary button-sm">
              {t("action.startProject")}<Arrow size={15} />
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
