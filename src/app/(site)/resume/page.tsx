import type { Metadata } from "next";
import Link from "next/link";
import { ContactRound, GraduationCap, Mail, Phone } from "lucide-react";
import { PrintButton } from "@/components/ui/print-button";
import { SocialIcon } from "@/components/ui/social-icon";
import { getSettings, listServices } from "@/lib/db/repositories";
import { dictionaries, skillGroups, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { canonicalHref, vcardHref } from "@/lib/paths";
import { getRequestPreferences } from "@/lib/server-preferences";
import { formatNumber } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getRequestPreferences();
  return { title: dictionaries[locale]["nav.resume"], alternates: { canonical: canonicalHref("/resume") } };
}

export default async function ResumePage() {
  const { locale } = await getRequestPreferences();
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const fa = locale === "fa";
  const settings = getSettings();
  const services = listServices(true);
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/^https?:\/\//, "").replace(/\/+$/, "");

  return (
    <div className="resume-page">
      <div className="container resume-toolbar no-print">
        <p>{t("resume.note")}</p>
        <div>
          <PrintButton />
          <a href={vcardHref()} className="button button-secondary"><ContactRound size={16} />{t("action.saveContact")}</a>
        </div>
      </div>
      <article className="container resume-sheet">
        <header className="resume-header">
          <div>
            <p className="eyebrow"><span />{t("resume.eyebrow")}</p>
            <h1>{fa ? settings.ownerNameFa : settings.ownerNameEn}</h1>
            <h2>{fa ? settings.roleFa : settings.roleEn}</h2>
          </div>
          <div className="resume-monogram mono" dir="ltr">SYED<span>ABOLFAZL</span></div>
        </header>

        <div className="resume-contact-bar">
          <span dir="ltr">{site}</span>
          {settings.email && <a href={`mailto:${settings.email}`} dir="ltr"><Mail size={14} />{settings.email}</a>}
          {settings.phone && <a href={`tel:${settings.phone}`} dir="ltr"><Phone size={14} />{settings.phone}</a>}
          {settings.githubUrl && <a href={settings.githubUrl} dir="ltr"><SocialIcon name="github" size={14} />{settings.githubUrl.replace(/^https?:\/\//, "")}</a>}
          <span>{fa ? settings.locationFa : settings.locationEn}</span>
        </div>

        <div className="resume-grid">
          <div className="resume-main">
            <section>
              <h3>{t("resume.summary")}</h3>
              <p>{fa ? settings.aboutFa : settings.aboutEn}</p>
            </section>
            <section>
              <h3>{t("resume.experience")}</h3>
              <div className="resume-entry">
                <div><strong>{t("skills.journey1Title")}</strong><span>{formatNumber(settings.experienceYears, locale)} {t("common.years")}</span></div>
                <p>{t("skills.journey1Text")}</p>
              </div>
              <div className="resume-entry">
                <div><strong><GraduationCap size={16} />{fa ? settings.educationFa : settings.educationEn}</strong><span>{t("skills.journey2Period")}</span></div>
                <p>{t("skills.journey2Text")}</p>
              </div>
            </section>
            <section>
              <h3>{t("resume.expertise")}</h3>
              <ul className="resume-service-list">
                {services.map((service) => <li key={service.id}><strong>{service.title[locale]}</strong><span>{service.summary[locale]}</span></li>)}
              </ul>
            </section>
          </div>
          <aside className="resume-aside">
            <h3>{t("resume.capabilities")}</h3>
            {skillGroups[locale].map((group) => (
              <div key={group.key} className="resume-skill-group">
                <strong>{group.title}</strong>
                <p>{group.items.join(" · ")}</p>
              </div>
            ))}
            <div className="resume-principles">
              <strong>Working principles</strong>
              <p>{t("about.principleOne")}</p>
              <p>{t("about.principleTwo")}</p>
              <p>{t("about.principleThree")}</p>
            </div>
          </aside>
        </div>
        <footer className="resume-sheet-footer">
          <span dir="ltr">SYED ABOLFAZL · CV</span>
          <Link href="/#order">{t("action.startProject")}</Link>
        </footer>
      </article>
    </div>
  );
}
