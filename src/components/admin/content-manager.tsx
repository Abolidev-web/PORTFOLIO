"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  FlaskConical,
  LoaderCircle,
  Pencil,
  Plus,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import { ImageField } from "@/components/admin/image-field";
import { useApp } from "@/components/providers/app-provider";
import type { AdminFieldConfig, CollectionConfig } from "@/lib/admin-config";
import type { AdminFormRecord } from "@/lib/db/content-admin";
import { cx, formatNumber, slugify } from "@/lib/utils";

export function ContentManager({
  config,
  initialItems,
  defaults,
}: {
  config: CollectionConfig;
  initialItems: AdminFormRecord[];
  defaults: AdminFormRecord;
}) {
  const [items, setItems] = useState(initialItems);
  const [view, setView] = useState<"list" | "edit">("list");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AdminFormRecord>(defaults);
  const [query, setQuery] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteItem, setDeleteItem] = useState<AdminFormRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { notify } = useApp();
  const router = useRouter();
  const fa = (value: number) => formatNumber(value, "fa");

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const filtered = items.filter((item) => {
    const haystack = Object.values(item).filter((value) => typeof value === "string").join(" ").toLowerCase();
    return !query.trim() || haystack.includes(query.trim().toLowerCase());
  });

  function update(name: string, value: string | number | boolean) {
    setForm((current) => ({ ...current, [name]: value }));
    setDirty(true);
    setFieldErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function openCreate() {
    setForm({ ...defaults });
    setEditingId(null);
    setFieldErrors({});
    setError("");
    setDirty(false);
    setView("edit");
  }

  function openEdit(item: AdminFormRecord) {
    const next = { ...defaults, ...item };
    setForm(next);
    setEditingId(item.id || null);
    setFieldErrors({});
    setError("");
    setDirty(false);
    setView("edit");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeEditor(force = false) {
    if (!force && dirty && !window.confirm("تغییرات ذخیره‌نشده دارید. بدون ذخیره خارج می‌شوید؟")) return;
    setView("list");
    setDirty(false);
    setError("");
    setFieldErrors({});
  }

  function generateSlug() {
    const source = String(form.titleEn || form.nameEn || "");
    const generated = slugify(source).replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
    if (!generated) {
      notify("ابتدا عنوان انگلیسی را با حروف لاتین وارد کنید.", "info");
      return;
    }
    update("slug", generated);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setError("");
    const missing: Record<string, string> = {};
    for (const field of config.fields) {
      if (field.required && !String(form[field.name] ?? "").trim()) missing[field.name] = `«${field.label}» الزامی است.`;
    }
    if (Object.keys(missing).length) {
      setFieldErrors(missing);
      setError("فیلدهای الزامی مشخص‌شده را کامل کنید.");
      document.getElementById(`admin-field-${Object.keys(missing)[0]}`)?.focus();
      return;
    }

    setSaving(true);
    try {
      const payload: AdminFormRecord = {};
      for (const field of config.fields) {
        const value = form[field.name];
        if (field.type === "checkbox") payload[field.name] = Boolean(value);
        else payload[field.name] = value ?? "";
      }
      const url = editingId ? `/api/admin/content/${config.slug}/${editingId}` : `/api/admin/content/${config.slug}`;
      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        id?: number;
        items?: AdminFormRecord[];
        message?: string;
        fields?: Record<string, string>;
      };
      if (!response.ok) {
        if (data.fields) {
          setFieldErrors(data.fields);
          document.getElementById(`admin-field-${Object.keys(data.fields)[0]}`)?.focus();
        }
        setError(
          response.status === 409
            ? "این نامک (slug) قبلاً استفاده شده است؛ نامک یکتایی انتخاب کنید."
            : data.fields
              ? "برخی فیلدها معتبر نیستند؛ پیام زیر هر فیلد را بررسی کنید."
              : data.message || "ذخیره انجام نشد.",
        );
        return;
      }
      if (data.items) setItems(data.items);
      if (data.id) setEditingId(data.id);
      setDirty(false);
      notify(editingId ? `${config.singular} به‌روزرسانی شد.` : `${config.singular} جدید ساخته شد.`, "success");
      setView("list");
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد؛ دوباره تلاش کنید.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteItem?.id) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/content/${config.slug}/${deleteItem.id}`, { method: "DELETE" });
      const data = (await response.json()) as { items?: AdminFormRecord[] };
      if (!response.ok) throw new Error("delete");
      if (data.items) setItems(data.items);
      else setItems((current) => current.filter((item) => item.id !== deleteItem.id));
      notify(`${config.singular} حذف شد.`, "success");
      setDeleteItem(null);
      if (editingId === deleteItem.id) closeEditor(true);
      router.refresh();
    } catch {
      notify("حذف انجام نشد.", "error");
    } finally {
      setDeleting(false);
    }
  }

  function previewHref(item: AdminFormRecord) {
    if (config.slug === "projects") return `/work/${item.slug}`;
    if (config.slug === "posts") return `/blog/${item.slug}`;
    if (config.slug === "services") return `/?service=${item.slug}#order`;
    if (config.slug === "packages") return `/?package=${item.slug}#order`;
    return config.slug === "testimonials" ? "/#testimonials" : `/#faq-${item.id}`;
  }

  if (view === "edit") {
    const isSample = form.isSample === true;
    return (
      <form className="admin-editor" onSubmit={save} noValidate>
        <div className="admin-editor-topbar">
          <div className="admin-editor-title">
            <button type="button" className="admin-icon-btn" onClick={() => closeEditor()} aria-label="بازگشت"><ArrowRight size={18} /></button>
            <div>
              <span className="admin-kicker">{editingId ? `EDIT #${fa(editingId)}` : "NEW RECORD"}</span>
              <h1>{editingId ? `ویرایش ${config.singular}` : `افزودن ${config.singular}`}</h1>
            </div>
            {dirty && <span className="admin-unsaved-dot">تغییرات ذخیره‌نشده</span>}
          </div>
          <div className="admin-page-actions">
            <button type="button" className="admin-btn admin-btn-secondary" onClick={() => closeEditor()} disabled={saving}>انصراف</button>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              {saving ? <LoaderCircle size={16} className="spin" /> : <Save size={16} />}{saving ? "در حال ذخیره…" : "ذخیره و انتشار"}
            </button>
          </div>
        </div>

        <p className="admin-editor-description">{config.description}</p>
        {error && <div className="admin-form-error" role="alert">{error}</div>}

        {config.hasSample && !isSample && (
          <div className="admin-real-content-notice">
            <ShieldAlert size={18} />
            <span>برچسب «نمونه» خاموش است. این محتوا را فقط زمانی واقعی معرفی کنید که مالکیت، صحت اطلاعات و — برای نظر مشتری — اجازه انتشار آن تأیید شده باشد.</span>
          </div>
        )}

        <div className="admin-editor-grid">
          {config.fields.map((field) => {
            const value = form[field.name];
            if (field.type === "checkbox") {
              return (
                <label key={field.name} className={cx("admin-checkbox-card", field.half && "admin-half", Boolean(value) && "is-checked")}>
                  <input type="checkbox" checked={Boolean(value)} onChange={(e) => update(field.name, e.target.checked)} />
                  <span className="admin-custom-check">{Boolean(value) && <Check size={13} />}</span>
                  <span>{field.label}</span>
                </label>
              );
            }
            if (field.type === "image") {
              return (
                <div key={field.name} className={cx("admin-field", field.half ? "admin-half" : "admin-full")}>
                  <label>{field.label}{field.required && " *"}</label>
                  <ImageField value={String(value || "")} onChange={(url) => update(field.name, url)} error={fieldErrors[field.name]} />
                </div>
              );
            }
            return (
              <div key={field.name} className={cx("admin-field", field.half ? "admin-half" : "admin-full", fieldErrors[field.name] && "has-error")}>
                <div className="admin-field-label-row">
                  <label htmlFor={`admin-field-${field.name}`}>{field.label}{field.required && " *"}</label>
                  {field.name === "slug" && !editingId && (
                    <button type="button" className="admin-mini-action" onClick={generateSlug}><Wand2 size={12} />ساخت از عنوان EN</button>
                  )}
                  {field.help && <small>{field.help}</small>}
                </div>
                {renderInput(field, value, update, fieldErrors[field.name])}
                {fieldErrors[field.name] && <p className="admin-field-error">{translateFieldError(fieldErrors[field.name])}</p>}
              </div>
            );
          })}
        </div>

        <div className="admin-editor-bottom">
          <p>{dirty ? "تغییرات هنوز ذخیره نشده‌اند." : "همه تغییرات ذخیره شده‌اند."}</p>
          <div>
            {editingId && <a href={previewHref(form)} target="_blank" className="admin-btn admin-btn-secondary"><ExternalLink size={15} />پیش‌نمایش عمومی</a>}
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>{saving ? <LoaderCircle size={16} className="spin" /> : <Save size={16} />}ذخیره {config.singular}</button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="admin-collection-page">
      <div className="admin-page-head">
        <div>
          <span className="admin-kicker" dir="ltr">COLLECTION / {config.slug.toUpperCase()}</span>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={openCreate}><Plus size={16} />افزودن {config.singular}</button>
      </div>

      <div className="admin-collection-toolbar">
        <div className="admin-search-form">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`جست‌وجو در ${config.title}…`} aria-label="جست‌وجو" />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="پاک کردن"><X size={14} /></button>}
        </div>
        <div className="admin-collection-summary">
          <span>{fa(items.length)} مورد</span>
          <span>{fa(items.filter((item) => item.isPublished).length)} منتشرشده</span>
          {config.hasSample && <span><FlaskConical size={12} />{fa(items.filter((item) => item.isSample).length)} نمونه</span>}
        </div>
      </div>

      {deleteItem && (
        <div className="admin-confirm-banner" role="alertdialog" aria-label="تأیید حذف">
          <Trash2 size={18} />
          <p>حذف «<strong>{String(deleteItem[config.titleKey] || "")}</strong>» دائمی است و قابل بازگشت نیست.</p>
          <button type="button" className="admin-btn admin-btn-danger admin-btn-sm" onClick={() => void confirmDelete()} disabled={deleting}>{deleting ? "در حال حذف…" : "حذف دائمی"}</button>
          <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => setDeleteItem(null)}>انصراف</button>
        </div>
      )}

      {filtered.length ? (
        <div className="admin-record-grid">
          {filtered.map((item) => (
            <article key={item.id} className={cx("admin-record-card", !item.isPublished && "is-draft")}>
              <div className="admin-record-top">
                <div className="admin-record-badges">
                  <span className={item.isPublished ? "admin-pill-published" : "admin-pill-draft"}>
                    {item.isPublished ? <Eye size={12} /> : <EyeOff size={12} />}{item.isPublished ? "منتشرشده" : "پیش‌نویس"}
                  </span>
                  {item.isSample === true && <span className="admin-pill-sample"><FlaskConical size={12} />نمونه</span>}
                  {item.isPopular === true && <span className="admin-pill-popular"><Star size={11} />پیشنهادی</span>}
                  {item.isFeatured === true && <span className="admin-pill-popular"><Sparkles size={11} />شاخص</span>}
                </div>
                <span className="admin-record-id mono">#{fa(Number(item.id || 0))}</span>
              </div>
              <h2>{String(item[config.titleKey] || "بدون عنوان")}</h2>
              {config.secondaryKey && <p dir={String(item[config.secondaryKey] || "").match(/^[a-z0-9-]+$/i) ? "ltr" : undefined}>{String(item[config.secondaryKey] || "")}</p>}
              <div className="admin-record-actions">
                <button type="button" className="admin-btn admin-btn-secondary admin-btn-sm" onClick={() => openEdit(item)}><Pencil size={14} />ویرایش</button>
                {Boolean(item.isPublished) && <Link href={previewHref(item)} target="_blank" className="admin-btn admin-btn-ghost admin-btn-sm"><ExternalLink size={14} />مشاهده</Link>}
                <button type="button" className="admin-icon-btn admin-delete-btn" onClick={() => setDeleteItem(item)} aria-label={`حذف ${String(item[config.titleKey] || "")}`}><Trash2 size={15} /></button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-panel-card admin-empty">
          <Search size={26} />
          <strong>{query ? "موردی با این عبارت پیدا نشد." : `هنوز ${config.singular}ی ثبت نشده است.`}</strong>
          {query ? <button type="button" className="admin-btn admin-btn-secondary admin-btn-sm" onClick={() => setQuery("")}>پاک کردن جست‌وجو</button> : <button type="button" className="admin-btn admin-btn-primary admin-btn-sm" onClick={openCreate}><Plus size={14} />ساخت اولین مورد</button>}
        </div>
      )}
    </div>
  );
}

function translateFieldError(message: string) {
  if (message.includes("Too small") || message.includes("at least")) return "مقدار این فیلد کوتاه‌تر یا کمتر از حد مجاز است.";
  if (message.includes("Too big") || message.includes("at most")) return "مقدار این فیلد بیش از حد مجاز است.";
  if (message.includes("Invalid input") || message.includes("expected")) return "قالب مقدار واردشده معتبر نیست.";
  if (message.includes("local project image") || message.includes("media")) return "از مسیر تصویر محلی یا کتابخانه رسانه استفاده کنید.";
  return message;
}

function renderInput(
  field: AdminFieldConfig,
  value: string | number | boolean | null | undefined,
  update: (name: string, value: string | number) => void,
  error?: string,
) {
  const id = `admin-field-${field.name}`;
  const common = {
    id,
    name: field.name,
    dir: field.mono || field.name.endsWith("En") ? ("ltr" as const) : undefined,
    className: cx(field.mono && "mono"),
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };
  if (field.type === "textarea") {
    return <textarea {...common} rows={field.rows || 4} value={String(value ?? "")} onChange={(e) => update(field.name, e.target.value)} placeholder={field.placeholder} />;
  }
  if (field.type === "select") {
    return (
      <select {...common} value={String(value ?? "")} onChange={(e) => update(field.name, e.target.value)}>
        {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    );
  }
  return (
    <input
      {...common}
      type={field.type === "number" ? "number" : "text"}
      min={field.name === "rating" ? 1 : undefined}
      max={field.name === "rating" ? 5 : undefined}
      value={String(value ?? "")}
      onChange={(e) => update(field.name, field.type === "number" && field.name !== "rating" ? Number(e.target.value) : e.target.value)}
      placeholder={field.placeholder}
      spellCheck={field.mono ? false : undefined}
    />
  );
}
