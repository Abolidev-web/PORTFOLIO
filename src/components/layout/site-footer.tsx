import Link from "next/link";
import {
  ArrowUpLeft,
  ArrowUpRight,
  Mail,
  Phone,
} from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { SocialIcon, type SocialNetwork } from "@/components/ui/social-icon";
import { getSettings, listServices } from "@/lib/db/repositories";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { IS_STATIC_EXPORT, vcardHref } from "@/lib/paths";
import { getRequestPreferences } from "@/lib/server-preferences";

export async function SiteFooter() {
  const { locale } = await getRequestPreferences();
  const t = (key: DictionaryKey) => dictionaries[locale][key];
  const settings = getSettings();
  const services = listServices(true).slice(0, 6);
  const Arrow = locale === "fa" ? ArrowUpLeft : ArrowUpRight;
  const year = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", { useGrouping: false }).format(new Date().getFullYear());

  const socials = [
    { label: "GitHub", href: settings.githubUrl, network: "github" },
    { label: "LinkedIn", href: settings.linkedinUrl, network: "linkedin" },
    { label: "Instagram", href: settings.instagramUrl, network: "instagram" },
    { label: "Telegram", href: settings.telegramUrl, network: "telegram" },
    { label: "WhatsApp", href: settings.whatsappUrl, network: "whatsapp" },
  ].filter((item): item is { label: string; href: string; network: SocialNetwork } => Boolean(item.href));

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-cta" data-reveal>
          <div>
            <p className="eyebrow"><span />SYED ABOLFAZL</p>
            <h2>{t("work.ctaTitle")}</h2>
            <p>{t("work.ctaText")}</p>
          </div>
          <div className="footer-cta-actions">
            <Link href="/#order" className="button button-primary button-lg">
              {t("action.startProject")}<Arrow size={18} />
            </Link>
            <Link href="/track" className="button button-secondary button-lg">
              {t("nav.track")}
            </Link>
          </div>
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" aria-label="SYED ABOLFAZL"><BrandMark /></Link>
            <p>{t("footer.tagline")}</p>
            <div className="footer-socials">
              {socials.map(({ label, href, network }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} — ${t("common.externalLink")}`} title={label}>
                  <SocialIcon name={network} size={18} />
                </a>
              ))}
              {settings.email && (
                <a href={`mailto:${settings.email}`} aria-label={t("contact.email")} title={settings.email}><Mail size={18} /></a>
              )}
              {settings.phone && (
                <a href={`tel:${settings.phone}`} aria-label={t("contact.phone")} title={settings.phone}><Phone size={18} /></a>
              )}
            </div>
          </div>

          <div className="footer-column">
            <h3>{t("footer.explore")}</h3>
            <Link href="/#about">{t("nav.about")}</Link>
            <Link href="/work">{t("nav.work")}</Link>
            <Link href="/#pricing">{t("nav.pricing")}</Link>
            <Link href="/blog">{t("nav.blog")}</Link>
            <Link href="/resume">{t("nav.resume")}</Link>
          </div>

          <div className="footer-column">
            <h3>{t("footer.services")}</h3>
            {services.map((service) => (
              <Link key={service.id} href={`/?service=${encodeURIComponent(service.slug)}#order`}>
                {service.title[locale]}
              </Link>
            ))}
          </div>

          <div className="footer-column">
            <h3>{t("footer.connect")}</h3>
            <Link href="/#order">{t("action.startProject")}</Link>
            <Link href="/track">{t("nav.track")}</Link>
            <a href={vcardHref()}>{t("action.saveContact")}</a>
            <Link href="/search">{t("nav.search")}</Link>
            <Link href="/privacy">{t("footer.privacy")}</Link>
            {settings.githubUrl && (
              <a href={settings.githubUrl} target="_blank" rel="noopener noreferrer" className="footer-external-link">
                GitHub <Arrow size={13} />
              </a>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <p dir="ltr">© {year} SYED ABOLFAZL. <span>{t("footer.copyright")}</span></p>
          <p className="footer-honesty">{IS_STATIC_EXPORT ? t("static.footerNote") : t("footer.honesty")}</p>
          <Link href="/admin/login" className="footer-admin-link">{t("footer.admin")}</Link>
        </div>
      </div>
    </footer>
  );
}
