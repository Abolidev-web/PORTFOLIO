import { NextResponse } from "next/server";
import { logAudit } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { canManageCollection, requireCommunityPermission } from "@/lib/community/permissions";
import { deleteCommunityRecord, listAdminCollection, type CommunityCollection, updateCommunityRecord } from "@/lib/community/repository";
import { collectionSchemas, donationUpdateSchema, messageStatusSchema, pledgeStatusSchema } from "@/lib/community/validation";
import { assertSameOrigin } from "@/lib/security/request";
import { readJsonLimited } from "@/lib/community/request";

export const runtime = "nodejs";

const collections = new Set<CommunityCollection>(["announcements", "events", "media", "staff", "messages", "pledges", "donations"]);
function isCollection(value: string): value is CommunityCollection { return collections.has(value as CommunityCollection); }
function permissionFor(collection: CommunityCollection) {
  if (collection === "donations" || collection === "pledges") return "finance" as const;
  if (collection === "media") return "media" as const;
  if (collection === "messages") return "inbox" as const;
  return "content" as const;
}

export async function PATCH(request: Request, { params }: { params: Promise<{ collection: string; id: string }> }) {
  try {
    assertSameOrigin(request);
    const { collection: raw, id: rawId } = await params;
    if (!isCollection(raw)) throw new AppError(404, "بخش پیدا نشد.", "NOT_FOUND");
    const id = Number(rawId);
    if (!Number.isSafeInteger(id) || id < 1) throw new AppError(400, "شناسه معتبر نیست.", "INVALID_ID");
    const admin = await requireCommunityPermission(permissionFor(raw));
    if (!canManageCollection(admin.role, raw, "write")) throw new AppError(403, "دسترسی ویرایش ندارید.", "FORBIDDEN");
    const body = await readJsonLimited(request, 24_000);
    let data: Record<string, unknown>;
    if (raw === "messages") data = messageStatusSchema.parse(body);
    else if (raw === "pledges") data = pledgeStatusSchema.parse(body);
    else if (raw === "donations") data = donationUpdateSchema.parse(body);
    else data = collectionSchemas[raw].partial().parse(body) as unknown as Record<string, unknown>;
    const updated = updateCommunityRecord(raw, id, data);
    if (!updated) throw new AppError(404, "رکورد پیدا نشد یا تغییری نداشت.", "NOT_FOUND");
    logAudit(admin.id, "update", `community_${raw}`, id, { fields: Object.keys(data) });
    return NextResponse.json({ ok: true, items: listAdminCollection(raw) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ collection: string; id: string }> }) {
  try {
    assertSameOrigin(request);
    const { collection: raw, id: rawId } = await params;
    if (!isCollection(raw) || !["announcements", "events", "media", "staff"].includes(raw)) throw new AppError(403, "حذف این نوع رکورد مجاز نیست؛ وضعیت انتشار را تغییر دهید.", "FORBIDDEN");
    const id = Number(rawId);
    if (!Number.isSafeInteger(id) || id < 1) throw new AppError(400, "شناسه معتبر نیست.", "INVALID_ID");
    const admin = await requireCommunityPermission(permissionFor(raw));
    if (!canManageCollection(admin.role, raw, "write")) throw new AppError(403, "دسترسی حذف ندارید.", "FORBIDDEN");
    if (!deleteCommunityRecord(raw, id)) throw new AppError(404, "رکورد پیدا نشد.", "NOT_FOUND");
    logAudit(admin.id, "delete", `community_${raw}`, id);
    return NextResponse.json({ ok: true, items: listAdminCollection(raw) });
  } catch (error) {
    return errorResponse(error);
  }
}
