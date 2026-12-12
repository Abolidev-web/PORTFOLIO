"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  BellRing,
  Eye,
  EyeOff,
  Globe2,
  KeyRound,
  Languages,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Save,
  SearchCheck,
  Send,
  Settings2,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { ImageField } from "@/components/admin/image-field";
import { useApp } from "@/components/providers/app-provider";
import type { SiteSettings } from "@/lib/db/types";
import { cx } from "@/lib/utils";

export function SettingsManager({
  initialSettings,
  integrations,
}: {
  initialSettings: SiteSettings;
  integrations: {
    email: boolean;
    sms: boolean;
    dryRun: boolean;
    resendKeyPresent: boolean;
    kavenegarKeyPresent: boolean;
  };
}) {
  const [form, setForm] = useState(initialSettings);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const { notify } = useApp();
  const router = useRouter();

  function update(name: keyof SiteSettings, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
    setDirty(true);
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as {
        settings?: SiteSettings;
        fields?: Record<string, string>;
        message?: string;
      };
      if (!response.ok || !data.settings) {
        if (data.fields) setErrors(data.fields);
        setError(data.fields ? "برخی فیلدها معتبر نیستند؛ موارد مشخص‌شده را اصلاح کنید." : data.message || "ذخیره تنظیمات انجام نشد.");
        return;
      }
      setForm(data.settings);
      setDirty(false);
      setErrors({});
      notify("تنظیمات سایت ذخیره و بلافاصله اعمال شد.", "success");
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-settings-page">
      <div className="admin-page-head">
        <div>
          <span className="admin-kicker" dir="ltr">SITE SETTINGS / SECURITY</span>
          <h1>تنظیمات سایت و امنیت</h1>
          <p>مشخصات برند، متن‌های دو‌زبانه، عکس واقعی، راه‌های ارتباط، شبکه‌ها و متادیتای سئو.</p>
        </div>
        <button type="submit" form="site-settings-form" className="admin-btn admin-btn-primary" disabled={saving || !dirty}>
          {saving ? <LoaderCircle size={16} className="spin" /> : <Save size={16} />}{saving ? "در حال ذخیره…" : dirty ? "ذخیره تنظیمات" : "ذخیره شده"}
        </button>
      </div>

      <form id="site-settings-form" onSubmit={save} noValidate>
        {error && <div className="admin-form-error" role="alert">{error}</div>}

        <SettingsSection icon={<UserRound size={18} />} title="عکس واقعی پروفایل" subtitle="Original portrait · بدون فیلتر یا تغییر چهره">
          <ImageField
            portrait
            kind="portrait"
            allowPresets={false}
            value={form.portraitUrl}
            onChange={(url) => update("portraitUrl", url)}
            error={errors.portraitUrl}
          />
          <p className="admin-section-hint">برای بهترین نتیجه، عکس عمودی یا نزدیک به نسبت ۴:۵ با پس‌زمینه ساده انتخاب کنید. تصویر اصلی با `object-fit: cover` و بدون هیچ فیلتر رنگی/چهره‌ای نمایش داده می‌شود؛ تا پیش از بارگذاری، مونوگرام برند نمایش داده خواهد شد.</p>
        </SettingsSection>

        <SettingsSection icon={<Settings2 size={18} />} title="هویت و مشخصات اصلی" subtitle="Brand & factual profile">
          <div className="admin-editor-grid">
            <SettingInput name="brandName" label="نام برند لاتین" value={form.brandName} update={update} error={errors.brandName} ltr mono />
            <SettingInput name="experienceYears" label="سابقه (سال، عدد)" value={form.experienceYears} update={update} error={errors.experienceYears} ltr />
            <SettingInput name="ownerNameFa" label="نام فارسی" value={form.ownerNameFa} update={update} error={errors.ownerNameFa} />
            <SettingInput name="ownerNameEn" label="نام انگلیسی" value={form.ownerNameEn} update={update} error={errors.ownerNameEn} ltr />
            <SettingInput name="roleFa" label="عنوان حرفه‌ای فارسی" value={form.roleFa} update={update} error={errors.roleFa} />
            <SettingInput name="roleEn" label="عنوان حرفه‌ای انگلیسی" value={form.roleEn} update={update} error={errors.roleEn} ltr />
            <SettingInput name="educationFa" label="تحصیلات فارسی" value={form.educationFa} update={update} error={errors.educationFa} />
            <SettingInput name="educationEn" label="تحصیلات انگلیسی" value={form.educationEn} update={update} error={errors.educationEn} ltr />
            <SettingInput name="availabilityFa" label="وضعیت پذیرش فارسی" value={form.availabilityFa} update={update} error={errors.availabilityFa} />
            <SettingInput name="availabilityEn" label="وضعیت پذیرش انگلیسی" value={form.availabilityEn} update={update} error={errors.availabilityEn} ltr />
          </div>
        </SettingsSection>

        <SettingsSection icon={<Languages size={18} />} title="بخش نخست و معرفی دو‌زبانه" subtitle="Hero & about copy">
          <div className="admin-editor-grid">
            <SettingInput name="heroTitleFa" label="تیتر اول فارسی" value={form.heroTitleFa} update={update} error={errors.heroTitleFa} />
            <SettingInput name="heroTitleEn" label="تیتر اول انگلیسی" value={form.heroTitleEn} update={update} error={errors.heroTitleEn} ltr />
            <SettingInput name="heroHighlightFa" label="تیتر برجسته فارسی" value={form.heroHighlightFa} update={update} error={errors.heroHighlightFa} />
            <SettingInput name="heroHighlightEn" label="تیتر برجسته انگلیسی" value={form.heroHighlightEn} update={update} error={errors.heroHighlightEn} ltr />
            <SettingInput name="heroDescriptionFa" label="توضیح Hero فارسی" value={form.heroDescriptionFa} update={update} error={errors.heroDescriptionFa} rows={3} />
            <SettingInput name="heroDescriptionEn" label="توضیح Hero انگلیسی" value={form.heroDescriptionEn} update={update} error={errors.heroDescriptionEn} rows={3} ltr />
            <SettingInput name="aboutFa" label="متن درباره من فارسی" value={form.aboutFa} update={update} error={errors.aboutFa} rows={5} />
            <SettingInput name="aboutEn" label="متن درباره من انگلیسی" value={form.aboutEn} update={update} error={errors.aboutEn} rows={5} ltr />
          </div>
        </SettingsSection>

        <SettingsSection icon={<Globe2 size={18} />} title="تماس مستقیم و شبکه‌های اجتماعی" subtitle="فقط لینک‌های دارای مقدار عمومی نمایش داده می‌شوند">
          <div className="admin-editor-grid">
            <SettingInput name="email" label="ایمیل عمومی" value={form.email} update={update} error={errors.email} ltr placeholder="hello@yourdomain.com" />
            <SettingInput name="phone" label="تلفن / واتس‌اپ عمومی" value={form.phone} update={update} error={errors.phone} ltr placeholder="+98…" />
            <SettingInput name="rubikaId" label="آیدی روبیکا (بدون @)" value={form.rubikaId} update={update} error={errors.rubikaId} ltr full placeholder="username" />
            <SettingInput name="locationFa" label="شیوه / محل همکاری فارسی" value={form.locationFa} update={update} error={errors.locationFa} />
            <SettingInput name="locationEn" label="شیوه / محل همکاری انگلیسی" value={form.locationEn} update={update} error={errors.locationEn} ltr />
            <SettingInput name="responseTimeFa" label="توضیح پاسخ‌گویی فارسی" value={form.responseTimeFa} update={update} error={errors.responseTimeFa} />
            <SettingInput name="responseTimeEn" label="توضیح پاسخ‌گویی انگلیسی" value={form.responseTimeEn} update={update} error={errors.responseTimeEn} ltr />
            <SettingInput name="githubUrl" label="GitHub URL" value={form.githubUrl} update={update} error={errors.githubUrl} ltr full placeholder="https://github.com/…" />
            <SettingInput name="linkedinUrl" label="LinkedIn URL" value={form.linkedinUrl} update={update} error={errors.linkedinUrl} ltr placeholder="https://linkedin.com/in/…" />
            <SettingInput name="instagramUrl" label="Instagram URL" value={form.instagramUrl} update={update} error={errors.instagramUrl} ltr placeholder="https://instagram.com/…" />
            <SettingInput name="telegramUrl" label="Telegram URL" value={form.telegramUrl} update={update} error={errors.telegramUrl} ltr placeholder="https://t.me/…" />
            <SettingInput name="whatsappUrl" label="WhatsApp URL" value={form.whatsappUrl} update={update} error={errors.whatsappUrl} ltr placeholder="https://wa.me/…" />
          </div>
        </SettingsSection>

        <SettingsSection icon={<SearchCheck size={18} />} title="سئو و متادیتا" subtitle="Title & meta description · پیشنهاد: توضیح ۱۲۰ تا ۱۶۰ نویسه">
          <div className="admin-editor-grid">
            <SettingInput name="seoTitleFa" label="عنوان سئو فارسی" value={form.seoTitleFa} update={update} error={errors.seoTitleFa} full />
            <SettingInput name="seoTitleEn" label="عنوان سئو انگلیسی" value={form.seoTitleEn} update={update} error={errors.seoTitleEn} ltr full />
            <SettingInput name="seoDescriptionFa" label="توضیح متا فارسی" value={form.seoDescriptionFa} update={update} error={errors.seoDescriptionFa} rows={3} meta={`${form.seoDescriptionFa.length} / 320`} />
            <SettingInput name="seoDescriptionEn" label="توضیح متا انگلیسی" value={form.seoDescriptionEn} update={update} error={errors.seoDescriptionEn} rows={3} ltr meta={`${form.seoDescriptionEn.length} / 320`} />
          </div>
        </SettingsSection>

        <div className="admin-settings-savebar">
          <span>{dirty ? "تغییرات ذخیره‌نشده دارید." : "تنظیمات با دیتابیس هم‌گام است."}</span>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving || !dirty}>{saving ? <LoaderCircle size={16} className="spin" /> : <Save size={16} />}ذخیره همه تنظیمات</button>
        </div>
      </form>

      <SettingsSection icon={<BellRing size={18} />} title="اتصال ایمیل و پیامک" subtitle="کلیدها عمداً فقط از .env خوانده می‌شوند و در دیتابیس یا مرورگر ذخیره نمی‌شوند">
        <div className="admin-integration-grid">
          <div className="admin-integration-card">
            <span className={integrations.email ? "ready" : "pending"}><Mail size={18} /></span>
            <div><strong>Resend Email</strong><p>{integrations.email ? "ارسال رسید مشتری و هشدار مدیر آماده است." : "RESEND_API_KEY و EMAIL_FROM را در .env مقداردهی کنید؛ NOTIFICATION_EMAIL برای نسخه مدیر اختیاری است (پیش‌فرض: ایمیل سایت)."}</p><code dir="ltr">POST https://api.resend.com/emails</code></div>
            <b className={integrations.email ? "ok" : ""}>{integrations.email ? (integrations.dryRun ? "DRY RUN" : "CONNECTED") : "OFF"}</b>
          </div>
          <div className="admin-integration-card">
            <span className={integrations.sms ? "ready" : "pending"}><Send size={18} /></span>
            <div><strong>Kavenegar SMS</strong><p>{integrations.sms ? "اعلان مدیر و رسید شماره موبایل ایران آماده است." : "KAVENEGAR_API_KEY را در .env قرار دهید؛ NOTIFICATION_MOBILE و KAVENEGAR_SENDER اختیاری‌اند."}</p><code dir="ltr">/v1/{`{key}`}/sms/send.json</code></div>
            <b className={integrations.sms ? "ok" : ""}>{integrations.sms ? (integrations.dryRun ? "DRY RUN" : "CONNECTED") : "OFF"}</b>
          </div>
        </div>
        <p className="admin-section-hint">وضعیت کلیدها: Resend = {integrations.resendKeyPresent ? "موجود" : "خالی"} · Kavenegar = {integrations.kavenegarKeyPresent ? "موجود" : "خالی"} · Dry-run = {integrations.dryRun ? "فعال" : "غیرفعال"}. پس از ویرایش `.env`، فرایند Node را restart کنید. عدم اتصال سرویس هیچ‌گاه مانع ثبت سفارش در دیتابیس نمی‌شود.</p>
      </SettingsSection>

      <PasswordChangeCard />
    </div>
  );
}

