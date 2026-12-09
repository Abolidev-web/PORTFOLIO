import { getOrderById, updateOrderStatusAndNotifications } from "@/lib/db/repositories";
import { getSettings } from "@/lib/db/repositories";
import { getDb, type SqliteDatabase } from "@/lib/db/connection";
import type { Locale, Order } from "@/lib/db/types";

export type NotificationState = "not_configured" | "sent" | "partial" | "failed" | "dry_run" | "queued";

const budgetLabels: Record<string, { fa: string; en: string }> = {
  "under-20": { fa: "زیر ۲۰ میلیون تومان", en: "Under 20M Toman" },
  "20-40": { fa: "۲۰ تا ۴۰ میلیون تومان", en: "20M–40M Toman" },
  "40-80": { fa: "۴۰ تا ۸۰ میلیون تومان", en: "40M–80M Toman" },
  "80-plus": { fa: "بیش از ۸۰ میلیون تومان", en: "Above 80M Toman" },
  undecided: { fa: "نیازمند مشاوره", en: "Needs consultation" },
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function notificationConfiguration() {
  const dryRun = process.env.NOTIFICATIONS_DRY_RUN === "true";
  return {
    dryRun,
    // Provider keys enable delivery; NOTIFICATION_EMAIL / NOTIFICATION_MOBILE only add admin copies.
    email: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
    sms: Boolean(process.env.KAVENEGAR_API_KEY),
    adminEmail: Boolean(process.env.NOTIFICATION_EMAIL),
    adminMobile: Boolean(process.env.NOTIFICATION_MOBILE),
  };
}

async function sendResendEmail(input: {
  to: string;
  subject: string;
  text: string;
  html: string;
}) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [input.to],
      subject: input.subject,
      text: input.text,
      html: input.html,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend responded ${response.status}: ${body.slice(0, 240)}`);
  }
}

async function sendKavenegarSms(receptor: string, message: string) {
  const key = encodeURIComponent(process.env.KAVENEGAR_API_KEY || "");
  const body = new URLSearchParams({ receptor, message });
  if (process.env.KAVENEGAR_SENDER) body.set("sender", process.env.KAVENEGAR_SENDER);
  const response = await fetch(`https://api.kavenegar.com/v1/${key}/sms/send.json`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8" },
    body,
    signal: AbortSignal.timeout(10_000),
  });
  const payload = (await response.json().catch(() => null)) as
    | { return?: { status?: number; message?: string } }
    | null;
  if (!response.ok || !payload?.return || payload.return.status !== 200) {
    throw new Error(`Kavenegar SMS failed (${response.status}): ${payload?.return?.message || "unknown error"}`);
  }
}

export function buildCustomerReceipt(order: Order, locale: Locale) {
  const fa = locale === "fa";
  const trackingUrl = `${siteUrl()}/track?code=${encodeURIComponent(order.trackingCode)}`;
  const subject = fa
    ? `درخواست شما ثبت شد | ${order.trackingCode}`
    : `Your project request is received | ${order.trackingCode}`;
  const text = fa
    ? `${order.customerName} عزیز، درخواست «${order.projectType}» با موفقیت ثبت شد.\nکد پیگیری: ${order.trackingCode}\nبرای مشاهده وضعیت، کد پیگیری و ایمیل یا شماره تماس خود را در صفحه پیگیری وارد کنید:\n${trackingUrl}`
    : `Hello ${order.customerName}, your request for “${order.projectType}” has been received.\nTracking code: ${order.trackingCode}\nUse this code and your email or phone number to check its status:\n${trackingUrl}`;
  const html = `<!doctype html><html lang="${locale}" dir="${fa ? "rtl" : "ltr"}"><body style="margin:0;background:#080B12;color:#F4F7FF;font-family:Arial,Tahoma,sans-serif;padding:32px"><div style="max-width:600px;margin:auto;background:#111827;border:1px solid #25324a;border-radius:18px;padding:28px"><p style="color:#42B6FF;letter-spacing:2px;font-size:12px">SYED ABOLFAZL</p><h1 style="font-size:22px;line-height:1.6">${fa ? "درخواست پروژه شما ثبت شد" : "Your project request has been received"}</h1><p style="line-height:1.8;color:#c5d0e4">${escapeHtml(text).replace(/\n/g, "<br>")}</p><div style="margin:22px 0;padding:16px;background:#080B12;border-radius:12px;direction:ltr;text-align:center;font-size:20px;letter-spacing:2px;color:#42B6FF">${escapeHtml(order.trackingCode)}</div></div></body></html>`;
  return { subject, text, html };
}

