import Link from "next/link";
import { ArrowLeft, Bell, CalendarDays, ChartNoAxesColumnIncreasing, CircleDollarSign, FileText, Image as ImageIcon, MessageSquare, ShieldCheck, UserRoundPlus } from "lucide-react";
import { getCommunityDashboard } from "@/lib/community/repository";
import { getCommunityRole, type CommunityRole } from "@/lib/community/permissions";
import { getCurrentAdmin } from "@/lib/security/auth";
import { formatTehranDate } from "@/lib/community/date";

export const dynamic = "force-dynamic";

const roleCan = (role: CommunityRole, permission: "content" | "finance" | "media" | "inbox" | "users") => role === "owner" || role === permission || (permission === "content" && role === "editor") || (permission === "inbox" && role === "editor");
const fa = (value: number) => new Intl.NumberFormat("fa-IR").format(value);

export default async function AdminDashboardPage() {
  const admin = await getCurrentAdmin();
  const role = admin ? getCommunityRole(admin.id) : "viewer";
  const stats = getCommunityDashboard();
  const chart = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - (6 - index));
    const day = date.toISOString().slice(0, 10);
    const item = stats.chart.find((point) => point.day === day);
    return { day, views: Number(item?.views || 0), label: new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`)) };
  });
  const peak = Math.max(1, ...chart.map((item) => item.views));
  const quick = [
    roleCan(role, "content") && { label: "افزودن اطلاعیه", href: "/admin/announcements", icon: FileText },
    roleCan(role, "content") && { label: "ثبت مراسم", href: "/admin/events", icon: CalendarDays },
    roleCan(role, "media") && { label: "افزودن رسانه", href: "/admin/media", icon: ImageIcon },
    roleCan(role, "inbox") && { label: "پیام‌های دریافتی", href: "/admin/messages", icon: MessageSquare },
    roleCan(role, "finance") && { label: "درخواست‌های نذر", href: "/admin/pledges", icon: CircleDollarSign },
    roleCan(role, "users") && { label: "مدیریت دسترسی", href: "/admin/users", icon: UserRoundPlus },
  ].filter((item): item is { label: string; href: string; icon: typeof FileText } => Boolean(item));

  return <div className="admin-dashboard">
    <div className="admin-page-heading"><div><span className="admin-kicker">نمای کلی · پایگاه رسمی</span><h1>درود، {admin?.name || "مدیر"}</h1><p>وضعیت محتوای منتشرشده و فعالیت‌های پایگاه در این بخش نمایش داده می‌شود.</p></div><Link className="admin-secondary-button" href="/" target="_blank"><ArrowLeft size={15} />نمایش پایگاه عمومی</Link></div>
    <div className="admin-stat-grid">
      {roleCan(role, "content") && <><Link href="/admin/announcements" className="admin-stat-card"><span className="stat-icon sage"><FileText size={19} /></span><small>خبر و اطلاعیه منتشرشده</small><strong>{fa(stats.announcements)}</strong><span className="stat-caption">داده زنده از پایگاه</span></Link><Link href="/admin/events" className="admin-stat-card"><span className="stat-icon gold"><CalendarDays size={19} /></span><small>مراسم منتشرشده</small><strong>{fa(stats.events)}</strong><span className="stat-caption">برنامه‌های ثبت‌شده</span></Link></>}
      {roleCan(role, "inbox") && <Link href="/admin/messages" className="admin-stat-card"><span className="stat-icon peach"><MessageSquare size={19} /></span><small>پیام‌های تازه</small><strong>{fa(stats.unreadMessages)}</strong><span className="stat-caption">از {fa(stats.messages)} پیام ثبت‌شده</span></Link>}
      {(role === "owner" || role === "finance") && <Link href="/admin/donations" className="admin-stat-card"><span className="stat-icon green"><CircleDollarSign size={19} /></span><small>ردیف نذورات تأییدشده</small><strong>{fa(stats.donations)}</strong><span className="stat-caption">فقط موارد ثبت‌شده</span></Link>}
    </div>

    <div className="admin-dashboard-grid">
      <section className="admin-panel-card admin-views-panel"><div className="admin-panel-head"><div><span className="admin-kicker">آمار تجمیعی · ۷ روز اخیر</span><h2>بازدیدهای عمومی</h2></div><span className="admin-total-views"><ChartNoAxesColumnIncreasing size={16} />{fa(stats.totalViews)} <small>بازدید</small></span></div>
        {stats.totalViews ? <div className="admin-chart" role="img" aria-label="نمودار بازدید روزانه هفت روز اخیر">{chart.map((item) => <div className="admin-chart-column" key={item.day}><div className="admin-chart-bar-wrap"><span className="admin-chart-value">{item.views ? fa(item.views) : ""}</span><span className="admin-chart-bar" style={{ height: `${Math.max(item.views ? 9 : 3, item.views / peak * 100)}%` }} /></div><small>{item.label}</small></div>)}</div> : <div className="admin-chart-empty"><ChartNoAxesColumnIncreasing size={20} /><span>هنوز بازدیدی ثبت نشده است؛ آمار پس از مراجعه به صفحات عمومی به‌روز می‌شود.</span></div>}
        <div className="admin-chart-foot"><span>بازدید امروز: <b>{fa(stats.todayViews)}</b></span><span>آمار بدون نگهداری IP یا شناسه فردی تجمیع می‌شود.</span></div>
      </section>
      <section className="admin-panel-card admin-shortcuts-panel"><div className="admin-panel-head"><div><span className="admin-kicker">دسترسی سریع</span><h2>کارهای روزمره</h2></div><Bell size={19} /></div><div className="admin-shortcut-list">{quick.length ? quick.map((item) => { const Icon = item.icon; return <Link key={item.href} href={item.href}><span><Icon size={16} /></span><strong>{item.label}</strong><ArrowLeft size={14} /></Link>; }) : <p>دسترسی سریع برای نقش فعلی تعریف نشده است.</p>}</div></section>
    </div>

    <div className="admin-lower-grid">
      {roleCan(role, "inbox") && <section className="admin-panel-card"><div className="admin-panel-head"><div><span className="admin-kicker">صندوق پیام‌ها</span><h2>آخرین پیام‌های ثبت‌شده</h2></div><Link href="/admin/messages" className="admin-inline-link">مشاهده همه <ArrowLeft size={13} /></Link></div>{stats.latestMessages.length ? <div className="admin-recent-list">{stats.latestMessages.map((message) => <Link key={String(message.id)} href="/admin/messages"><span className={`admin-message-dot ${message.status === "new" ? "unread" : ""}`} /><div><strong>{String(message.subject || (message.kind === "cooperation" ? "درخواست همکاری" : "پیام عمومی"))}</strong><small>{String(message.name)} · {formatTehranDate(String(message.createdAt))}</small></div><ArrowLeft size={14} /></Link>)}</div> : <div className="admin-compact-empty"><MessageSquare size={19} /><span>هنوز پیامی دریافت نشده است.</span></div>}</section>}
      <section className="admin-panel-card admin-readiness"><div className="admin-panel-head"><div><span className="admin-kicker">پایگاه محتوا</span><h2>وضعیت محتوا و امنیت</h2></div><ShieldCheck size={19} /></div><div className="admin-readiness-row"><span className="ready-check"><ShieldCheck size={15} /></span><div><strong>دسترسی چندنقشی</strong><small>{fa(stats.admins)} حساب مدیریتی ثبت‌شده</small></div>{role === "owner" && <Link href="/admin/users">مدیریت</Link>}</div><div className="admin-readiness-row"><span className="ready-check"><ShieldCheck size={15} /></span><div><strong>نشان تاریخی حفظ شده</strong><small>تصویر ارسالی در بخش هویت مجموعه استفاده می‌شود.</small></div><Link href="/history">مشاهده</Link></div><div className="admin-readiness-row"><span className="ready-check"><ShieldCheck size={15} /></span><div><strong>پشتیبان‌گیری روزانه</strong><small>نسخه چرخشی در کنار فایل پایگاه داده ذخیره می‌شود.</small></div>{role === "owner" && <Link href="/admin/backup">پشتیبان</Link>}</div></section>
    </div>
  </div>;
}