function SettingsSection({ icon, title, subtitle, children }: { icon: ReactNode; title: string; subtitle: string; children: ReactNode }) {
  return (
    <section className="admin-panel-card admin-settings-section">
      <div className="admin-settings-section-head">
        <span>{icon}</span>
        <div><h2>{title}</h2><p>{subtitle}</p></div>
      </div>
      {children}
    </section>
  );
}

function SettingInput({
  name,
  label,
  value,
  update,
  error,
  ltr,
  mono,
  full,
  rows,
  placeholder,
  meta,
}: {
  name: keyof SiteSettings;
  label: string;
  value: string;
  update: (name: keyof SiteSettings, value: string) => void;
  error?: string;
  ltr?: boolean;
  mono?: boolean;
  full?: boolean;
  rows?: number;
  placeholder?: string;
  meta?: string;
}) {
  const id = `setting-${name}`;
  return (
    <div className={cx("admin-field", full ? "admin-full" : "admin-half", error && "has-error")}>
      <div className="admin-field-label-row"><label htmlFor={id}>{label}</label>{meta && <small className="mono" dir="ltr">{meta}</small>}</div>
      {rows ? (
        <textarea id={id} rows={rows} value={value} onChange={(e) => update(name, e.target.value)} dir={ltr ? "ltr" : "rtl"} placeholder={placeholder} aria-invalid={Boolean(error)} />
      ) : (
        <input id={id} value={value} onChange={(e) => update(name, e.target.value)} dir={ltr ? "ltr" : "rtl"} className={mono ? "mono" : undefined} placeholder={placeholder} aria-invalid={Boolean(error)} />
      )}
      {error && <p className="admin-field-error">{error}</p>}
    </div>
  );
}