export async function dispatchOrderNotifications(orderId: number, db: SqliteDatabase = getDb()) {
  const order = getOrderById(orderId, db);
  if (!order) return { email: "not_configured" as NotificationState, sms: "not_configured" as NotificationState };
  const config = notificationConfiguration();
  const settings = getSettings(db);
  const adminRecipient = process.env.NOTIFICATION_EMAIL || settings.email;
  const receipt = buildCustomerReceipt(order, order.locale);

  const emailTask = async (): Promise<NotificationState> => {
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return "not_configured";
    if (config.dryRun) return "dry_run";
    const recipients: Array<{ to: string; payload: Omit<Parameters<typeof sendResendEmail>[0], "to"> }> = [
      { to: order.email, payload: receipt },
    ];
    if (adminRecipient) {
      const adminText = [
        `New project request: ${order.trackingCode}`,
        `Name: ${order.customerName}`,
        `Email: ${order.email}`,
        `Phone: ${order.phone}`,
        `Company: ${order.company || "—"}`,
        `Type: ${order.projectType}`,
        `Package: ${order.packageSlug || "—"}`,
        `Budget: ${budgetLabels[order.budget]?.en || order.budget}`,
        `Timeline: ${order.timeline || "—"}`,
        `Attachment: ${order.attachment ? `${order.attachment.originalName} (${order.attachment.size} bytes)` : "—"}`,
        "",
        order.description,
      ].join("\n");
      recipients.push({
        to: adminRecipient,
        payload: {
          subject: `[${order.trackingCode}] New project request — ${order.projectType}`,
          text: adminText,
          html: `<pre style="font-family:monospace;white-space:pre-wrap;line-height:1.7">${escapeHtml(adminText)}</pre>`,
        },
      });
    }
    const outcomes = await Promise.allSettled(recipients.map((item) => sendResendEmail({ to: item.to, ...item.payload })));
    const sent = outcomes.filter((item) => item.status === "fulfilled").length;
    for (const outcome of outcomes) {
      if (outcome.status === "rejected") console.error(`[email:${order.trackingCode}]`, outcome.reason);
    }
    return sent === outcomes.length ? "sent" : sent > 0 ? "partial" : "failed";
  };

  const smsTask = async (): Promise<NotificationState> => {
    if (!process.env.KAVENEGAR_API_KEY) return "not_configured";
    if (config.dryRun) return "dry_run";
    const messages: Array<{ receptor: string; message: string }> = [];
    if (process.env.NOTIFICATION_MOBILE) {
      messages.push({
        receptor: process.env.NOTIFICATION_MOBILE,
        message: `درخواست جدید ${order.trackingCode}\n${order.customerName}\nنوع: ${order.projectType}\nبودجه: ${budgetLabels[order.budget]?.fa || order.budget}`,
      });
    }
    if (/^(?:\+?98|0)?9\d{9}$/.test(order.phone.replace(/[\s()-]/g, ""))) {
      messages.push({
        receptor: order.phone.replace(/[\s()-]/g, ""),
        message:
          order.locale === "fa"
            ? `${order.customerName} عزیز، درخواست شما ثبت شد.\nکد پیگیری: ${order.trackingCode}\nSYED ABOLFAZL`
            : `Your request was received.\nTracking code: ${order.trackingCode}\nSYED ABOLFAZL`,
      });
    }
    if (!messages.length) return "not_configured";
    const outcomes = await Promise.allSettled(messages.map((item) => sendKavenegarSms(item.receptor, item.message)));
    const sent = outcomes.filter((item) => item.status === "fulfilled").length;
    for (const outcome of outcomes) {
      if (outcome.status === "rejected") console.error(`[sms:${order.trackingCode}]`, outcome.reason);
    }
    return sent === outcomes.length ? "sent" : sent > 0 ? "partial" : "failed";
  };

  const [email, sms] = await Promise.all([emailTask(), smsTask()]);
  updateOrderStatusAndNotifications(orderId, { emailStatus: email, smsStatus: sms }, db);
  return { email, sms };
}
