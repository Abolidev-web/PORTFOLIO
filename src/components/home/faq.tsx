import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, MessageCircleQuestion, Plus } from "lucide-react";
import type { Faq, Locale } from "@/lib/db/types";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { formatNumber } from "@/lib/utils";

export function FaqSection({ faqs, locale }: { faqs: Faq[]; locale: Locale }) {
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const Arrow = locale === "fa" ? ArrowUpLeft : ArrowUpRight;

  return (
    <section id="faq" className="section faq-section">
      <div className="container faq-layout">
        <div className="faq-intro" data-reveal>
          <p className="eyebrow"><span />{t("faq.eyebrow")}</p>
          <h2>{t("faq.title")}</h2>
          <p>{t("faq.description")}</p>
          <div className="faq-help-card">
            <MessageCircleQuestion size={24} />
            <strong>{t("faq.stillQuestion")}</strong>
            <Link href="#order" className="text-link">{t("action.startProject")}<Arrow size={15} /></Link>
          </div>
        </div>
        <div className="faq-list" data-reveal>
          {faqs.map((faq, index) => (
            <details key={faq.id} id={`faq-${faq.id}`} className="faq-item" open={index === 0}>
              <summary>
                <span className="faq-number mono">{formatNumber(String(index + 1).padStart(2, "0"), locale)}</span>
                <span>{faq.question[locale]}</span>
                <Plus size={18} aria-hidden="true" />
              </summary>
              <div className="faq-answer"><p>{faq.answer[locale]}</p></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
