import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Download,
  FileText,
  FlaskConical,
  FolderKanban,
  ImagePlus,
  Inbox,
  Layers3,
  MessageSquareQuote,
  Plus,
  Send,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { getDb } from "@/lib/db/connection";
import { getOrderStats, getSettings, listOrders } from "@/lib/db/repositories";
import type { OrderStatus } from "@/lib/db/types";
import { notificationConfiguration } from "@/lib/notifications/service";
import { formatDate, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statusLabels: Record<OrderStatus, string> = {
  new: "جدید",
  reviewing: "در حال بررسی",
  quoted: "پیشنهاد ارسال شد",
  in_progress: "در حال انجام",
  completed: "تکمیل‌شده",
  cancelled: "لغوشده",
};

export default function AdminDashboardPage() {
  const stats = getOrderStats();
  const recent = listOrders({ limit: 6 });
  const settings = getSettings();
  const hasDirectContact = Boolean(settings.email || settings.phone || settings.rubikaId);
  const notifications = notificationConfiguration();
  const db = getDb();
  const sampleProjects = (db.prepare("SELECT COUNT(*) AS c FROM projects WHERE is_sample = 1").get() as { c: number }).c;
  const audits = db
    .prepare("SELECT action, entity, entity_id, created_at FROM audit_logs ORDER BY created_at DESC, id DESC LIMIT 6")
    .all() as Array<{ action: string; entity: string; entity_id: string | null; created_at: string }>;
  const activeOrders = stats.byStatus.reviewing + stats.byStatus.quoted + stats.byStatus.in_progress;
  const faNum = (n: number) => formatNumber(n, "fa");

  return (
    <div className="admin-dashboard">
      <div className="admin-page-head">
        <div>
          <span className="admin-kicker" dir="ltr">OVERVIEW / LIVE DATABASE</span>
          <h1>سلام، {settings.ownerNameFa}.</h1>
          <p>وضعیت درخواست‌ها، آمادگی سرویس‌ها و محتوای قابل انتشار در یک نگاه.</p>
        </div>
        <div className="admin-page-actions">
          <a href="/api/admin/orders-export" className="admin-btn admin-btn-secondary"><Download size={16} />خروجی CSV</a>
          <Link href="/admin/projects" className="admin-btn admin-btn-primary"><Plus size={16} />محتوای جدید</Link>
        </div>
      </div>

      <div className="admin-stat-grid">
        <Link href="/admin/orders" className="admin-stat-card accent-blue">
          <span><Inbox size={20} /></span><small>کل درخواست‌ها</small><strong>{faNum(stats.total)}</strong><p>ذخیره‌شده در SQLite</p>
        </Link>
        <Link href="/admin/orders?status=new" className="admin-stat-card accent-cyan">
          <span><Activity size={20} /></span><small>در انتظار بررسی اولیه</small><strong>{faNum(stats.byStatus.new)}</strong><p>وضعیت «جدید»</p>
        </Link>
        <div className="admin-stat-card accent-violet">
          <span><Layers3 size={20} /></span><small>در جریان همکاری</small><strong>{faNum(activeOrders)}</strong><p>بررسی، پیشنهاد و انجام</p>
        </div>
        <div className="admin-stat-card accent-green">
          <span><CheckCircle2 size={20} /></span><small>تکمیل‌شده</small><strong>{faNum(stats.byStatus.completed)}</strong><p>بایگانی موفق</p>
        </div>
      </div>

      <div className="admin-readiness-grid">
        <div className="admin-panel-card">
          <div className="admin-card-head"><div><small>READINESS</small><h2>آمادگی انتشار و اعلان‌ها</h2></div><ShieldCheck size={20} /></div>
          <div className="admin-readiness-list">
            <div>
              <span className={notifications.email ? "ready" : "pending"}><Send size={16} /></span>
              <div><strong>ایمیل تراکنشی Resend</strong><small>{notifications.dryRun && process.env.RESEND_API_KEY ? "حالت Dry-run فعال است" : notifications.email ? (notifications.adminEmail ? "کلید متصل؛ رسید مشتری و هشدار مدیر" : "کلید متصل؛ رسید مشتری و ایمیل سایت") : "کلید RESEND_API_KEY / EMAIL_FROM ثبت نشده"}</small></div>
              <b className={notifications.email ? "is-ready" : ""}>{notifications.email ? (notifications.dryRun ? "آزمایشی" : "آماده") : "بدون اتصال"}</b>
            </div>
            <div>
              <span className={notifications.sms ? "ready" : "pending"}><BellRing size={16} /></span>
              <div><strong>پیامک کاوه‌نگار</strong><small>{notifications.dryRun && process.env.KAVENEGAR_API_KEY ? "حالت Dry-run فعال است" : notifications.sms ? (notifications.adminMobile ? "کلید متصل؛ هشدار مدیر و رسید موبایل ایران" : "کلید متصل؛ رسید موبایل ایران فعال") : "کلید KAVENEGAR_API_KEY ثبت نشده"}</small></div>
              <b className={notifications.sms ? "is-ready" : ""}>{notifications.sms ? (notifications.dryRun ? "آزمایشی" : "آماده") : "بدون اتصال"}</b>
            </div>
            <div>
              <span className={settings.portraitUrl ? "ready" : "pending"}><ImagePlus size={16} /></span>
              <div><strong>عکس واقعی پروفایل</strong><small>{settings.portraitUrl ? "در صفحه اصلی بدون فیلتر نمایش داده می‌شود" : "فایل عکس هنوز بارگذاری نشده؛ مونوگرام نمایش داده می‌شود"}</small></div>
              <Link href="/admin/settings">{settings.portraitUrl ? "تغییر عکس" : "بارگذاری"}</Link>
            </div>
            <div>
              <span className={hasDirectContact ? "ready" : "pending"}><Settings size={16} /></span>
              <div><strong>راه تماس عمومی</strong><small>{hasDirectContact ? "حداقل یک راه تماس مستقیم تنظیم شده" : "هنوز راه تماس مستقیمی ثبت نشده است"}</small></div>
              <Link href="/admin/settings">تنظیمات</Link>
            </div>
          </div>
        </div>

        <div className="admin-panel-card">
          <div className="admin-card-head"><div><small>CONTENT</small><h2>موجودی محتوا</h2></div><FolderKanban size={20} /></div>
          <div className="admin-content-counts">
            <Link href="/admin/projects"><FolderKanban size={17} /><span>نمونه‌کارها</span><strong>{faNum(stats.projects)}</strong><ArrowLeft size={14} /></Link>
            <Link href="/admin/services"><Layers3 size={17} /><span>خدمات</span><strong>{faNum(stats.services)}</strong><ArrowLeft size={14} /></Link>
            <Link href="/admin/posts"><FileText size={17} /><span>مقالات</span><strong>{faNum(stats.posts)}</strong><ArrowLeft size={14} /></Link>
            <Link href="/admin/testimonials"><MessageSquareQuote size={17} /><span>نظرات</span><strong>{faNum(stats.testimonials)}</strong><ArrowLeft size={14} /></Link>
          </div>
          <div className="admin-sample-hint"><FlaskConical size={16} /><span>{faNum(sampleProjects)} نمونه‌کار با برچسب «نمونه» منتشر شده است؛ پیش از معرفی مورد واقعی برچسب را بررسی کنید.</span></div>
        </div>
      </div>

      <div className="admin-dashboard-bottom">
        <section className="admin-panel-card">
          <div className="admin-card-head">
            <div><small>INBOX</small><h2>آخرین درخواست‌ها</h2></div>
            <Link href="/admin/orders" className="admin-text-link">همه سفارش‌ها<ArrowLeft size={14} /></Link>
          </div>
          {recent.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>کد پیگیری</th><th>درخواست‌دهنده</th><th>نوع پروژه</th><th>وضعیت</th><th>تاریخ</th></tr></thead>
                <tbody>
                  {recent.map((order) => (
                    <tr key={order.id}>
                      <td><Link href={`/admin/orders?order=${order.id}`} className="admin-code" dir="ltr">{order.trackingCode}</Link></td>
                      <td><strong>{order.customerName}</strong><small dir="ltr">{order.email}</small></td>
                      <td>{order.projectType}</td>
                      <td><span className={`admin-status status-${order.status}`}>{statusLabels[order.status]}</span></td>
                      <td className="admin-muted">{formatDate(order.createdAt, "fa")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="admin-empty"><Inbox size={26} /><strong>هنوز سفارشی ثبت نشده است.</strong><p>فرم عمومی فعال است؛ درخواست آزمایشی را از خود سایت ثبت کنید.</p><a href="/#order" target="_blank" className="admin-btn admin-btn-secondary admin-btn-sm">باز کردن فرم سایت</a></div>
          )}
        </section>

        <section className="admin-panel-card">
          <div className="admin-card-head"><div><small>AUDIT</small><h2>رویدادهای مدیریتی</h2></div><Activity size={19} /></div>
          {audits.length ? (
            <ol className="admin-audit-list">
              {audits.map((item, index) => (
                <li key={`${item.created_at}-${index}`}><span /><div><strong>{item.action} · {item.entity}</strong><small>{item.entity_id ? `#${item.entity_id} · ` : ""}{formatDate(item.created_at, "fa")}</small></div></li>
              ))}
            </ol>
          ) : <p className="admin-muted admin-padded">پس از تغییر محتوا یا سفارش، رویدادها اینجا ثبت می‌شوند.</p>}
        </section>
      </div>
    </div>
  );
}
