import { NextResponse } from "next/server";
import { deleteOrder, getOrderById, logAudit, updateOrder } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { requireCommunityPermission } from "@/lib/community/permissions";
import { assertSameOrigin } from "@/lib/security/request";
import { removeUpload } from "@/lib/security/uploads";
import { orderPatchSchema } from "@/lib/validation";

export const runtime = "nodejs";

function parseId(raw: string) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new AppError(400, "Invalid order id.", "INVALID_ID");
  return id;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireCommunityPermission("settings");
    const order = getOrderById(parseId((await params).id));
    if (!order) throw new AppError(404, "Order not found.", "NOT_FOUND");
    return NextResponse.json({ ok: true, order });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("settings");
    const id = parseId((await params).id);
    const patch = orderPatchSchema.parse(await request.json());
    const order = updateOrder(id, patch, admin.email);
    if (!order) throw new AppError(404, "Order not found.", "NOT_FOUND");
    logAudit(admin.id, "update", "orders", id, { fields: Object.keys(patch), status: order.status });
    return NextResponse.json({ ok: true, order });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("settings");
    const id = parseId((await params).id);
    const deleted = deleteOrder(id);
    if (!deleted) throw new AppError(404, "Order not found.", "NOT_FOUND");
    if (deleted.attachment) removeUpload(deleted.attachment.id);
    logAudit(admin.id, "delete", "orders", id, { trackingCode: deleted.trackingCode });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
