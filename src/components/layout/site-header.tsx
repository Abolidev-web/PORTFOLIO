"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, X, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { cx } from "@/lib/utils";

const navigation = [
  { label: "خانه", href: "/", exact: true },
  { label: "درباره حسینیه", href: "/about" },
  { label: "تاریخچه", href: "/history" },
  { label: "مراسم", href: "/events" },
  { label: "اخبار و اطلاعیه‌ها", href: "/announcements" },
  { label: "گالری", href: "/gallery" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!open && !searchOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); setSearchOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKey); };
  }, [open, searchOpen]);

  function search(event: FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <>
      <a className="skip-link" href="#main-content">پرش به محتوای اصلی</a>
      <div className="top-ribbon">
        <div className="container ribbon-inner">
          <span className="ribbon-mark" aria-hidden="true">✦</span>
          <span>بسم الله الرحمن الرحیم</span>
          <span className="ribbon-separator" aria-hidden="true">·</span>
          <span>خانه‌ی ارادت، خدمت و همدلی</span>
          <span className="ribbon-year">تأسیس ۱۳۲۰</span>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="site-brand" href="/" onClick={() => { setOpen(false); setSearchOpen(false); }} aria-label="حسینیه حضرت موسی بن جعفر (ع)، خانه">
            <span className="brand-seal"><Image src="/images/hosseiniyeh-seal.jpg" alt="نشان تاریخی حسینیه حضرت موسی بن جعفر (ع)" width={64} height={64} priority /></span>
            <span className="brand-copy"><strong>حسینیه حضرت موسی بن جعفر <span>(ع)</span></strong><small>روستای سیوجان · هیئت و مؤسسه</small></span>
          </Link>
          <nav className="desktop-nav" aria-label="ناوبری اصلی">
            {navigation.map((item) => {
              const active = item.exact ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return <Link key={item.href} href={item.href} onClick={() => { setOpen(false); setSearchOpen(false); }} className={cx("nav-link", active && "active")} aria-current={active ? "page" : undefined}>{item.label}</Link>;
            })}
          </nav>
          <div className="header-actions">
            <button type="button" className="search-button" aria-label="جست‌وجو در پایگاه" onClick={() => setSearchOpen(true)}><Search size={18} /><span>جست‌وجو</span></button>
            <Link href="/donations" onClick={() => { setOpen(false); setSearchOpen(false); }} className="header-donate"><span>نذورات</span><Sparkles size={15} /></Link>
            <button type="button" className="mobile-menu-toggle" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "بستن منو" : "بازکردن منو"} onClick={() => setOpen((value) => !value)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
          </div>
        </div>
      </header>
      {open && <button className="mobile-scrim" type="button" aria-label="بستن منو" onClick={() => setOpen(false)} />}
      <div id="mobile-nav" className={cx("mobile-nav", open && "is-open")} aria-hidden={!open}>
        <div className="mobile-nav-heading"><span>فهرست پایگاه</span><small>حسینیه حضرت موسی بن جعفر (ع)</small></div>
        <nav aria-label="ناوبری همراه">
          {navigation.map((item, index) => <Link key={item.href} href={item.href} tabIndex={open ? 0 : -1} onClick={() => { setOpen(false); setSearchOpen(false); }}><span className="mobile-index">{new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2, useGrouping: false }).format(index + 1)}</span><strong>{item.label}</strong><span aria-hidden="true">↗</span></Link>)}
          <Link href="/calendar" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}><span className="mobile-index">۰۷</span><strong>تقویم مذهبی</strong><span aria-hidden="true">↗</span></Link>
          <Link href="/archive" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}><span className="mobile-index">۰۸</span><strong>آرشیو رسانه</strong><span aria-hidden="true">↗</span></Link>
          <Link href="/live" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}><span className="mobile-index">۰۹</span><strong>پخش زنده</strong><span aria-hidden="true">↗</span></Link>
          <Link href="/contact" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}><span className="mobile-index">۱۰</span><strong>تماس و همکاری</strong><span aria-hidden="true">↗</span></Link>
        </nav>
        <Link className="mobile-nazr" href="/donations" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>اطلاعات نذورات <span>←</span></Link>
      </div>
      {searchOpen && <div className="search-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}>
        <div className="search-panel" role="dialog" aria-modal="true" aria-labelledby="site-search-title">
          <div className="search-panel-title"><span id="site-search-title">جست‌وجو در پایگاه</span><button type="button" aria-label="بستن جست‌وجو" onClick={() => setSearchOpen(false)}><X size={19} /></button></div>
          <form onSubmit={search} className="site-search-form"><Search size={18} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="عنوان مراسم، اطلاعیه یا رسانه…" aria-label="عبارت جست‌وجو" /><button type="submit" disabled={!query.trim()}>جست‌وجو</button></form>
          <p>جست‌وجو فقط در محتوای منتشرشده انجام می‌شود.</p>
        </div>
      </div>}
    </>
  );
}
