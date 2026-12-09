"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  FileQuestion,
  FileText,
  FolderKanban,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Layers3,
  LogOut,
  Menu,
  MessageSquareQuote,
  Moon,
  Settings,
  Sun,
  Tags,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { useApp } from "@/components/providers/app-provider";
import type { AdminUser } from "@/lib/db/types";
import { cx } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "سفارش‌ها", icon: Inbox, badge: true },
  { href: "/admin/projects", label: "نمونه‌کارها", icon: FolderKanban },
  { href: "/admin/services", label: "خدمات", icon: Layers3 },
  { href: "/admin/packages", label: "بسته‌های تعرفه", icon: Tags },
  { href: "/admin/posts", label: "مقالات", icon: FileText },
  { href: "/admin/testimonials", label: "نظرات مشتریان", icon: MessageSquareQuote },
  { href: "/admin/faqs", label: "سؤالات متداول", icon: FileQuestion },
  { href: "/admin/settings", label: "تنظیمات و امنیت", icon: Settings },
];

const pageTitles: Record<string, string> = {
  "/admin": "نمای کلی کسب‌وکار و وب‌سایت",
  "/admin/orders": "مدیریت درخواست‌های پروژه",
  "/admin/projects": "مدیریت نمونه‌کارها",
  "/admin/services": "مدیریت خدمات",
  "/admin/packages": "مدیریت بسته‌های تعرفه",
  "/admin/posts": "مدیریت مقالات",
  "/admin/testimonials": "مدیریت نظرات مشتریان",
  "/admin/faqs": "مدیریت سؤالات متداول",
  "/admin/settings": "تنظیمات برند، عکس، تماس و امنیت",
};

export function AdminShell({
  admin,
  newOrders,
  children,
}: {
  admin: AdminUser;
  newOrders: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { theme, toggleTheme, notify } = useApp();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  async function logout() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } catch {
      notify("خروج انجام نشد؛ دوباره تلاش کنید.", "error");
      setSigningOut(false);
    }
  }

  const today = new Intl.DateTimeFormat("fa-IR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return (
    <div className="admin-app" dir="rtl">
      {open && <button type="button" className="admin-sidebar-scrim" onClick={() => setOpen(false)} aria-label="بستن منو" />}
      <aside className={cx("admin-sidebar", open && "is-open")}>
        <div className="admin-sidebar-brand">
          <Link href="/admin"><BrandMark /></Link>
          <button type="button" className="admin-icon-btn admin-mobile-only" onClick={() => setOpen(false)} aria-label="بستن"><X size={18} /></button>
        </div>
        <div className="admin-workspace-pill">
          <span className="admin-workspace-dot" />
          <div><strong>فضای کاری اصلی</strong><small>Production workspace</small></div>
        </div>
        <nav className="admin-nav" aria-label="بخش‌های مدیریت">
          <p>مدیریت</p>
          {navItems.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={cx(active && "is-active")} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}>
                <Icon size={17} />
                <span>{item.label}</span>
                {item.badge && newOrders > 0 && <b>{new Intl.NumberFormat("fa-IR").format(newOrders)}</b>}
              </Link>
            );
          })}
        </nav>
        <div className="admin-sidebar-bottom">
          <a href="/" target="_blank" rel="noopener noreferrer" className="admin-view-site">
            <ExternalLink size={16} /><span>مشاهده وب‌سایت</span>
          </a>
          <div className="admin-user-card">
            <span className="admin-user-avatar">{admin.name.slice(0, 1).toUpperCase()}</span>
            <div><strong>{admin.name}</strong><small dir="ltr">{admin.email}</small></div>
            <button type="button" onClick={logout} disabled={signingOut} aria-label="خروج از حساب" title="خروج"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <button type="button" className="admin-icon-btn admin-mobile-only" onClick={() => setOpen(true)} aria-label="منوی مدیریت"><Menu size={19} /></button>
            <div><small>{today}</small><strong>{pageTitles[pathname] || "پنل مدیریت"}</strong></div>
          </div>
          <div className="admin-topbar-actions">
            <span className="admin-secure-pill"><span />نشست امن فعال</span>
            <button type="button" className="admin-icon-btn" onClick={toggleTheme} aria-label="تغییر تم">{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>
            <Link href="/admin/orders" className="admin-btn admin-btn-secondary admin-btn-sm"><BriefcaseBusiness size={15} />سفارش‌های جدید{newOrders > 0 && <b className="admin-count">{newOrders}</b>}</Link>
          </div>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
