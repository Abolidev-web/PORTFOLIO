"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Archive, Bell, CalendarDays, ChevronLeft, CircleDollarSign, ExternalLink, FileText, HandHeart, LayoutDashboard, LogOut, Menu, MessageSquare, Settings, ShieldCheck, Users, X, Image as ImageIcon, type LucideIcon } from "lucide-react";
import type { AdminUser } from "@/lib/db/types";
import type { CommunityRole } from "@/lib/community/permissions";
import { cx } from "@/lib/utils";

const roleLabels: Record<CommunityRole, string> = { owner: "مالک سامانه", editor: "ویراستار", finance: "مسئول مالی", media: "مدیر رسانه", viewer: "مشاهده‌گر" };
const navItems: Array<{ href: string; label: string; icon: LucideIcon; roles: readonly CommunityRole[] }> = [
  { href: "/admin", label: "نمای کلی", icon: LayoutDashboard, roles: ["owner", "editor", "finance", "media", "viewer"] },
  { href: "/admin/announcements", label: "اخبار و اطلاعیه‌ها", icon: FileText, roles: ["owner", "editor"] },
  { href: "/admin/events", label: "مراسم و تقویم", icon: CalendarDays, roles: ["owner", "editor"] },
  { href: "/admin/media", label: "رسانه‌ها و آرشیو", icon: ImageIcon, roles: ["owner", "media"] },
  { href: "/admin/staff", label: "خادمان", icon: Users, roles: ["owner", "editor"] },
  { href: "/admin/donations", label: "دفتر نذورات", icon: CircleDollarSign, roles: ["owner", "finance"] },
  { href: "/admin/pledges", label: "درخواست‌های نذر", icon: HandHeart, roles: ["owner", "finance"] },
  { href: "/admin/messages", label: "پیام‌ها", icon: MessageSquare, roles: ["owner", "editor"] },
  { href: "/admin/users", label: "مدیران و دسترسی", icon: ShieldCheck, roles: ["owner"] },
  { href: "/admin/settings", label: "تنظیمات عمومی", icon: Settings, roles: ["owner"] },
  { href: "/admin/backup", label: "پشتیبان‌گیری", icon: Archive, roles: ["owner"] },
] as const;
const pageTitles: Record<string, string> = {
  "/admin": "نمای کلی پایگاه", "/admin/announcements": "مدیریت اخبار و اطلاعیه‌ها", "/admin/events": "مدیریت مراسم و تقویم",
  "/admin/media": "مدیریت رسانه‌ها و آرشیو", "/admin/staff": "معرفی خادمان", "/admin/donations": "دفتر نذورات",
  "/admin/pledges": "درخواست‌های هماهنگی نذر", "/admin/messages": "پیام‌های دریافتی", "/admin/users": "مدیران و سطح دسترسی",
  "/admin/settings": "تنظیمات عمومی", "/admin/backup": "پشتیبان‌گیری و امنیت",
};

export function AdminShell({ admin, role, newMessages, children }: { admin: AdminUser; role: CommunityRole; newMessages: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const visibleItems = useMemo(() => navItems.filter((item) => item.roles.includes(role)), [role]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", close); };
  }, [open]);

  async function logout() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } catch {
      setSigningOut(false);
    }
  }

  return <div className="admin-app" dir="rtl">
    {open && <button type="button" className="admin-scrim" aria-label="بستن منو" onClick={() => setOpen(false)} />}
    <aside className={cx("admin-sidebar", open && "is-open")}>
      <div className="admin-brand-row"><Link href="/admin" className="admin-brand" onClick={() => setOpen(false)}><Image src="/images/hosseiniyeh-seal.jpg" alt="" width={46} height={46} /><span><strong>حسینیه موسی بن جعفر (ع)</strong><small>پنل مدیریت</small></span></Link><button className="admin-close-mobile" type="button" onClick={() => setOpen(false)} aria-label="بستن منو"><X size={19} /></button></div>
      <div className="admin-workspace"><span className="workspace-status" /><span><strong>پایگاه حسینیه</strong><small>دسترسی: {roleLabels[role]}</small></span></div>
      <nav className="admin-navigation" aria-label="منوی مدیریت"><span className="admin-nav-label">بخش‌ها</span>{visibleItems.map((item) => {
        const active = item.href === "/admin" ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={cx("admin-nav-link", active && "is-active")} aria-current={active ? "page" : undefined}>
          <Icon size={17} /><span>{item.label}</span>{item.href === "/admin/messages" && newMessages > 0 && <b className="admin-nav-count">{new Intl.NumberFormat("fa-IR").format(newMessages)}</b>}{active && <ChevronLeft className="admin-nav-arrow" size={14} />}
        </Link>;
      })}</nav>
      <div className="admin-sidebar-footer"><Link href="/" className="admin-public-link" onClick={() => setOpen(false)}><ExternalLink size={15} />مشاهده پایگاه عمومی</Link><div className="admin-user-box"><span className="admin-avatar">{admin.name.slice(0, 1)}</span><span className="admin-user-copy"><strong>{admin.name}</strong><small dir="ltr">{admin.email}</small></span><button type="button" aria-label="خروج از حساب" title="خروج" onClick={logout} disabled={signingOut}>{signingOut ? <span className="admin-mini-spinner" /> : <LogOut size={16} />}</button></div></div>
    </aside>
    <div className="admin-main"><header className="admin-topbar"><div className="admin-top-left"><button className="admin-menu-trigger" type="button" onClick={() => setOpen(true)} aria-label="بازکردن منو"><Menu size={20} /></button><div><span>حسینیه حضرت موسی بن جعفر (ع)</span><strong>{pageTitles[pathname] || "پنل مدیریت"}</strong></div></div><div className="admin-top-actions"><span className="admin-safe-pill"><i />نشست امن</span>{newMessages > 0 && <Link href="/admin/messages" className="admin-notice-link"><Bell size={15} /><b>{new Intl.NumberFormat("fa-IR").format(newMessages)}</b></Link>}<Link href="/" className="admin-top-site">وب‌سایت <ExternalLink size={13} /></Link></div></header><main className="admin-content">{children}</main></div>
  </div>;
}
