import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowUpLeft,
  ArrowUpRight,
  BellRing,
  ContactRound,
  Database,
  Globe2,
  Mail,
  MapPin,
  MessageCircleMore,
  Phone,
  Radar,
  ShieldCheck,
} from "lucide-react";
import { OrderForm } from "@/components/home/order-form";
import { PreconnectLink } from "@/components/ui/preconnect-link";
import { SocialIcon, type SocialNetwork } from "@/components/ui/social-icon";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Locale, PackagePlan, Service, SiteSettings } from "@/lib/db/types";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { vcardHref } from "@/lib/paths";

export function ContactOrderSection({
  settings,
  services,
  packages,
  locale,
  initialService = "",
  initialPackage = "",
}: {
  settings: SiteSettings;
  services: Service[];
  packages: PackagePlan[];
  locale: Locale;
  initialService?: string;
  initialPackage?: string;
}) {
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const fa = locale === "fa";
  const Arrow = fa ? ArrowUpLeft : ArrowUpRight;
  const socials = [
    { label: "GitHub", href: settings.githubUrl, network: "github" },
    { label: "LinkedIn", href: settings.linkedinUrl, network: "linkedin" },
    { label: "Instagram", href: settings.instagramUrl, network: "instagram" },
    { label: "Telegram", href: settings.telegramUrl, network: "telegram" },
    { label: "WhatsApp", href: settings.whatsappUrl, network: "whatsapp" },
  ].filter((item): item is { label: string; href: string; network: SocialNetwork } => Boolean(item.href));
  const assurances = [
    { icon: Database, text: t("contact.afterOne") },
    { icon: BellRing, text: t("contact.afterTwo") },
    { icon: ShieldCheck, text: t("contact.afterThree") },
  ];

  return (
    <section id="contact" className="section contact-section">
      <div className="container">
        <SectionHeading eyebrow={t("contact.eyebrow")} title={t("contact.title")} description={t("contact.description")} />
        <div className="contact-layout">
          <aside className="contact-aside">
            <div className="contact-card">
              <div className="contact-card-head">
                <h3>{t("contact.directTitle")}</h3>
                <span className="status-dot" />
              </div>
              <div className="contact-channels">
                {settings.phone ? (
                  <a href={`tel:${settings.phone}`} className="contact-channel contact-direct">
                    <span><Phone size={18} /></span>
                    <div><small>{t("contact.phone")}</small><strong dir="ltr">{settings.phone.replace(/^(\+98)(9\d{2})(\d{3})(\d{4})$/, "$1 $2 $3 $4")}</strong></div>
                    <Arrow size={15} />
                  </a>
                ) : null}
                {settings.rubikaId ? (
                  <PreconnectLink href={`https://rubika.ir/${settings.rubikaId}`} className="contact-channel contact-direct" rel="noopener noreferrer">
                    <span><MessageCircleMore size={18} /></span>
                    <div><small>{t("contact.rubika")}</small><strong dir="ltr">{`@${settings.rubikaId}`}</strong></div>
                    <Arrow size={15} />
                  </PreconnectLink>
                ) : null}
                {settings.email ? (
                  <a href={`mailto:${settings.email}`} className="contact-channel">
                    <span><Mail size={18} /></span>
                    <div><small>{t("contact.email")}</small><strong dir="ltr">{settings.email}</strong></div>
                    <Arrow size={15} />
                  </a>
                ) : null}
                <div className="contact-channel is-static">
                  <span><Globe2 size={18} /></span>
                  <div><small>{t("contact.location")}</small><strong>{fa ? settings.locationFa : settings.locationEn}</strong></div>
                </div>
                <div className="contact-channel is-static">
                  <span><MapPin size={18} /></span>
                  <div><small>{t("contact.response")}</small><strong>{fa ? settings.responseTimeFa : settings.responseTimeEn}</strong></div>
                </div>
              </div>

              {!settings.email && !settings.phone && !settings.rubikaId && (
                <p className="contact-unconfigured">{t("contact.emptyDirect")}</p>
              )}

              <div className="contact-quick-actions">
                <a href={vcardHref()} className="button button-secondary button-sm"><ContactRound size={15} />{t("action.saveContact")}</a>
                <Link href="/track" className="button button-ghost button-sm"><Radar size={15} />{t("nav.track")}</Link>
              </div>

              <div className="contact-social-block">
                <small>{t("contact.social")}</small>
                {socials.length ? (
                  <div className="contact-socials">
                    {socials.map(({ label, href, network }) => (
                      <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                        <SocialIcon name={network} size={17} /><span>{label}</span><Arrow size={13} />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p>{t("common.configureInAdmin")}</p>
                )}
              </div>
            </div>

            <div className="after-submit-card" data-reveal>
              <h3>{t("contact.whatHappens")}</h3>
              <ol>
                {assurances.map(({ icon: Icon, text }, index) => (
                  <li key={text}>
                    <span><Icon size={17} /></span>
                    <div><small className="mono">0{index + 1}</small><p>{text}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>

          <div id="order" className="order-form-shell" data-reveal>
            <Suspense fallback={<div className="form-loading">{t("common.loading")}</div>}>
              <OrderForm
                key={`${initialService}:${initialPackage}`}
                services={services}
                packages={packages}
                initialService={initialService}
                initialPackage={initialPackage}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}
