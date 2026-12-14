import { notFound } from "next/navigation";
import { UserManager } from "@/components/admin/user-manager";
import { getDb } from "@/lib/db/connection";
import { getCommunityRole } from "@/lib/community/permissions";
import { getCurrentAdmin } from "@/lib/security/auth";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await getCurrentAdmin();
  if (!admin || getCommunityRole(admin.id) !== "owner") notFound();
  const users = getDb().prepare(`SELECT a.id,a.email,a.name,COALESCE(r.role,'viewer') AS role,a.created_at AS createdAt
    FROM admins a LEFT JOIN community_admin_roles r ON r.admin_id=a.id ORDER BY a.id`).all() as Array<{ id: number; email: string; name: string; role: string; createdAt: string }>;
  return <div className="admin-page-wrap"><div className="admin-page-heading"><div><span className="admin-kicker">امنیت · دسترسی</span><h1>مدیران و سطح دسترسی</h1><p>هر حساب فقط به بخش‌هایی که نقش آن اجازه می‌دهد دسترسی دارد؛ آخرین مالک سامانه قابل حذف یا تنزل نیست.</p></div></div><UserManager initialUsers={users} currentUserId={admin.id} /></div>;
}
