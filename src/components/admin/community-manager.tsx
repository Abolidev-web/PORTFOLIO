"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArrowLeft, CalendarDays, Check, CircleDollarSign, FileText, Image as ImageIcon, LoaderCircle, MessageSquare, Plus, Save, Search, Trash2, UploadCloud, Users, X, type LucideIcon } from "lucide-react";
import type { CommunityCollection } from "@/lib/community/repository";

type AdminItem = Record<string, unknown>;
type FieldType = "text" | "textarea" | "select" | "checkbox" | "number" | "date" | "datetime-local" | "url";
type Field = { name: string; label: string; type: FieldType; required?: boolean; maxLength?: number; options?: Array<{ value: string; label: string }>; hint?: string };
type CollectionConfig = { title: string; singular: string; description: string; fields: Field[]; icon: LucideIcon };

const publishedOptions = [{ value: "draft", label: "پیش‌نویس" }, { value: "published", label: "منتشرشده" }];
const configs: Record<CommunityCollection, CollectionConfig> = {
  announcements: { title: "اخبار و اطلاعیه‌ها", singular: "اطلاعیه", description: "متن‌های ثبت‌شده پس از ذخیره و انتشار در سایت عمومی نمایش داده می‌شوند.", icon: FileText, fields: [
    { name: "title", label: "عنوان", type: "text", required: true, maxLength: 180 }, { name: "excerpt", label: "خلاصه", type: "textarea", maxLength: 400 }, { name: "body", label: "متن کامل", type: "textarea", maxLength: 8000 },
    { name: "category", label: "نوع محتوا", type: "select", required: true, options: [{ value: "announcement", label: "خبر" }, { value: "notice", label: "اطلاعیه" }] },
    { name: "isPinned", label: "سنجاق در ابتدای فهرست", type: "checkbox" }, { name: "status", label: "وضعیت انتشار", type: "select", required: true, options: publishedOptions },
  ] },
  events: { title: "مراسم و تقویم", singular: "مراسم", description: "زمان به ساعت ایران ثبت می‌شود. پخش زنده فقط با پیوند HTTPS و فعال‌سازی صریح نمایش داده می‌شود.", icon: CalendarDays, fields: [
    { name: "title", label: "عنوان مراسم", type: "text", required: true, maxLength: 180 }, { name: "eventKind", label: "دسته‌بندی", type: "text", required: true, maxLength: 80 },
    { name: "summary", label: "خلاصه", type: "textarea", maxLength: 400 }, { name: "details", label: "جزئیات برنامه", type: "textarea", maxLength: 8000 },
    { name: "startsAt", label: "زمان آغاز (ساعت ایران)", type: "datetime-local", required: true }, { name: "endsAt", label: "زمان پایان (اختیاری)", type: "datetime-local" },
    { name: "location", label: "مکان", type: "text", maxLength: 180 }, { name: "livestreamUrl", label: "پیوند پخش HTTPS", type: "url", hint: "برای پخش زنده باید لینک معتبر وارد شود." },
    { name: "streamStatus", label: "وضعیت پخش", type: "select", options: [{ value: "scheduled", label: "برنامه‌ریزی‌شده" }, { value: "live", label: "فعال - روی سایت نمایش داده می‌شود" }, { value: "ended", label: "پایان‌یافته" }] },
    { name: "status", label: "وضعیت انتشار", type: "select", required: true, options: publishedOptions },
  ] },
  media: { title: "رسانه‌ها و آرشیو", singular: "رسانه", description: "برای بارگذاری، فایل تصویر واقعی انتخاب کنید. صوت و ویدئو باید از نشانی HTTPS معتبر ارائه شوند.", icon: ImageIcon, fields: [
    { name: "title", label: "عنوان رسانه", type: "text", required: true, maxLength: 180 }, { name: "mediaType", label: "نوع رسانه", type: "select", required: true, options: [{ value: "image", label: "تصویر" }, { value: "audio", label: "صوت" }, { value: "video", label: "ویدئو" }, { value: "document", label: "سند" }] },
    { name: "description", label: "شرح", type: "textarea", maxLength: 800 }, { name: "fileUrl", label: "نشانی فایل", type: "text", required: true, hint: "فایل محلی بارگذاری‌شده یا پیوند امن HTTPS." },
    { name: "thumbnailUrl", label: "نشانی تصویر بندانگشتی (اختیاری)", type: "text" }, { name: "status", label: "وضعیت انتشار", type: "select", required: true, options: publishedOptions },
  ] },
  staff: { title: "خادمان حسینیه", singular: "خادم", description: "اطلاعات فقط با رضایت فرد و تأیید مدیران برای عموم منتشر شود.", icon: Users, fields: [
    { name: "name", label: "نام", type: "text", required: true, maxLength: 100 }, { name: "roleTitle", label: "عنوان خدمت", type: "text", required: true, maxLength: 120 },
    { name: "bio", label: "معرفی کوتاه", type: "textarea", maxLength: 1000 }, { name: "photoUrl", label: "نشانی تصویر (اختیاری)", type: "text" },
    { name: "sortOrder", label: "ترتیب نمایش", type: "number" }, { name: "status", label: "وضعیت انتشار", type: "select", required: true, options: publishedOptions },
  ] },
  donations: { title: "دفتر نذورات", singular: "ردیف نذر", description: "فقط مبلغ واقعی دریافت‌شده و تأییدشده را ثبت کنید. واحد همه مبالغ تومان است؛ هیچ اطلاعات بانکی در این فرم ذخیره نمی‌شود.", icon: CircleDollarSign, fields: [
    { name: "amountToman", label: "مبلغ دریافت‌شده (تومان)", type: "number", required: true }, { name: "purpose", label: "موضوع مصرف یا نذر", type: "text", required: true, maxLength: 180 },
    { name: "receivedAt", label: "تاریخ دریافت", type: "date", required: true }, { name: "publicNote", label: "یادداشت عمومی (اختیاری)", type: "textarea", maxLength: 500 },
    { name: "status", label: "وضعیت گزارش", type: "select", required: true, options: [{ value: "verified", label: "تأیید و انتشار" }, { value: "hidden", label: "مخفی" }] },
  ] },
  messages: { title: "پیام‌های دریافتی", singular: "پیام", description: "پیام‌ها و اطلاعات تماس خصوصی هستند و در صفحات عمومی نمایش داده نمی‌شوند.", icon: MessageSquare, fields: [] },
  pledges: { title: "درخواست‌های نذر", singular: "درخواست", description: "درخواست‌ها تعهد یا پرداخت مالی محسوب نمی‌شوند. وضعیت پیگیری را پس از تماس به‌روز کنید.", icon: CircleDollarSign, fields: [] },
};
const statusLabel: Record<string, string> = { draft: "پیش‌نویس", published: "منتشرشده", new: "جدید", read: "دیده‌شده", replied: "پاسخ‌داده‌شده", archived: "بایگانی", contacted: "تماس‌گرفته‌شده", completed: "تکمیل‌شده", cancelled: "لغوشده", verified: "تأییدشده", hidden: "مخفی", scheduled: "برنامه‌ریزی‌شده", live: "پخش زنده", ended: "پایان‌یافته" };
const initialValue = (field: Field, collection: CommunityCollection): string | number | boolean => {
  if (field.type === "checkbox") return false;
  if (field.name === "status") return collection === "donations" ? "verified" : "draft";
  if (field.name === "category") return "announcement";
  if (field.name === "eventKind") return "مذهبی";
  if (field.name === "streamStatus") return "scheduled";
  if (field.name === "mediaType") return "image";
  return "";
};
function itemTitle(collection: CommunityCollection, item: AdminItem) {
  if (collection === "staff") return String(item.name || "خادم");
  if (collection === "donations") return String(item.purpose || "نذر");
  if (collection === "pledges") return String(item.purpose || "درخواست نذر");
  return String(item.title || item.subject || (collection === "messages" ? "پیام" : "رکورد"));
}
function itemSubtitle(collection: CommunityCollection, item: AdminItem) {
  if (collection === "messages") return `${String(item.name || "")} · ${String(item.phone || item.email || "راه تماس ثبت نشده")}`;
  if (collection === "pledges") return `${String(item.name || "")} · ${String(item.phone || "")} · ${item.amountToman ? `${new Intl.NumberFormat("fa-IR").format(Number(item.amountToman))} تومان` : "بدون مبلغ پیشنهادی"}`;
  if (collection === "donations") return `${new Intl.NumberFormat("fa-IR").format(Number(item.amountToman || 0))} تومان · ${String(item.receivedAt || "")}`;
  if (collection === "events") return `${String(item.startsAt || "").replace("T", " · ")} · ${String(item.location || "مکان ثبت نشده")}`;
  if (collection === "media") return `${String(item.mediaType || "")} · ${String(item.fileUrl || "")}`;
  return String(item.excerpt || item.summary || item.roleTitle || item.body || "");
}

