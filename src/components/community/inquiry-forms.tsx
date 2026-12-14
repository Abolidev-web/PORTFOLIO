"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";

type FormState = { busy: boolean; message: string; error: boolean };

function Message({ state }: { state: FormState }) {
  if (!state.message) return null;
  return <p className={`form-feedback ${state.error ? "is-error" : "is-success"}`} role={state.error ? "alert" : "status"}>
    {state.error ? <ShieldCheck size={17} /> : <CheckCircle2 size={17} />}{state.message}
  </p>;
}

export function ContactForm({ kind = "general", compact = false }: { kind?: "general" | "cooperation" | "donation"; compact?: boolean }) {
  const [state, setState] = useState<FormState>({ busy: false, message: "", error: false });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setState({ busy: true, message: "", error: false });
    try {
      const response = await fetch("/api/community/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        name: data.get("name"), phone: data.get("phone"), email: data.get("email"), subject: data.get("subject"), message: data.get("message"), kind, consent: data.get("consent") === "on",
      }) });
      const result = await response.json() as { ok?: boolean; message?: string; fields?: Record<string, string> };
      if (!response.ok) throw new Error(result.fields ? Object.values(result.fields)[0] : result.message || "ثبت پیام انجام نشد.");
      setState({ busy: false, message: result.message || "پیام ثبت شد.", error: false });
      form.reset();
    } catch (error) {
      setState({ busy: false, message: error instanceof Error ? error.message : "ارتباط با سرور برقرار نشد.", error: true });
    }
  }
  return <form className={`community-form${compact ? " community-form-compact" : ""}`} onSubmit={submit}>
    <div className="form-grid">
      <label className="form-field"><span>نام و نام خانوادگی <b>*</b></span><input name="name" autoComplete="name" minLength={2} maxLength={80} required placeholder="نام شما" /></label>
      <label className="form-field"><span>شماره تماس</span><input name="phone" type="tel" autoComplete="tel" maxLength={32} placeholder="برای پاسخ‌گویی" /></label>
      <label className="form-field"><span>ایمیل</span><input name="email" type="email" autoComplete="email" maxLength={160} placeholder="name@example.com" dir="ltr" /></label>
      {!compact && <label className="form-field"><span>موضوع</span><input name="subject" maxLength={120} placeholder="موضوع پیام" /></label>}
      <label className="form-field form-field-full"><span>پیام <b>*</b></span><textarea name="message" minLength={10} maxLength={2500} required rows={compact ? 4 : 6} placeholder="پیام خود را بنویسید…" /></label>
    </div>
    <label className="form-consent"><input type="checkbox" name="consent" required /><span>موافقم اطلاعات تماس و پیامم فقط برای پاسخ‌گویی به این درخواست استفاده شود.</span></label>
    <Message state={state} />
    <div className="form-submit-row"><p>اطلاعات این فرم عمومی نخواهد شد.</p><button className="button button-gold" type="submit" disabled={state.busy}>{state.busy ? <LoaderCircle size={16} className="spin" /> : null}{state.busy ? "در حال ثبت…" : "ارسال پیام"}<ArrowLeft size={16} /></button></div>
  </form>;
}

export function PledgeForm() {
  const [state, setState] = useState<FormState>({ busy: false, message: "", error: false });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setState({ busy: true, message: "", error: false });
    try {
      const response = await fetch("/api/community/pledge", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        name: data.get("name"), phone: data.get("phone"), amountToman: data.get("amountToman"), purpose: data.get("purpose"), message: data.get("message"), consent: data.get("consent") === "on",
      }) });
      const result = await response.json() as { ok?: boolean; message?: string; fields?: Record<string, string> };
      if (!response.ok) throw new Error(result.fields ? Object.values(result.fields)[0] : result.message || "ثبت درخواست انجام نشد.");
      setState({ busy: false, message: result.message || "درخواست ثبت شد.", error: false });
      form.reset();
    } catch (error) {
      setState({ busy: false, message: error instanceof Error ? error.message : "ارتباط با سرور برقرار نشد.", error: true });
    }
  }
  return <form className="community-form pledge-form" onSubmit={submit}>
    <div className="form-grid">
      <label className="form-field"><span>نام و نام خانوادگی <b>*</b></span><input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
      <label className="form-field"><span>شماره تماس <b>*</b></span><input name="phone" required type="tel" minLength={7} maxLength={32} autoComplete="tel" dir="ltr" /></label>
      <label className="form-field"><span>مبلغ مورد نظر (تومان، اختیاری)</span><input name="amountToman" type="number" min="0" max="2000000000000" step="1" inputMode="numeric" placeholder="در صورت تمایل" /></label>
      <label className="form-field"><span>موضوع نذر <b>*</b></span><input name="purpose" required minLength={2} maxLength={180} placeholder="برای نمونه: نذر عام" /></label>
      <label className="form-field form-field-full"><span>توضیح تکمیلی</span><textarea name="message" maxLength={1200} rows={4} placeholder="زمان مناسب تماس یا توضیح لازم…" /></label>
    </div>
    <div className="pledge-privacy-note"><ShieldCheck size={17} /><span>این فرم فقط درخواست تماس است؛ هیچ پرداخت یا اطلاعات بانکی دریافت نمی‌شود. هماهنگی با مسئولان مجموعه انجام خواهد شد.</span></div>
    <label className="form-consent"><input type="checkbox" name="consent" required /><span>موافقم اطلاعاتم فقط برای پیگیری این درخواست استفاده شود.</span></label>
    <Message state={state} />
    <div className="form-submit-row"><p>پس از ثبت، مدیران درخواست را بررسی می‌کنند.</p><button className="button button-gold" type="submit" disabled={state.busy}>{state.busy ? <LoaderCircle size={16} className="spin" /> : null}{state.busy ? "در حال ثبت…" : "ثبت درخواست تماس"}<ArrowLeft size={16} /></button></div>
  </form>;
}