function PasswordChangeCard() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const { notify } = useApp();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("تکرار رمز عبور جدید یکسان نیست.");
      return;
    }
    if (newPassword.length < 12 || !/[a-zA-Z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setError("رمز جدید باید حداقل ۱۲ نویسه و شامل حرف لاتین و عدد باشد.");
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await response.json()) as { message?: string; fields?: Record<string, string> };
      if (!response.ok) {
        setError(data.fields ? Object.values(data.fields)[0] : data.message || "تغییر رمز انجام نشد.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      notify("رمز عبور تغییر کرد؛ نشست‌های دیگر ابطال شدند و نشست فعلی تازه شد.", "success");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setPending(false);
    }
  }

  return (
    <SettingsSection icon={<KeyRound size={18} />} title="تغییر رمز عبور مدیر" subtitle="با تغییر رمز، همه نشست‌های دیگر این حساب باطل می‌شوند">
      <form onSubmit={submit} className="admin-password-form">
        {error && <div className="admin-form-error">{error}</div>}
        <div className="admin-editor-grid">
          <div className="admin-field admin-half">
            <label htmlFor="current-password">رمز عبور فعلی</label>
            <input id="current-password" type={show ? "text" : "password"} dir="ltr" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" required />
          </div>
          <div className="admin-half admin-password-toggle-row">
            <label><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />{show ? <EyeOff size={14} /> : <Eye size={14} />}نمایش رمزها</label>
          </div>
          <div className="admin-field admin-half">
            <label htmlFor="new-password">رمز عبور جدید</label>
            <input id="new-password" type={show ? "text" : "password"} dir="ltr" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" minLength={12} maxLength={128} required />
            <small>حداقل ۱۲ نویسه، شامل حرف لاتین و عدد</small>
          </div>
          <div className="admin-field admin-half">
            <label htmlFor="confirm-password">تکرار رمز عبور جدید</label>
            <input id="confirm-password" type={show ? "text" : "password"} dir="ltr" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" required />
          </div>
        </div>
        <button type="submit" className="admin-btn admin-btn-secondary" disabled={pending || !currentPassword || !newPassword}>
          {pending ? <LoaderCircle size={16} className="spin" /> : <LockKeyhole size={16} />}{pending ? "در حال به‌روزرسانی…" : "به‌روزرسانی رمز عبور"}
        </button>
        <p className="admin-password-assurance"><ShieldCheck size={14} />رمز جدید با scrypt و salt تصادفی ذخیره می‌شود.</p>
      </form>
    </SettingsSection>
  );
}
