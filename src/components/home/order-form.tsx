"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileUp,
  Info,
  LoaderCircle,
  LockKeyhole,
  Paperclip,
  Radar,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { CopyButton } from "@/components/ui/copy-button";
import type { PackagePlan, Service } from "@/lib/db/types";
import {
  budgetSlugs,
  timelineSlugs,
  type DictionaryKey,
} from "@/lib/i18n/dictionaries";
import { IS_STATIC_EXPORT } from "@/lib/paths";
import { cx, formatBytes, formatNumber, toEnglishDigits } from "@/lib/utils";

const MAX_FILE = 8 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(["pdf", "doc", "docx", "zip", "txt", "md", "jpg", "jpeg", "png", "webp"]);

interface SuccessResult {
  trackingCode: string;
  emailNotification: string;
  smsNotification: string;
}

export function OrderForm({
  services,
  packages,
  initialService = "",
  initialPackage = "",
}: {
  services: Service[];
  packages: PackagePlan[];
  initialService?: string;
  initialPackage?: string;
}) {
  const { locale, dir, t, notify } = useApp();
  const searchParams = useSearchParams();
  const serviceParam = initialService || searchParams.get("service") || "";
  const packageParam = initialPackage || searchParams.get("package") || "";
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState(
    serviceParam === "other" || services.some((item) => item.slug === serviceParam) ? serviceParam : "",
  );
  const [packageSlug, setPackageSlug] = useState(
    packages.some((item) => item.slug === packageParam) ? packageParam : "",
  );
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("flexible");
  const [description, setDescription] = useState("");
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState<SuccessResult | null>(null);
  const startedAt = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const message = (fa: string, en: string) => (locale === "fa" ? fa : en);

  function validateFile(candidate: File | null) {
    if (!candidate) return true;
    const ext = candidate.name.split(".").pop()?.toLowerCase() || "";
    if (candidate.size > MAX_FILE) {
      setErrors((current) => ({ ...current, attachment: t("form.uploadErrorSize") }));
      return false;
    }
    if (candidate.size === 0 || !ALLOWED_EXTENSIONS.has(ext)) {
      setErrors((current) => ({ ...current, attachment: t("form.uploadErrorType") }));
      return false;
    }
    setErrors((current) => {
      const next = { ...current };
      delete next.attachment;
      return next;
    });
    setFile(candidate);
    return true;
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    validateFile(event.dataTransfer.files?.[0] || null);
  }

  function removeFile() {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setErrors((current) => {
      const next = { ...current };
      delete next.attachment;
      return next;
    });
  }

  function clearFieldError(name: string) {
    if (!errors[name]) return;
    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function validateClient() {
    const next: Record<string, string> = {};
    if (customerName.trim().length < 2) next.customerName = message("نام را کامل وارد کنید.", "Enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = message("ایمیل معتبر وارد کنید.", "Enter a valid email address.");
    if (toEnglishDigits(phone).replace(/\D/g, "").length < 7) next.phone = message("شماره تماس معتبر وارد کنید.", "Enter a valid phone or WhatsApp number.");
    if (!projectType) next.projectType = t("form.selectService");
    if (!budget) next.budget = t("form.selectBudget");
    if (description.trim().length < 20) next.description = message("حداقل ۲۰ نویسه درباره پروژه بنویسید.", "Please describe the project in at least 20 characters.");
    if (description.length > 6000) next.description = message("توضیحات حداکثر ۶۰۰۰ نویسه باشد.", "Keep the description under 6,000 characters.");
    if (!consent) next.consent = message("برای ادامه، تأیید اطلاعیه حریم خصوصی لازم است.", "Please accept the privacy notice to continue.");
    if (file && !validateFile(file)) next.attachment = t("form.uploadErrorType");
    setErrors(next);
    return next;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (IS_STATIC_EXPORT) {
      setFormError(t("static.orderNotice"));
      notify(t("static.orderNotice"), "info");
      return;
    }
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length) {
      const first = Object.keys(clientErrors)[0];
      shellRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setPending(true);
    try {
      const formElement = event.currentTarget;
      const body = new FormData(formElement);
      body.set("customerName", customerName.trim());
      body.set("email", email.trim());
      body.set("phone", phone.trim());
      body.set("company", company.trim());
      body.set("projectType", projectType);
      body.set("packageSlug", packageSlug);
      body.set("budget", budget);
      body.set("timeline", timeline);
      body.set("description", description.trim());
      body.set("locale", locale);
      body.set("consent", consent ? "true" : "false");
      body.set("startedAt", String(startedAt.current));
      if (file) body.set("attachment", file);
      else body.delete("attachment");

      const response = await fetch("/api/orders", { method: "POST", body });
      const payload = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            code?: string;
            message?: string;
            fields?: Record<string, string>;
            details?: { fields?: Record<string, string> };
            trackingCode?: string;
            notifications?: { email?: string; sms?: string };
          }
        | null;

      if (response.status === 202 && payload?.ok && !payload.trackingCode) {
        setFormError(message("ارسال خودکار شناسایی شد. اگر انسان هستید فرم را بدون ابزار تکمیل خودکار ارسال کنید.", "Automated submission detected. Please submit without form-filling automation."));
        return;
      }

      if (!response.ok || !payload?.ok || !payload.trackingCode) {
        const serverFields = payload?.fields || payload?.details?.fields;
        if (serverFields) {
          setErrors(serverFields);
          const first = Object.keys(serverFields)[0];
          shellRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        }
        if (response.status === 429) {
          setFormError(message("تعداد درخواست‌ها از این اتصال بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.", "Too many requests from this connection. Please try again later."));
        } else {
          setFormError(payload?.message && response.status >= 500 ? t("form.errorGeneric") : serverFields ? t("form.errorGeneric") : payload?.message || t("form.errorGeneric"));
        }
        return;
      }

      setSuccess({
        trackingCode: payload.trackingCode,
        emailNotification: payload.notifications?.email || "not_configured",
        smsNotification: payload.notifications?.sms || "not_configured",
      });
      notify(message("درخواست شما با موفقیت ثبت شد.", "Your project request has been saved."), "success");
      shellRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch {
      setFormError(message("ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی و دوباره تلاش کنید.", "Could not reach the server. Check your connection and try again."));
    } finally {
      setPending(false);
    }
  }

  function resetForm() {
    setCustomerName("");
    setEmail("");
    setPhone("");
    setCompany("");
    setProjectType(initialService || "");
    setPackageSlug(initialPackage || "");
    setBudget("");
    setTimeline("flexible");
    setDescription("");
    setConsent(false);
    removeFile();
    setErrors({});
    setFormError("");
    setSuccess(null);
    startedAt.current = Date.now();
  }

  if (success) {
    const hasNotification = [success.emailNotification, success.smsNotification].some((value) => value !== "not_configured");
    return (
      <div ref={shellRef} className="order-success" role="status">
        <div className="success-icon"><CheckCircle2 size={32} /></div>
        <p className="eyebrow"><span />{t("form.successEyebrow")}</p>
        <h3>{t("form.successTitle")}</h3>
        <p>{t("form.successText")}</p>
        <div className="tracking-code-box">
          <small>{t("form.trackingCode")}</small>
          <div>
            <code dir="ltr">{success.trackingCode}</code>
            <CopyButton value={success.trackingCode} />
          </div>
        </div>
        <p className="success-notification-note">
          <ShieldCheck size={16} />
          {hasNotification ? t("form.notificationConfigured") : t("form.notificationNotConfigured")}
        </p>
        <div className="success-actions">
          <Link href={`/track?code=${encodeURIComponent(success.trackingCode)}`} className="button button-primary">
            <Radar size={17} />{t("action.trackNow")}<Arrow size={16} />
          </Link>
          <button type="button" className="button button-secondary" onClick={resetForm}>
            <RotateCcw size={16} />{t("action.newRequest")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={shellRef} className="order-form-inner">
      <div className="form-head">
        <div>
          <span className="form-kicker mono" dir="ltr">PROJECT BRIEF / 01</span>
          <h3>{t("action.startProject")}</h3>
        </div>
        <p>{t("form.requiredNote")}</p>
      </div>

      {IS_STATIC_EXPORT && (
        <div className="static-mode-notice" role="note">
          <Info size={18} aria-hidden="true" />
          <p><strong>{t("static.badge")}:</strong> {t("static.orderNotice")}</p>
        </div>
      )}

      {formError && <div className="form-alert" role="alert">{formError}</div>}

      <form onSubmit={onSubmit} noValidate encType="multipart/form-data">
        <div className="honeypot" aria-hidden="true">
          <label htmlFor="order-website">Website</label>
          <input id="order-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="form-grid">
          <FormField label={t("form.name")} name="customerName" required error={errors.customerName}>
            <input id="field-customerName" name="customerName" value={customerName} onChange={(e) => { setCustomerName(e.target.value); clearFieldError("customerName"); }} placeholder={t("form.namePlaceholder")} autoComplete="name" maxLength={80} aria-invalid={Boolean(errors.customerName)} aria-describedby={errors.customerName ? "error-customerName" : undefined} />
          </FormField>
          <FormField label={t("form.company")} name="company" optional error={errors.company}>
            <input id="field-company" name="company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder={t("form.companyPlaceholder")} autoComplete="organization" maxLength={120} />
          </FormField>
          <FormField label={t("form.email")} name="email" required error={errors.email}>
            <input id="field-email" name="email" type="email" dir="ltr" value={email} onChange={(e) => { setEmail(e.target.value); clearFieldError("email"); }} placeholder={t("form.emailPlaceholder")} autoComplete="email" maxLength={160} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "error-email" : undefined} />
          </FormField>
          <FormField label={t("form.phone")} name="phone" required error={errors.phone}>
            <input id="field-phone" name="phone" type="tel" dir="ltr" value={phone} onChange={(e) => { setPhone(e.target.value); clearFieldError("phone"); }} placeholder={t("form.phonePlaceholder")} autoComplete="tel" maxLength={24} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "error-phone" : undefined} />
          </FormField>
          <FormField label={t("form.projectType")} name="projectType" required error={errors.projectType}>
            <select id="field-projectType" name="projectType" value={projectType} onChange={(e) => { setProjectType(e.target.value); clearFieldError("projectType"); }} aria-invalid={Boolean(errors.projectType)} aria-describedby={errors.projectType ? "error-projectType" : undefined}>
              <option value="">{t("form.selectService")}</option>
              {services.map((service) => <option key={service.id} value={service.slug}>{service.title[locale]}</option>)}
              <option value="other">{t("services.other")}</option>
            </select>
          </FormField>
          <FormField label={t("form.package")} name="packageSlug" optional error={errors.packageSlug}>
            <select id="field-packageSlug" name="packageSlug" value={packageSlug} onChange={(e) => setPackageSlug(e.target.value)}>
              <option value="">{t("form.noPackage")}</option>
              {packages.map((plan) => <option key={plan.id} value={plan.slug}>{plan.name[locale]}</option>)}
            </select>
          </FormField>
          <FormField label={t("form.budget")} name="budget" required error={errors.budget}>
            <select id="field-budget" name="budget" value={budget} onChange={(e) => { setBudget(e.target.value); clearFieldError("budget"); }} aria-invalid={Boolean(errors.budget)} aria-describedby={errors.budget ? "error-budget" : undefined}>
              <option value="">{t("form.selectBudget")}</option>
              {budgetSlugs.map((slug) => <option key={slug} value={slug}>{t(`budget.${slug}` as DictionaryKey)}</option>)}
            </select>
          </FormField>
          <FormField label={t("form.timeline")} name="timeline" optional error={errors.timeline}>
            <select id="field-timeline" name="timeline" value={timeline} onChange={(e) => setTimeline(e.target.value)}>
              {timelineSlugs.map((slug) => <option key={slug} value={slug}>{t(`timeline.${slug}` as DictionaryKey)}</option>)}
            </select>
          </FormField>
          <FormField label={t("form.description")} name="description" required full error={errors.description} meta={`${formatNumber(description.length, locale)} / ${formatNumber(6000, locale)}`}>
            <textarea id="field-description" name="description" rows={6} value={description} onChange={(e) => { setDescription(e.target.value); clearFieldError("description"); }} placeholder={t("form.descriptionPlaceholder")} maxLength={6000} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "error-description" : undefined} />
          </FormField>

          <div className="form-field form-field-full">
            <div className="form-label-row">
              <label htmlFor="order-attachment">{t("form.attachment")} <small>{t("common.optional")}</small></label>
            </div>
            <input
              ref={fileInputRef}
              id="order-attachment"
              name="attachment"
              type="file"
              className="sr-only"
              accept=".pdf,.doc,.docx,.zip,.txt,.md,.jpg,.jpeg,.png,.webp"
              onChange={(event) => validateFile(event.target.files?.[0] || null)}
              tabIndex={-1}
            />
            {!file ? (
              <div
                className={cx("file-dropzone", dragging && "is-dragging", errors.attachment && "has-error")}
                onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); fileInputRef.current?.click(); } }}
                role="button"
                tabIndex={0}
                aria-label={t("form.uploadCta")}
              >
                <span className="dropzone-icon"><FileUp size={22} /></span>
                <strong>{t("form.uploadCta")}</strong>
                <small>{t("form.uploadHint")}</small>
              </div>
            ) : (
              <div className="selected-file">
                <span className="selected-file-icon"><Paperclip size={18} /></span>
                <div><strong dir="auto">{file.name}</strong><small>{formatBytes(file.size, locale)}</small></div>
                <button type="button" onClick={removeFile} aria-label={t("form.removeFile")}><X size={17} /></button>
              </div>
            )}
            {errors.attachment && <p className="field-error" role="alert">{errors.attachment}</p>}
          </div>

          <div className="form-field form-field-full">
            <label className={cx("consent-row", errors.consent && "has-error")}>
              <input type="checkbox" name="consent" checked={consent} onChange={(e) => { setConsent(e.target.checked); clearFieldError("consent"); }} />
              <span>
                {t("form.consentPrefix")} <Link href="/privacy" target="_blank">{t("form.privacy")}</Link>.
              </span>
            </label>
            {errors.consent && <p id="error-consent" className="field-error" role="alert">{errors.consent}</p>}
          </div>
        </div>

        <div className="form-submit-row">
          <button type="submit" className="button button-primary button-lg" disabled={pending}>
            {pending ? <LoaderCircle size={18} className="spin" /> : <Send size={17} />}
            <span>{pending ? t("action.sending") : t("action.sendRequest")}</span>
            {!pending && <Arrow size={17} />}
          </button>
          <p><LockKeyhole size={14} />{t("form.securityNote")}</p>
        </div>
      </form>
    </div>
  );
}

function FormField({
  label,
  name,
  required,
  full,
  error,
  meta,
  children,
}: {
  label: string;
  name: string;
  required?: boolean;
  optional?: boolean;
  full?: boolean;
  error?: string;
  meta?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cx("form-field", full && "form-field-full", error && "has-error")}>
      <div className="form-label-row">
        <label htmlFor={`field-${name}`}>
          {label} {required && <b aria-hidden="true">*</b>}
        </label>
        {meta && <span className="field-meta mono">{meta}</span>}
      </div>
      {children}
      {error && <p id={`error-${name}`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}
