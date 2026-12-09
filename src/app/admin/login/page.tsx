import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { adminCount, getCurrentAdmin } from "@/lib/security/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ورود مدیر" };

export default async function AdminLoginPage() {
  const admin = await getCurrentAdmin();
  if (admin) redirect("/admin");
  return <LoginForm hasAdmin={adminCount() > 0} />;
}
