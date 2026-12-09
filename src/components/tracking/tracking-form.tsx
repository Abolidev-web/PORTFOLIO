"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  Clock3,
  FileText,
  Info,
  LoaderCircle,
  MessageSquareText,
  Package,
  Radar,
  ShieldAlert,
  WalletCards,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { CopyButton } from "@/components/ui/copy-button";
import type { OrderEvent, OrderStatus, PackagePlan, Service } from "@/lib/db/types";
import type { DictionaryKey } from "@/lib/i18n/dictionaries";
import { IS_STATIC_EXPORT } from "@/lib/paths";
import { cx, formatDate } from "@/lib/utils";

interface PublicOrder {
  trackingCode: string;
  customerName: string;
  projectType: string;
  packageSlug: string | null;
  budget: string;
  timeline: string | null;
  description: string;
  attachmentName: string | null;
  status: OrderStatus;
  publicNote: string | null;
  createdAt: string;
  updatedAt: string;
  events: OrderEvent[];
}

const activeFlow: OrderStatus[] = ["new", "reviewing", "quoted", "in_progress", "completed"];

export function TrackingForm({
  initialCode = "",
  services,
  packages,
}: {
  initialCode?: string;
  services: Service[];
  packages: PackagePlan[];
}) {
  const { locale, dir, t } = useApp();
  const searchParams = useSearchParams();
  const rawInitialCode = (initialCode || searchParams.get("code") || "").trim();
  const [code, setCode] = useState(
    /^SYD-\d{4}-[A-Z0-9]{6,12}$/i.test(rawInitialCode) ? rawInitialCode.toUpperCase() : "",
  );
  const [contact, setContact] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (IS_STATIC_EXPORT) {
      setError(t("static.trackNotice"));
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), contact: contact.trim() }),
      });
      const payload = (await response.json()) as { order?: PublicOrder; message?: string; fields?: Record<string, string> };
      if (!response.ok || !payload.order) {
        setOrder(null);
        if (payload.fields) setError(Object.values(payload.fields)[0]);
        else if (response.status === 404) setError(locale === "fa" ? "درخواستی با این ترکیب کد و راه تماس پیدا نشد. املای هر دو را بررسی کنید." : "No request matched both that code and contact detail. Please check both.");
        else if (response.status === 429) setError(locale === "fa" ? "تعداد تلاش‌ها زیاد است؛ چند دقیقه بعد دوباره امتحان کنید." : "Too many attempts. Please try again in a few minutes.");
        else setError(payload.message || t("form.errorGeneric"));
        return;
      }
      setOrder(payload.order);
    } catch {
      setError(locale === "fa" ? "ارتباط با سرور برقرار نشد." : "Could not connect to the server.");
    } finally {
      setPending(false);
    }
  }

  const serviceTitle = order ? services.find((item) => item.slug === order.projectType)?.title[locale] || (order.projectType === "other" ? t("services.other") : order.projectType) : "";
  const packageTitle = order?.packageSlug ? packages.find((item) => item.slug === order.packageSlug)?.name[locale] || order.packageSlug : null;
  const currentStep = order ? activeFlow.indexOf(order.status) : -1;

  return (
    <div className="tracking-experience">
      {IS_STATIC_EXPORT && (
        <div className="static-mode-notice" role="note">
          <Info size={18} aria-hidden="true" />
          <p><strong>{t("static.badge")}:</strong> {t("static.trackNotice")}</p>
        </div>
      )}
      <form className="tracking-form surface-card" onSubmit={submit} noValidate>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="tracking-code">{t("track.codeLabel")}</label>
            <input id="tracking-code" dir="ltr" className="mono" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder={t("track.codePlaceholder")} required maxLength={24} autoComplete="off" />
          </div>
          <div className="form-field">
            <label htmlFor="tracking-contact">{t("track.contactLabel")}</label>
            <input id="tracking-contact" dir="ltr" value={contact} onChange={(e) => setContact(e.target.value)} placeholder={t("track.contactPlaceholder")} required maxLength={160} autoComplete="email" />
          </div>
        </div>
        {error && <div className="form-alert" role="alert"><ShieldAlert size={17} />{error}</div>}
        <div className="tracking-form-actions">
          <button type="submit" className="button button-primary" disabled={pending || code.trim().length < 8 || contact.trim().length < 5}>
            {pending ? <LoaderCircle size={17} className="spin" /> : <Radar size={17} />}
            {pending ? t("action.tracking") : t("action.trackSubmit")}
            {!pending && <Arrow size={16} />}
          </button>
          <p>{t("track.newHere")} <Link href="/#order">{t("action.startProject")}</Link></p>
        </div>
      </form>

      {order && (
        <section className="tracking-result" aria-live="polite">
          <div className="tracking-result-head surface-card">
            <div>
              <span className={cx("order-status-badge", `status-${order.status}`)}>{t(`status.${order.status}` as DictionaryKey)}</span>
              <h2>{t("track.resultTitle")}</h2>
              <p>{order.customerName} · {serviceTitle}</p>
            </div>
            <div className="tracking-result-code">
              <code dir="ltr">{order.trackingCode}</code>
              <CopyButton value={order.trackingCode} />
            </div>
          </div>

          {order.status !== "cancelled" ? (
            <ol className="tracking-stepper surface-card" aria-label={t("track.history")}>
              {activeFlow.map((status, index) => (
                <li key={status} className={cx(index <= currentStep && "is-complete", index === currentStep && "is-current")}>
                  <span>{index < currentStep ? <Check size={14} /> : index === currentStep ? <Clock3 size={14} /> : <Circle size={12} />}</span>
                  <small>{t(`status.${status}` as DictionaryKey)}</small>
                </li>
              ))}
            </ol>
          ) : (
            <div className="form-alert"><ShieldAlert size={17} />{t("status.cancelled")}</div>
          )}

          <div className="tracking-detail-grid">
            <div className="surface-card tracking-update-card">
              <h3><MessageSquareText size={18} />{t("track.publicUpdate")}</h3>
              <p>{order.publicNote || t("track.noPublicNote")}</p>
              <small>{t("blog.updated")}: {formatDate(order.updatedAt, locale)}</small>
            </div>
            <dl className="surface-card tracking-meta-list">
              <div><Package size={16} /><dt>{t("form.package")}</dt><dd>{packageTitle || t("form.noPackage")}</dd></div>
              <div><WalletCards size={16} /><dt>{t("form.budget")}</dt><dd>{t(`budget.${order.budget}` as DictionaryKey)}</dd></div>
              <div><Clock3 size={16} /><dt>{t("form.timeline")}</dt><dd>{t(`timeline.${(order.timeline || "flexible")}` as DictionaryKey)}</dd></div>
              <div><FileText size={16} /><dt>{t("track.attachment")}</dt><dd dir="auto">{order.attachmentName || "—"}</dd></div>
            </dl>
          </div>

          <div className="surface-card tracking-brief-card">
            <h3>{t("track.brief")}</h3>
            <p>{order.description}</p>
          </div>

          <div className="surface-card tracking-events-card">
            <h3>{t("track.history")}</h3>
            <ol>
              {order.events.map((event) => (
                <li key={event.id}>
                  <span className={cx("event-dot", `status-${event.status}`)} />
                  <div><strong>{t(`status.${event.status}` as DictionaryKey)}</strong><small>{formatDate(event.createdAt, locale)}</small>{event.note && <p>{event.note}</p>}</div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  );
}
