import { Quote, ShieldCheck, Star } from "lucide-react";
import { SampleBadge } from "@/components/ui/sample-badge";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Locale, Testimonial } from "@/lib/db/types";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { cx, formatNumber } from "@/lib/utils";

export function TestimonialsSection({ testimonials, locale }: { testimonials: Testimonial[]; locale: Locale }) {
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  if (!testimonials.length) return null;

  return (
    <section id="testimonials" className="section testimonials-section">
      <div className="container">
        <SectionHeading eyebrow={t("testimonials.eyebrow")} title={t("testimonials.title")} description={t("testimonials.description")} />
        <div className="testimonials-grid">
          {testimonials.map((item, index) => (
            <figure key={item.id} className={cx("testimonial-card", item.isSample && "is-sample")} data-reveal>
              {item.isSample && <span className="testimonial-watermark mono" aria-hidden="true">SAMPLE</span>}
              <div className="testimonial-top">
                {item.isSample ? (
                  <SampleBadge label={t("common.sampleFeedback")} />
                ) : item.rating ? (
                  <div className="rating-stars" aria-label={`${formatNumber(item.rating, locale)} / ${formatNumber(5, locale)}`}>
                    {Array.from({ length: item.rating }, (_, star) => <Star key={star} size={14} fill="currentColor" />)}
                  </div>
                ) : <ShieldCheck size={18} />}
                <Quote size={26} strokeWidth={1.4} aria-hidden="true" />
              </div>
              <blockquote>{item.quote[locale]}</blockquote>
              <figcaption>
                <span className="testimonial-initials mono" dir="ltr">{item.initials || formatNumber(index + 1, locale)}</span>
                <div>
                  <strong>{item.clientName[locale]}</strong>
                  <small>{item.role[locale]}</small>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
