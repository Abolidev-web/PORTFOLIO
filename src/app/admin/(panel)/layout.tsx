import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getOrderStats } from "@/lib/db/repositories";
import { getCurrentAdmin } from "@/lib/security/auth";

export const dynamic = "force-dynamic";

export default async function AuthenticatedAdminLayout({ children }: { children: ReactNode }) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const stats = getOrderStats();
  return <AdminShell admin={admin} newOrders={stats.byStatus.new}>{children}</AdminShell>;
}
