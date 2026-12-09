import { ServiceIcon } from "@/components/ui/service-icon";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Locale } from "@/lib/db/types";
import { dictionaries, skillGroups, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { formatNumber } from "@/lib/utils";

export function SkillsSection({ locale }: { locale: Locale }) {
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const groups = skillGroups[locale];
  const journey = [
    { period: t("skills.journey1Period"), title: t("skills.journey1Title"), text: t("skills.journey1Text") },
    { period: t("skills.journey2Period"), title: t("skills.journey2Title"), text: t("skills.journey2Text") },
    { period: t("skills.journey3Period"), title: t("skills.journey3Title"), text: t("skills.journey3Text") },
  ];

  return (
    <section id="skills" className="section skills-section">
      <div className="container">
        <SectionHeading eyebrow={t("skills.eyebrow")} title={t("skills.title")} description={t("skills.description")} />
        <div className="skills-layout">
          <div className="skill-groups">
            {groups.map((group, index) => (
              <article key={group.key} className="skill-group" data-reveal>
                <div className="skill-group-head">
                  <span className="skill-group-icon"><ServiceIcon name={group.icon} size={21} /></span>
                  <div>
                    <small className="mono">0{index + 1}</small>
                    <h3>{group.title}</h3>
                  </div>
                </div>
                <ul className="skill-tags">
                  {group.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </article>
            ))}
          </div>

          <aside className="journey-card" data-reveal>
            <div className="journey-head">
              <p className="mono" dir="ltr">EXPERIENCE.LOG</p>
              <h3>{t("skills.journeyTitle")}</h3>
            </div>
            <ol className="journey-list">
              {journey.map((item, index) => (
                <li key={item.title}>
                  <div className="journey-marker"><span>{formatNumber(index + 1, locale)}</span></div>
                  <div>
                    <small>{item.period}</small>
                    <h4>{item.title}</h4>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="journey-tech" dir="ltr">
              <span>TypeScript</span><span>Next.js</span><span>React</span><span>Figma</span><span>WordPress</span><span>SQL</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
