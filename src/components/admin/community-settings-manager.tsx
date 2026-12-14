"use client";

import { useState, type FormEvent } from "react";
import { Check, LoaderCircle, Save, ShieldCheck } from "lucide-react";

type Settings = { contactPhone: string; contactEmail: string; instagramUrl: string; telegramUrl: string; liveUrl: string; liveStatus: string };
export function CommunitySettingsManager({ initialSettings }: { initialSettings: Settings }) {
  const [form, setForm] = useState(initialSettings);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  function update(key: keyof Settings, value: string) { setForm((current) => ({ ...current, [key]: value })); }
  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setSuccess("");
    try {
      const response = await fetch("/api/admin/community/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await response.json() as { settings?: Settings; message?: string; fields?: Record<string, string> };
      if (!response.ok) throw new Error(result.fields ? Object.values(result.fields)[0] : result.message || "تنظیمات ذخیره نشد.");
      if (result.settings) setForm(result.settings); setSuccess("تنظیمات ذخیره شد.");
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "ذخیره انجام نشد."); }
    finally { setBusy(false); }
  }
  return <form className="admin-settings-form" onSubmit={save}>
    {error && <p className="admin-error-banner" role="alert">{error}</p>}{success && <p className="admin-success-banner" role="status"><Check size={15} />{success}</p>}
    <section className="admin-settings-card"><div className="admin-settings-heading"><span><ShieldCheck size={18} /></span><div><h2>راه‌های تماس عمومی</h2><p>فقط اطلاعاتی را ثبت کنید که انتشار عمومی آن‌ها مجاز است.</p></div></div><div className="admin-form-grid">
      <label className="admin-form-field"><span>شماره تلفن</span><input type="tel" dir="ltr" maxLength={32} value={form.contactPhone} onChange={(event) => update("contactPhone", event.target.value)} placeholder="در صورت تمایل" /></label>
      <label className="admin-form-field"><span>ایمیل عمومی</span><input type="email" dir="ltr" maxLength={160} value={form.contactEmail} onChange={(event) => update("contactEmail", event.target.value)} placeholder="contact@example.org" /></label>
      <label className="admin-form-field"><span>پیوند اینستاگرام (HTTPS)</span><input type="url" dir="ltr" value={form.instagramUrl} onChange={(event) => update("instagramUrl", event.target.value)} placeholder="https://instagram.com/..." /></label>
      <label className="admin-form-field"><span>پیوند تلگرام (HTTPS)</span><input type="url" dir="ltr" value={form.telegramUrl} onChange={(event) => update("telegramUrl", event.target.value)} placeholder="https://t.me/..." /></label>
    </div></section>
    <section className="admin-settings-card"><div className="admin-settings-heading"><span><ShieldCheck size={18} /></span><div><h2>وضعیت پخش زنده</h2><p>پخش زنده تنها با فعال‌سازی صریح و پیوند امن HTTPS در صفحه عمومی نشان داده می‌شود.</p></div></div><div className="admin-form-grid">
      <label className="admin-form-field"><span>پیوند پخش HTTPS</span><input type="url" dir="ltr" value={form.liveUrl} onChange={(event) => update("liveUrl", event.target.value)} placeholder="https://…" /></label>
      <label className="admin-form-field"><span>وضعیت</span><select value={form.liveStatus} onChange={(event) => update("liveStatus", event.target.value)}><option value="offline">غیرفعال</option><option value="live">فعال و قابل نمایش</option></select></label>
    </div><p className="admin-inline-warning">این گزینه فقط پیوند رسمی را نشان می‌دهد و هیچ پخش خودکاری را شبیه‌سازی نمی‌کند.</p></section>
    <div className="admin-form-actions"><span>تنظیمات حساس یا کلید سرویس خارجی در این صفحه ذخیره نمی‌شود.</span><button type="submit" className="admin-primary-button" disabled={busy}>{busy ? <LoaderCircle size={16} className="spin" /> : <Save size={16} />}{busy ? "در حال ذخیره…" : "ذخیره تنظیمات"}</button></div>
  </form>;
}
