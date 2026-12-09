import { after, NextResponse } from "next/server";
import { hashIp, createOrder, listPackages, listServices } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { notificationConfiguration, dispatchOrderNotifications } from "@/lib/notifications/service";
import { clientIp, consumeRateLimit } from "@/lib/security/rate-limit";
import { assertSameOrigin } from "@/lib/security/request";
import { ORDER_UPLOAD_MAX_BYTES, removeUpload, storeUploadedFile } from "@/lib/security/uploads";
import { orderInputSchema } from "@/lib/validation";

export const runtime = "nodejs";

function textValue(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

export async function POST(request: Request) {
  let uploadedId: string | null = null;
  try {
    assertSameOrigin(request);
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > ORDER_UPLOAD_MAX_BYTES + 64 * 1024) {
      throw new AppError(413, "Request is too large.", "PAYLOAD_TOO_LARGE");
    }

    const ip = hashIp(clientIp(request));
    const rate = consumeRateLimit(`order:${ip}`, 5, 60 * 60);
    if (!rate.allowed) {
      throw new AppError(
        429,
        "Too many requests from this connection. Please try again later.",
        "RATE_LIMITED",
        undefined,
        rate.retryAfterSeconds,
      );
    }

    const form = await request.formData();
    const honeypot = textValue(form, "website");
    if (honeypot) {
      // Do not disclose bot detection or write spam to the database.
      return NextResponse.json({ ok: true, code: "ACCEPTED" }, { status: 202 });
    }

    const input = orderInputSchema.parse({
      customerName: textValue(form, "customerName"),
      email: textValue(form, "email"),
      phone: textValue(form, "phone"),
      company: textValue(form, "company"),
      projectType: textValue(form, "projectType"),
      packageSlug: textValue(form, "packageSlug"),
      budget: textValue(form, "budget"),
      timeline: textValue(form, "timeline") || "flexible",
      description: textValue(form, "description"),
      locale: textValue(form, "locale") || "fa",
      consent: textValue(form, "consent") === "true",
      website: "",
      startedAt: textValue(form, "startedAt") || undefined,
    });

    const services = listServices(true);
    if (input.projectType !== "other" && !services.some((service) => service.slug === input.projectType)) {
      throw new AppError(422, "Selected service is not available.", "INVALID_SERVICE", {
        fields: { projectType: "Service is unavailable." },
      });
    }
    if (input.packageSlug && !listPackages(true).some((item) => item.slug === input.packageSlug)) {
      throw new AppError(422, "Selected package is not available.", "INVALID_PACKAGE");
    }

    const candidate = form.get("attachment");
    if (candidate instanceof File && candidate.size > 0) {
      const saved = await storeUploadedFile(candidate, "order");
      uploadedId = saved.id;
    }

    let order;
    try {
      order = createOrder({
        customerName: input.customerName,
        email: input.email,
        phone: input.phone,
        company: input.company,
        projectType: input.projectType,
        packageSlug: input.packageSlug,
        budget: input.budget,
        timeline: input.timeline,
        description: input.description,
        attachmentId: uploadedId,
        locale: input.locale,
        ipHash: ip,
      });
      uploadedId = null; // ownership transferred to the persisted order
    } finally {
      if (uploadedId) removeUpload(uploadedId);
    }

    const config = notificationConfiguration();
    after(async () => {
      await dispatchOrderNotifications(order.id);
    });

    return NextResponse.json(
      {
        ok: true,
        trackingCode: order.trackingCode,
        createdAt: order.createdAt,
        notifications: {
          email: config.email ? (config.dryRun ? "dry_run" : "queued") : "not_configured",
          sms: config.sms ? (config.dryRun ? "dry_run" : "queued") : "not_configured",
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (uploadedId) removeUpload(uploadedId);
    return errorResponse(error);
  }
}
