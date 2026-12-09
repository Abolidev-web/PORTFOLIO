"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  BellRing,
  Building2,
  CalendarClock,
  Check,
  Download,
  ExternalLink,
  FileDown,
  Filter,
  Inbox,
  LoaderCircle,
  Mail,
  MessageSquareText,
  Phone,
  RefreshCw,
  Save,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";
import { useApp } from "@/components/providers/app-provider";
import type { Order, OrderStatus, PackagePlan, Service } from "@/lib/db/types";
import { orderStatusSlugs } from "@/lib/i18n/dictionaries";
import { cx, formatBytes, formatDate, formatNumber } from "@/lib/utils";

const statusLabels: Record<OrderStatus, string> = {
  new: "جدید",
  reviewing: "در حال بررسی",
  quoted: "پیشنهاد ارسال شد",
  in_progress: "در حال انجام",
  completed: "تکمیل‌شده",
  cancelled: "لغوشده",
};
const budgetLabels: Record<string, string> = {
  "under-20": "زیر ۲۰ میلیون تومان",
  "20-40": "۲۰ تا ۴۰ میلیون تومان",
  "40-80": "۴۰ تا ۸۰ میلیون تومان",
  "80-plus": "بیش از ۸۰ میلیون تومان",
  undecided: "نیازمند مشاوره",
};
const timelineLabels: Record<string, string> = {
  flexible: "انعطاف‌پذیر",
  "1-month": "حدود یک ماه",
  "1-3-months": "۱ تا ۳ ماه",
  urgent: "فوری",
  specific: "تاریخ مشخص",
};

const notificationLabels: Record<string, string> = {
  not_configured: "سرویس متصل نیست",
  queued: "در صف ارسال",
  sent: "ارسال شد",
  partial: "ارسال جزئی",
  failed: "ناموفق",
  dry_run: "ثبت آزمایشی",
};

