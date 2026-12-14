import { getDb } from "@/lib/db/connection";
import { AppError } from "@/lib/errors";
import { requireAdmin } from "@/lib/security/auth";

export type CommunityRole = "owner" | "editor" | "finance" | "media" | "viewer";
export type CommunityPermission = "dashboard" | "content" | "media" | "finance" | "inbox" | "users" | "settings" | "backup";

const grants: Record<CommunityRole, Set<CommunityPermission>> = {
  owner: new Set(["dashboard", "content", "media", "finance", "inbox", "users", "settings", "backup"]),
  editor: new Set(["dashboard", "content", "inbox"]),
  finance: new Set(["dashboard", "finance"]),
  media: new Set(["dashboard", "media"]),
  viewer: new Set(["dashboard"]),
};

export function getCommunityRole(adminId: number): CommunityRole {
  const row = getDb().prepare("SELECT role FROM community_admin_roles WHERE admin_id = ?").get(adminId) as { role?: string } | undefined;
  return row?.role && row.role in grants ? (row.role as CommunityRole) : "viewer";
}

export async function requireCommunityPermission(permission: CommunityPermission) {
  const admin = await requireAdmin();
  const role = getCommunityRole(admin.id);
  if (!grants[role].has(permission)) {
    throw new AppError(403, "برای این بخش دسترسی مدیریتی ندارید.", "FORBIDDEN");
  }
  return { ...admin, role };
}

export function updateCommunityRole(adminId: number, role: CommunityRole, assignedBy: number) {
  const db = getDb();
  db.prepare(`
    INSERT INTO community_admin_roles (admin_id, role, assigned_by, updated_at)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(admin_id) DO UPDATE SET role = excluded.role, assigned_by = excluded.assigned_by, updated_at = datetime('now')
  `).run(adminId, role, assignedBy);
}

export function canManageCollection(role: CommunityRole, collection: string, action: "read" | "write") {
  const permission: CommunityPermission = collection === "donations" || collection === "pledges"
    ? "finance"
    : collection === "media"
      ? "media"
      : collection === "messages"
        ? "inbox"
        : "content";
  return grants[role].has(permission) && (action === "read" || action === "write");
}
