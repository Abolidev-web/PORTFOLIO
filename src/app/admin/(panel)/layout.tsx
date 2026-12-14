import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getCommunityDashboard } from "@/lib/community/repository";
import { getCommunityRole } from "@/lib/community/permissions";
import { getCurrentAdmin } from "@/lib/security/auth";

export const dynamic = "force-dynamic";

export default async function AuthenticatedAdminLayout({ children }: { children: ReactNode }) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const role = getCommunityRole(admin.id);
  const unreadMessages = role === "owner" || role === "editor" ? getCommunityDashboard().unreadMessages : 0;
  return <AdminShell admin={admin} role={role} newMessages={unreadMessages}>{children}</AdminShell>;
}
