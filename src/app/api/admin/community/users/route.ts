import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/connection";
import { createAdminAccount } from "@/lib/security/auth";
import { logAudit } from "@/lib/db/repositories";
import { errorResponse } from "@/lib/errors";
import { newAdminSchema } from "@/lib/community/validation";
import { requireCommunityPermission, updateCommunityRole } from "@/lib/community/permissions";
import { assertSameOrigin } from "@/lib/security/request";
import { readJsonLimited } from "@/lib/community/request";

export const runtime = "nodejs";

export async function GET() {
  try {
    await requireCommunityPermission("users");
    const items = getDb().prepare(`SELECT a.id,a.email,a.name,COALESCE(r.role,'viewer') AS role,a.created_at AS createdAt
      FROM admins a LEFT JOIN community_admin_roles r ON r.admin_id=a.id ORDER BY a.id`).all();
    return NextResponse.json({ ok: true, items });
  } catch (error) { return errorResponse(error); }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await requireCommunityPermission("users");
    const body = newAdminSchema.parse(await readJsonLimited(request, 6_000));
    const created = await createAdminAccount(body.email, body.name, body.password);
    updateCommunityRole(created.id, body.role, admin.id);
    logAudit(admin.id, "create", "community_admin", created.id, { role: body.role });
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (error) { return errorResponse(error); }
}
