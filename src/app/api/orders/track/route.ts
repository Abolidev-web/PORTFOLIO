import { NextResponse } from "next/server";
import { findOrderForTracking, hashIp } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { clientIp, consumeRateLimit } from "@/lib/security/rate-limit";
import { assertSameOrigin } from "@/lib/security/request";
import { trackingSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const ip = hashIp(clientIp(request));
    const rate = consumeRateLimit(`track:${ip}`, 15, 10 * 60);
    if (!rate.allowed) {
      throw new AppError(429, "Too many tracking attempts. Try again shortly.", "RATE_LIMITED", undefined, rate.retryAfterSeconds);
    }

    const body = trackingSchema.parse(await request.json());
    const order = findOrderForTracking(body.code, body.contact);
    if (!order) {
      throw new AppError(404, "No matching request was found. Check the code and contact detail.", "TRACKING_NOT_FOUND");
    }

    return NextResponse.json({
      ok: true,
      order: {
        trackingCode: order.trackingCode,
        customerName: order.customerName,
        projectType: order.projectType,
        packageSlug: order.packageSlug,
        budget: order.budget,
        timeline: order.timeline,
        description: order.description,
        attachmentName: order.attachment?.originalName || null,
        locale: order.locale,
        status: order.status,
        publicNote: order.publicNote,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        events: order.events || [],
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
