import { NextResponse } from "next/server";
import { getOrderById, logAudit } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { dispatchOrderNotifications } from "@/lib/notifications/service";
import { requireCommunityPermission } from "@/lib/community/permissions";
import { assertSameOrigin } from "@/lib/security/request";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("settings");
    const id = Number((await params).id);
    if (!Number.isInteger(id) || id <= 0) throw new AppError(400, "Invalid order id.", "INVALID_ID");
    if (!getOrderById(id)) throw new AppError(404, "Order not found.", "NOT_FOUND");
    const statuses = await dispatchOrderNotifications(id);
    logAudit(admin.id, "notify_retry", "orders", id, statuses);
    return NextResponse.json({ ok: true, statuses, order: getOrderById(id) });
  } catch (error) {
    return errorResponse(error);
  }
}