export function OrdersManager({
  initialOrders,
  initialOrderId,
  initialStatus = "all",
  initialQuery = "",
  services,
  packages,
  notificationConfig,
}: {
  initialOrders: Order[];
  initialOrderId?: number;
  initialStatus?: string;
  initialQuery?: string;
  services: Service[];
  packages: PackagePlan[];
  notificationConfig: { email: boolean; sms: boolean; dryRun: boolean };
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [query, setQuery] = useState(initialQuery);
  const [selected, setSelected] = useState<Order | null>(
    initialOrders.find((order) => order.id === initialOrderId) || null,
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notifying, setNotifying] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [editStatus, setEditStatus] = useState<OrderStatus>(selected?.status || "new");
  const [publicNote, setPublicNote] = useState(selected?.publicNote || "");
  const [adminNotes, setAdminNotes] = useState(selected?.adminNotes || "");
  const [error, setError] = useState("");
  const { notify } = useApp();
  const router = useRouter();
  const fa = (value: number) => formatNumber(value, "fa");

  function hydrateEditor(order: Order) {
    setSelected(order);
    setEditStatus(order.status);
    setPublicNote(order.publicNote || "");
    setAdminNotes(order.adminNotes || "");
    setConfirmDelete(null);
    setError("");
  }

  async function openOrder(order: Order) {
    hydrateEditor(order);
    setDetailLoading(true);
    try {
      const response = await fetch(`/api/admin/orders/${order.id}`);
      const data = (await response.json()) as { order?: Order };
      if (response.ok && data.order) hydrateEditor(data.order);
    } catch {
      notify("جزئیات کامل سفارش بارگذاری نشد.", "error");
    } finally {
      setDetailLoading(false);
    }
  }

  async function loadOrders(status = statusFilter, search = query) {
    setListLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ status });
      if (search.trim()) params.set("q", search.trim());
      const response = await fetch(`/api/admin/orders?${params}`);
      const data = (await response.json()) as { orders?: Order[] };
      if (!response.ok || !Array.isArray(data.orders)) throw new Error("load");
      setOrders(data.orders);
    } catch {
      setError("فهرست سفارش‌ها بارگذاری نشد.");
    } finally {
      setListLoading(false);
    }
  }

  function filterByStatus(status: string) {
    setStatusFilter(status);
    void loadOrders(status, query);
  }

  function searchOrders(event: FormEvent) {
    event.preventDefault();
    void loadOrders(statusFilter, query);
  }

  function serviceName(slug: string) {
    if (slug === "other") return "سایر / نامشخص";
    return services.find((item) => item.slug === slug)?.title.fa || slug;
  }

  function packageName(slug: string | null) {
    if (!slug) return "انتخاب نشده";
    return packages.find((item) => item.slug === slug)?.name.fa || slug;
  }

  async function saveOrder() {
    if (!selected) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/orders/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          publicNote: publicNote.trim() || null,
          adminNotes: adminNotes.trim() || null,
        }),
      });
      const data = (await response.json()) as { order?: Order; message?: string };
      if (!response.ok || !data.order) throw new Error(data.message || "save");
      hydrateEditor(data.order);
      setOrders((items) => items.map((item) => (item.id === data.order!.id ? data.order! : item)));
      notify("وضعیت و یادداشت سفارش ذخیره شد.", "success");
      router.refresh();
    } catch {
      setError("ذخیره تغییرات انجام نشد.");
      notify("ذخیره تغییرات انجام نشد.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function retryNotifications() {
    if (!selected) return;
    setNotifying(true);
    try {
      const response = await fetch(`/api/admin/orders/${selected.id}/notify`, { method: "POST" });
      const data = (await response.json()) as { order?: Order; statuses?: { email: string; sms: string } };
      if (!response.ok || !data.order) throw new Error("notify");
      hydrateEditor(data.order);
      setOrders((items) => items.map((item) => (item.id === data.order!.id ? data.order! : item)));
      const states = data.statuses;
      notify(
        states?.email === "not_configured" && states?.sms === "not_configured"
          ? "کلید سرویس ایمیل یا پیامک هنوز در .env تنظیم نشده است."
          : `نتیجه اعلان — ایمیل: ${notificationLabels[states?.email || ""] || states?.email}، پیامک: ${notificationLabels[states?.sms || ""] || states?.sms}`,
        states?.email === "failed" && states?.sms === "failed" ? "error" : "info",
      );
    } catch {
      notify("اجرای اعلان انجام نشد.", "error");
    } finally {
      setNotifying(false);
    }
  }

  async function removeOrder(id: number) {
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/orders/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("delete");
      const remaining = orders.filter((order) => order.id !== id);
      setOrders(remaining);
      if (selected?.id === id) setSelected(null);
      setConfirmDelete(null);
      notify("سفارش و رویدادهایش برای همیشه حذف شد.", "success");
      router.refresh();
    } catch {
      notify("حذف سفارش انجام نشد.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const canNotify = notificationConfig.email || notificationConfig.sms;

  return (
    <div className="admin-orders-page">
      <div className="admin-page-head">
        <div>
          <span className="admin-kicker" dir="ltr">ORDERS / PRIVATE INBOX</span>
          <h1>درخواست‌های پروژه</h1>
          <p>بررسی بریف، دانلود پیوست خصوصی، به‌روزرسانی وضعیت برای مشتری و ثبت یادداشت داخلی.</p>
        </div>
        <div className="admin-page-actions">
          <button type="button" className="admin-btn admin-btn-secondary" onClick={() => void loadOrders()} disabled={listLoading}>
            <RefreshCw size={16} className={listLoading ? "spin" : ""} />تازه‌سازی
          </button>
          <a href="/api/admin/orders-export" className="admin-btn admin-btn-primary"><FileDown size={16} />دانلود CSV</a>
        </div>
      </div>

      <div className="admin-order-toolbar">
        <div className="admin-status-filters">
          {["all", ...orderStatusSlugs].map((status) => (
            <button key={status} type="button" className={cx(statusFilter === status && "is-active")} onClick={() => filterByStatus(status)}>
              {status === "all" ? "همه" : statusLabels[status as OrderStatus]}
            </button>
          ))}
        </div>
        <form onSubmit={searchOrders} className="admin-search-form">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="کد، نام، ایمیل یا تلفن…" aria-label="جست‌وجوی سفارش" />
          {query && <button type="button" onClick={() => { setQuery(""); void loadOrders(statusFilter, ""); }} aria-label="پاک کردن"><X size={14} /></button>}
          <button type="submit" className="admin-btn admin-btn-secondary admin-btn-sm"><Filter size={14} />جست‌وجو</button>
        </form>
      </div>

      {error && !selected && <div className="admin-form-error">{error}</div>}

      <div className={cx("admin-orders-layout", selected && "has-detail")}>
        <section className="admin-panel-card admin-orders-list-card">
          <div className="admin-card-head">
            <div><small>RESULTS</small><h2>{fa(orders.length)} درخواست</h2></div>
            {listLoading && <LoaderCircle size={17} className="spin" />}
          </div>
          {orders.length ? (
            <div className="admin-order-list">
              {orders.map((order) => (
                <button key={order.id} type="button" className={cx("admin-order-row", selected?.id === order.id && "is-active")} onClick={() => void openOrder(order)}>
                  <div className="admin-order-row-top">
                    <code dir="ltr">{order.trackingCode}</code>
                    <span className={`admin-status status-${order.status}`}>{statusLabels[order.status]}</span>
                  </div>
                  <div className="admin-order-row-main">
                    <strong>{order.customerName}</strong>
                    <span>{serviceName(order.projectType)}</span>
                  </div>
                  <div className="admin-order-row-meta">
                    <span dir="ltr">{order.email}</span>
                    <time>{formatDate(order.createdAt, "fa")}</time>
                    {order.attachment && <PaperclipBadge />}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="admin-empty">
              <Inbox size={28} />
              <strong>سفارشی در این نما پیدا نشد.</strong>
              <p>فیلتر را تغییر دهید یا یک درخواست آزمایشی از فرم سایت ثبت کنید.</p>
              <button type="button" className="admin-btn admin-btn-secondary admin-btn-sm" onClick={() => { setStatusFilter("all"); setQuery(""); void loadOrders("all", ""); }}>نمایش همه</button>
            </div>
          )}
        </section>

        {selected && (
          <aside className="admin-panel-card admin-order-detail">
            <div className="admin-order-detail-head">
              <div>
                <small>ORDER #{fa(selected.id)}</small>
                <div className="admin-detail-code"><code dir="ltr">{selected.trackingCode}</code><CopyButton value={selected.trackingCode} /></div>
              </div>
              <div className="admin-detail-head-actions">
                <a href={`/track?code=${selected.trackingCode}`} target="_blank" className="admin-icon-btn" title="صفحه پیگیری عمومی"><ExternalLink size={16} /></a>
                <button type="button" className="admin-icon-btn" onClick={() => setSelected(null)} aria-label="بستن جزئیات"><X size={17} /></button>
              </div>
            </div>

            {detailLoading && <div className="admin-inline-loading"><LoaderCircle size={15} className="spin" />در حال دریافت رویدادها…</div>}
            {error && <div className="admin-form-error">{error}</div>}

            <div className="admin-detail-section">
              <h3><UserRound size={16} />مشخصات درخواست‌دهنده</h3>
              <dl className="admin-kv-grid">
                <div><dt>نام</dt><dd>{selected.customerName}</dd></div>
                <div><dt>برند / شرکت</dt><dd>{selected.company || "—"}</dd></div>
                <div><dt>ایمیل</dt><dd><a href={`mailto:${selected.email}`} dir="ltr"><Mail size={13} />{selected.email}</a></dd></div>
                <div><dt>تلفن</dt><dd><a href={`tel:${selected.phone}`} dir="ltr"><Phone size={13} />{selected.phone}</a></dd></div>
              </dl>
            </div>

            <div className="admin-detail-section">
              <h3><Building2 size={16} />دامنه درخواست</h3>
              <dl className="admin-kv-grid">
                <div><dt>نوع پروژه</dt><dd>{serviceName(selected.projectType)}</dd></div>
                <div><dt>بسته</dt><dd>{packageName(selected.packageSlug)}</dd></div>
                <div><dt>بودجه</dt><dd><WalletCards size={13} />{budgetLabels[selected.budget] || selected.budget}</dd></div>
                <div><dt>زمان‌بندی</dt><dd><CalendarClock size={13} />{timelineLabels[selected.timeline || "flexible"] || selected.timeline}</dd></div>
                <div><dt>زبان فرم</dt><dd dir="ltr">{selected.locale.toUpperCase()}</dd></div>
                <div><dt>ثبت</dt><dd>{formatDate(selected.createdAt, "fa")}</dd></div>
              </dl>
              <div className="admin-brief-box">{selected.description}</div>
              {selected.attachment && (
                <a href={`/api/admin/orders/${selected.id}/attachment`} className="admin-attachment-download">
                  <span><Download size={17} /></span>
                  <div><strong dir="auto">{selected.attachment.originalName}</strong><small>{formatBytes(selected.attachment.size, "fa")} · دانلود خصوصی مدیر</small></div>
                  <Download size={15} />
                </a>
              )}
            </div>

            <div className="admin-detail-section">
              <div className="admin-section-title-row">
                <h3><BellRing size={16} />وضعیت اعلان‌ها</h3>
                <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => void retryNotifications()} disabled={notifying || !canNotify} title={!canNotify ? "کلید سرویس‌ها را در .env تنظیم کنید" : "ارسال مجدد رسید و اعلان مدیر"}>
                  {notifying ? <LoaderCircle size={14} className="spin" /> : <Send size={14} />}ارسال / تست مجدد
                </button>
              </div>
              <div className="admin-notify-badges">
                <span className={`notify-${selected.emailStatus}`}>ایمیل: {notificationLabels[selected.emailStatus] || selected.emailStatus}</span>
                <span className={`notify-${selected.smsStatus}`}>پیامک: {notificationLabels[selected.smsStatus] || selected.smsStatus}</span>
              </div>
            </div>

            <div className="admin-detail-section">
              <h3><Save size={16} />مدیریت وضعیت و یادداشت</h3>
              <div className="admin-field">
                <label htmlFor="order-edit-status">وضعیت سفارش</label>
                <select id="order-edit-status" value={editStatus} onChange={(e) => setEditStatus(e.target.value as OrderStatus)}>
                  {orderStatusSlugs.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
                </select>
              </div>
              <div className="admin-field">
                <label htmlFor="order-public-note">یادداشت عمومی <small>برای مشتری در صفحه پیگیری نمایش داده می‌شود</small></label>
                <textarea id="order-public-note" rows={3} maxLength={2000} value={publicNote} onChange={(e) => setPublicNote(e.target.value)} placeholder="مثلاً: بریف دریافت شد؛ برای هماهنگی جلسه نیازسنجی ایمیل ارسال می‌شود." />
              </div>
              <div className="admin-field">
                <label htmlFor="order-admin-notes">یادداشت داخلی <small>فقط مدیر می‌بیند</small></label>
                <textarea id="order-admin-notes" rows={3} maxLength={4000} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="خلاصه تماس، رقمی که پیشنهاد شد یا نکات داخلی…" />
              </div>
              <button type="button" className="admin-btn admin-btn-primary admin-btn-block" onClick={() => void saveOrder()} disabled={saving}>
                {saving ? <LoaderCircle size={16} className="spin" /> : <Check size={16} />}{saving ? "در حال ذخیره…" : "ذخیره تغییرات سفارش"}
              </button>
            </div>

            {selected.events && selected.events.length > 0 && (
              <div className="admin-detail-section">
                <h3><MessageSquareText size={16} />تاریخچه رویدادها</h3>
                <ol className="admin-order-events">
                  {[...selected.events].reverse().map((event) => (
                    <li key={event.id}><span className={`status-${event.status}`} /><div><strong>{statusLabels[event.status]}</strong><small>{formatDate(event.createdAt, "fa")}</small>{event.note && <p>{event.note}</p>}</div></li>
                  ))}
                </ol>
              </div>
            )}

            <div className="admin-danger-zone">
              {confirmDelete === selected.id ? (
                <div>
                  <p><ShieldAlert size={16} />این عمل سفارش، رویدادها و پیوست خصوصی را دائماً حذف می‌کند.</p>
                  <div><button type="button" className="admin-btn admin-btn-danger admin-btn-sm" onClick={() => void removeOrder(selected.id)} disabled={deleting}>{deleting ? "در حال حذف…" : "تأیید حذف دائمی"}</button><button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => setConfirmDelete(null)}>انصراف</button></div>
                </div>
              ) : (
                <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm admin-danger-text" onClick={() => setConfirmDelete(selected.id)}><Trash2 size={15} />حذف دائمی سفارش</button>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function PaperclipBadge() {
  return <span className="admin-attachment-dot" title="دارای پیوست"><Download size={12} /></span>;
}
