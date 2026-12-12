"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpLeft,
  ArrowUpRight,
  FileText,
  Languages,
  Menu,
  Moon,
  Radar,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { BrandMark } from "@/components/ui/brand-mark";
import type { DictionaryKey } from "@/lib/i18n/dictionaries";
import { cx } from "@/lib/utils";

const primaryLinks: Array<{ key: DictionaryKey; href: string }> = [
  { key: "nav.about", href: "/#about" },
  { key: "nav.services", href: "/#services" },
  { key: "nav.work", href: "/work" },
  { key: "nav.pricing", href: "/#pricing" },
  { key: "nav.blog", href: "/blog" },
  { key: "nav.contact", href: "/#contact" },
];

export function SiteHeader() {
  const { t, locale, theme, toggleLocale, toggleTheme, setSearchOpen } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progress = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 24);
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const Arrow = locale === "fa" ? ArrowUpLeft : ArrowUpRight;

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <span ref={progress} />
      </div>
      <header className={cx("site-header-wrap", scrolled && "is-scrolled")}>
        <div className="site-header container">
          <Link href="/" className="brand-link" aria-label="SYED ABOLFAZL — Home" onClick={() => setMenuOpen(false)}>
            <BrandMark />
          </Link>

          <nav className="desktop-nav" aria-label={t("nav.menu")}>
            {primaryLinks.map((item) => {
              const active = item.href === "/work" ? pathname.startsWith("/work") : item.href === "/blog" ? pathname.startsWith("/blog") : false;
              return (
                <Link key={item.key} href={item.href} className={cx("nav-link", active && "is-active")}>
                  {t(item.key)}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <button type="button" className="header-icon-button search-trigger" onClick={() => setSearchOpen(true)} aria-label={t("nav.search")} title={`${t("nav.search")} (Ctrl/⌘ K)`}>
              <Search size={18} />
              <kbd>⌘K</kbd>
            </button>
            <button type="button" className="header-text-button language-button" onClick={toggleLocale} aria-label={locale === "fa" ? "Switch to English" : "تغییر زبان به فارسی"}>
              <Languages size={16} />
              <span>{t("nav.switchLanguage")}</span>
            </button>
            <button type="button" className="header-icon-button theme-button" onClick={toggleTheme} aria-label={t("nav.toggleTheme")} title={t("nav.toggleTheme")}>
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <Link href="/#order" className="button button-primary button-sm header-cta">
              <span>{t("action.startProject")}</span>
              <Arrow size={15} />
            </Link>
            <button
              type="button"
              className="header-icon-button mobile-menu-button"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? t("nav.closeMenu") : t("nav.menu")}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-navigation" className={cx("mobile-nav-overlay", menuOpen && "is-open")} aria-hidden={!menuOpen}>
        <div className="mobile-nav-panel">
          <p className="eyebrow"><span />SYED ABOLFAZL</p>
          <nav aria-label={t("nav.menu")}>
            {primaryLinks.map((item, index) => (
              <Link key={item.key} href={item.href} onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
                <span className="mono">0{index + 1}</span>
                <strong>{t(item.key)}</strong>
                <Arrow size={18} />
              </Link>
            ))}
          </nav>
          <div className="mobile-nav-secondary">
            <Link href="/track" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
              <Radar size={17} />{t("nav.track")}
            </Link>
            <Link href="/resume" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
              <FileText size={17} />{t("nav.resume")}
            </Link>
            <button type="button" onClick={() => { setMenuOpen(false); setSearchOpen(true); }} tabIndex={menuOpen ? 0 : -1}>
              <Search size={17} />{t("nav.search")}
            </button>
          </div>
          <Link href="/#order" className="button button-primary button-block" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
            {t("action.startProject")}<Arrow size={17} />
          </Link>
        </div>
      </div>
    </>
  );
}
