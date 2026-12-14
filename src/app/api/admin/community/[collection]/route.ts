import { NextResponse } from "next/server";
import { logAudit } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { canManageCollection, requireCommunityPermission } from "@/lib/community/permissions";
import { createCommunityRecord, listAdminCollection, type CommunityCollection } from "@/lib/community/repository";
import { collectionSchemas } from "@/lib/community/validation";
import { readJsonLimited } from "@/lib/community/request";
import { assertSameOrigin } from "@/lib/security/request";

export const runtime = "nodejs";

const collections = new Set<CommunityCollection>(["announcements", "events", "media", "staff", "messages", "pledges", "donations"]);
function isCollection(value: string): value is CommunityCollection { return collections.has(value as CommunityCollection); }
function permissionFor(collection: CommunityCollection) {
  if (collection === "donations" || collection === "pledges") return "finance" as const;
  if (collection === "media") return "media" as const;
  if (collection === "messages") return "inbox" as const;
  return "content" as const;
}

export async function GET(_request: Request, { params }: { params: Promise<{ collection: string }> }) {
  try {
    const { collection: raw } = await params;
    if (!isCollection(raw)) throw new AppError(404, "بخش پیدا نشد.", "NOT_FOUND");
    await requireCommunityPermission(permissionFor(raw));
    return NextResponse.json({ ok: true, items: listAdminCollection(raw) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ collection: string }> }) {
  try {
    assertSameOrigin(request);
    const { collection: raw } = await params;
    if (!isCollection(raw) || raw === "messages" || raw === "pledges") throw new AppError(404, "این عملیات برای این بخش تعریف نشده است.", "NOT_FOUND");
    const permission = permissionFor(raw);
    const admin = await requireCommunityPermission(permission);
    if (!canManageCollection(admin.role, raw, "write")) throw new AppError(403, "دسترسی نوشتن ندارید.", "FORBIDDEN");
    const schema = collectionSchemas[raw as keyof typeof collectionSchemas];
    if (!schema) throw new AppError(404, "این بخش قابل افزودن نیست.", "NOT_FOUND");
    const parsed = schema.parse(await readJsonLimited(request, 24_000));
    const id = createCommunityRecord(raw, parsed as Record<string, unknown>, admin.id);
    logAudit(admin.id, "create", `community_${raw}`, id);
    return NextResponse.json({ ok: true, id, items: listAdminCollection(raw) }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
