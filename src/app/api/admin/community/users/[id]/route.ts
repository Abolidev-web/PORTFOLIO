import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/connection";
import { logAudit } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { adminRoleSchema } from "@/lib/community/validation";
import { getCommunityRole, requireCommunityPermission, updateCommunityRole } from "@/lib/community/permissions";
import { assertSameOrigin } from "@/lib/security/request";
import { readJsonLimited } from "@/lib/community/request";

export const runtime = "nodejs";

async function getTarget(rawId: string) {
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) throw new AppError(400, "شناسه معتبر نیست.", "INVALID_ID");
  const row = getDb().prepare("SELECT id FROM admins WHERE id=?").get(id) as { id: number } | undefined;
  if (!row) throw new AppError(404, "کاربر پیدا نشد.", "NOT_FOUND");
  return id;
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("users");
    const { id: rawId } = await params;
    const id = await getTarget(rawId);
    if (id === admin.id) throw new AppError(400, "برای جلوگیری از قفل‌شدن دسترسی، نقش خودتان را از اینجا تغییر ندهید.", "SELF_ROLE_CHANGE_BLOCKED");
    const { role } = adminRoleSchema.parse(await readJsonLimited(request, 4_000));
    if (getCommunityRole(id) === "owner" && role !== "owner") {
      const owners = (getDb().prepare("SELECT COUNT(*) AS c FROM community_admin_roles WHERE role='owner'").get() as { c: number }).c;
      if (owners <= 1) throw new AppError(409, "سامانه باید دست‌کم یک مالک فعال داشته باشد.", "LAST_OWNER");
    }
    updateCommunityRole(id, role, admin.id);
    logAudit(admin.id, "update_role", "community_admin", id, { role });
    return NextResponse.json({ ok: true });
  } catch (error) { return errorResponse(error); }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("users");
    const { id: rawId } = await params;
    const id = await getTarget(rawId);
    if (id === admin.id) throw new AppError(400, "نمی‌توانید حسابی را که اکنون با آن وارد شده‌اید حذف کنید.", "SELF_DELETE_BLOCKED");
    if (getCommunityRole(id) === "owner") {
      const owners = (getDb().prepare("SELECT COUNT(*) AS c FROM community_admin_roles WHERE role='owner'").get() as { c: number }).c;
      if (owners <= 1) throw new AppError(409, "آخرین مالک را نمی‌توان حذف کرد.", "LAST_OWNER");
    }
    getDb().prepare("DELETE FROM admins WHERE id=?").run(id);
    logAudit(admin.id, "delete", "community_admin", id);
    return NextResponse.json({ ok: true });
  } catch (error) { return errorResponse(error); }
}