export function CommunityManager({ collection, initialItems }: { collection: CommunityCollection; initialItems: AdminItem[] }) {
  const config = configs[collection];
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<AdminItem | null>(null);
  const [form, setForm] = useState<Record<string, string | number | boolean>>({});
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const router = useRouter();
  const canCreate = collection !== "messages" && collection !== "pledges";
  const filtered = useMemo(() => items.filter((item) => !query.trim() || Object.values(item).map(String).join(" ").toLowerCase().includes(query.trim().toLowerCase())), [items, query]);

  function startCreate() {
    const blank = Object.fromEntries(config.fields.map((field) => [field.name, initialValue(field, collection)]));
    setForm(blank);
    setEditing({ id: undefined });
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function startEdit(item: AdminItem) {
    const next = Object.fromEntries(config.fields.map((field) => {
      const value = item[field.name];
      return [field.name, field.type === "checkbox" ? Boolean(value) : (value ?? initialValue(field, collection))];
    }));
    setForm(next as Record<string, string | number | boolean>);
    setEditing(item);
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function closeEditor() { setEditing(null); setForm({}); setError(""); }
  function change(field: Field, value: string | number | boolean) { setForm((current) => ({ ...current, [field.name]: value })); }

  async function uploadMedia(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const data = new FormData();
      data.set("file", file);
      data.set("kind", "media");
      const response = await fetch("/api/admin/upload", { method: "POST", body: data });
      const result = await response.json() as { upload?: { url?: string }; message?: string };
      if (!response.ok || !result.upload?.url) throw new Error(result.message || "بارگذاری فایل انجام نشد.");
      setForm((current) => ({ ...current, fileUrl: result.upload!.url! }));
      setNotice("فایل بارگذاری شد؛ پس از ذخیره رکورد در آرشیو قرار می‌گیرد.");
    } catch (uploadError) { setError(uploadError instanceof Error ? uploadError.message : "بارگذاری انجام نشد."); }
    finally { setUploading(false); event.target.value = ""; }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setPending(true);
    setError("");
    setNotice("");
    try {
      const id = Number(editing.id || 0);
      const response = await fetch(`/api/admin/community/${collection}${id ? `/${id}` : ""}`, { method: id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await response.json() as { ok?: boolean; items?: AdminItem[]; message?: string; fields?: Record<string, string> };
      if (!response.ok) throw new Error(result.fields ? Object.values(result.fields)[0] : result.message || "ذخیره انجام نشد.");
      if (result.items) setItems(result.items);
      setEditing(null);
      setNotice(id ? "تغییرات ذخیره شد." : "رکورد جدید ساخته شد.");
      router.refresh();
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "ارتباط با سرور برقرار نشد."); }
    finally { setPending(false); }
  }

  async function updateStatus(item: AdminItem, nextStatus: string) {
    setError("");
    try {
      const response = await fetch(`/api/admin/community/${collection}/${String(item.id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: nextStatus }) });
      const result = await response.json() as { items?: AdminItem[]; message?: string };
      if (!response.ok) throw new Error(result.message || "به‌روزرسانی انجام نشد.");
      if (result.items) setItems(result.items);
      setNotice("وضعیت پیگیری به‌روز شد.");
    } catch (statusError) { setError(statusError instanceof Error ? statusError.message : "به‌روزرسانی انجام نشد."); }
  }

  async function remove(item: AdminItem) {
    if (!window.confirm(`«${itemTitle(collection, item)}» حذف شود؟ این کار قابل بازگشت نیست.`)) return;
    try {
      const response = await fetch(`/api/admin/community/${collection}/${String(item.id)}`, { method: "DELETE" });
      const result = await response.json() as { items?: AdminItem[]; message?: string };
      if (!response.ok) throw new Error(result.message || "حذف انجام نشد.");
      if (result.items) setItems(result.items);
      setNotice("رکورد حذف شد.");
      router.refresh();
    } catch (deleteError) { setError(deleteError instanceof Error ? deleteError.message : "حذف انجام نشد."); }
  }

  function renderField(field: Field) {
    const value = form[field.name];
    if (field.type === "checkbox") return <label className="admin-check-field" key={field.name}><input type="checkbox" checked={Boolean(value)} onChange={(event) => change(field, event.target.checked)} /><span className="admin-check-ui"><Check size={13} /></span><span>{field.label}</span></label>;
    return <label className={`admin-form-field ${field.type === "textarea" ? "is-wide" : ""}`} key={field.name}><span>{field.label}{field.required && <b> *</b>}</span>
      {field.type === "textarea" ? <textarea required={field.required} maxLength={field.maxLength} rows={4} value={String(value ?? "")} onChange={(event) => change(field, event.target.value)} /> : field.type === "select" ? <select required={field.required} value={String(value ?? "")} onChange={(event) => change(field, event.target.value)}>{field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : <input required={field.required} type={field.type} min={field.type === "number" ? 0 : undefined} maxLength={field.maxLength} value={String(value ?? "")} onChange={(event) => change(field, field.type === "number" ? (event.target.value === "" ? "" : Number(event.target.value)) : event.target.value)} />}
      {field.hint && <small>{field.hint}</small>}
      {collection === "media" && field.name === "fileUrl" && <span className="admin-upload-row"><label><UploadCloud size={15} />{uploading ? "در حال بارگذاری…" : "بارگذاری تصویر (حداکثر ۵ مگابایت)"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadMedia} disabled={uploading} /></label><span>JPG · PNG · WebP</span></span>}
    </label>;
  }

  const Icon = config.icon;
  return <div className="admin-collection-page">
    <div className="admin-page-heading"><div><span className="admin-kicker">مدیریت محتوا · {config.title}</span><h1>{config.title}</h1><p>{config.description}</p></div>{canCreate && <button type="button" className="admin-primary-button" onClick={startCreate}><Plus size={16} />افزودن {config.singular}</button>}</div>
    {notice && <div className="admin-success-banner" role="status"><Check size={16} />{notice}<button type="button" aria-label="بستن" onClick={() => setNotice("")}><X size={15} /></button></div>}
    {error && <div className="admin-error-banner" role="alert">{error}<button type="button" aria-label="بستن" onClick={() => setError("")}><X size={15} /></button></div>}

    {editing && <form className="admin-editor-card" onSubmit={save}>
      <div className="admin-editor-heading"><span className="admin-editor-icon"><Icon size={18} /></span><div><strong>{editing.id ? `ویرایش ${config.singular}` : `افزودن ${config.singular}`}</strong><small>فیلدهای دارای * الزامی هستند.</small></div><button type="button" className="admin-icon-button" onClick={closeEditor} aria-label="بستن فرم"><X size={18} /></button></div>
      <div className="admin-form-grid">{config.fields.map(renderField)}</div>
      <div className="admin-editor-footer"><span>{collection === "donations" ? "ثبت ردیف، اطلاعات را در گزارش عمومی نمایش می‌دهد؛ فقط مبلغ قطعی را وارد کنید." : "پیش‌نویس تا زمان انتشار برای عموم پنهان می‌ماند."}</span><div><button type="button" className="admin-secondary-button" onClick={closeEditor}>انصراف</button><button className="admin-primary-button" type="submit" disabled={pending || uploading}>{pending ? <LoaderCircle size={16} className="spin" /> : <Save size={16} />}{pending ? "در حال ذخیره…" : "ذخیره"}</button></div></div>
    </form>}

    <section className="admin-list-card"><div className="admin-list-toolbar"><div><span className="admin-list-icon"><Icon size={17} /></span><strong>فهرست {config.title}</strong><small>{new Intl.NumberFormat("fa-IR").format(items.length)} رکورد</small></div><label className="admin-search-box"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جست‌وجو در فهرست…" /><button type="button" aria-label="پاک‌کردن جست‌وجو" onClick={() => setQuery("")} hidden={!query}><X size={13} /></button></label></div>
      {filtered.length ? <div className="admin-record-list">{filtered.map((item) => <article className="admin-record" key={String(item.id)}>
        <div className="admin-record-main"><span className={`admin-record-type ${collection}`}>{collection === "media" ? <ImageIcon size={16} /> : collection === "events" ? <CalendarDays size={16} /> : collection === "donations" || collection === "pledges" ? <CircleDollarSign size={16} /> : collection === "messages" ? <MessageSquare size={16} /> : collection === "staff" ? <Users size={16} /> : <FileText size={16} />}</span><div className="admin-record-copy"><h2>{itemTitle(collection, item)}</h2><p>{itemSubtitle(collection, item)}</p>{collection === "messages" && item.message ? <blockquote>{String(item.message)}</blockquote> : null}{collection === "pledges" && item.message ? <blockquote>{String(item.message)}</blockquote> : null}{collection === "media" && item.fileUrl ? <a className="admin-record-link" href={String(item.fileUrl)} target="_blank" rel="noopener noreferrer">بازکردن رسانه <ArrowLeft size={12} /></a> : null}</div></div>
        <div className="admin-record-actions">{(collection === "messages" || collection === "pledges") ? <select className="admin-status-select" aria-label="تغییر وضعیت" value={String(item.status || "new")} onChange={(event) => void updateStatus(item, event.target.value)}>{(collection === "messages" ? [{ value: "new", label: "جدید" }, { value: "read", label: "دیده‌شده" }, { value: "replied", label: "پاسخ داده شد" }, { value: "archived", label: "بایگانی" }] : [{ value: "new", label: "جدید" }, { value: "contacted", label: "تماس گرفته شد" }, { value: "completed", label: "تکمیل شد" }, { value: "cancelled", label: "لغو" }]).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : <span className={`admin-status-pill ${String(item.status || "draft")}`}>{statusLabel[String(item.status || "draft")] || String(item.status)}</span>}
          {collection !== "messages" && collection !== "pledges" && <button type="button" className="admin-icon-button" onClick={() => startEdit(item)} aria-label={`ویرایش ${itemTitle(collection, item)}`}><FileText size={15} /></button>}
          {!["messages", "pledges", "donations"].includes(collection) && <button type="button" className="admin-icon-button danger" onClick={() => void remove(item)} aria-label={`حذف ${itemTitle(collection, item)}`}><Trash2 size={15} /></button>}
        </div>
      </article>)}</div> : <div className="admin-empty-state"><span>{collection === "messages" ? <MessageSquare size={22} /> : collection === "pledges" ? <CircleDollarSign size={22} /> : <Archive size={22} />}</span><strong>{query ? "نتیجه‌ای پیدا نشد" : `هنوز ${config.singular}ی ثبت نشده است`}</strong><p>{query ? "عبارت دیگری جست‌وجو کنید." : collection === "messages" || collection === "pledges" ? "درخواست‌های عمومی پس از ثبت در این بخش نمایش داده می‌شوند." : "برای شروع، یک رکورد جدید بسازید یا محتوایی را از آرشیو بارگذاری کنید."}</p>{query ? null : canCreate ? <button type="button" className="admin-secondary-button" onClick={startCreate}><Plus size={14} />افزودن {config.singular}</button> : null}</div>}
    </section>
  </div>;
}
