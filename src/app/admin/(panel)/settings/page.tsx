import { notFound } from "next/navigation";
import { CommunitySettingsManager } from "@/components/admin/community-settings-manager";
import { getCommunitySettings } from "@/lib/community/repository";
import { getCommunityRole } from "@/lib/community/permissions";
import { getCurrentAdmin } from "@/lib/security/auth";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await getCurrentAdmin();
  if (!admin || getCommunityRole(admin.id) !== "owner") notFound();
  const settings = getCommunitySettings();
  return <div className="admin-page-wrap"><div className="admin-page-heading"><div><span className="admin-kicker">پیکربندی پایگاه</span><h1>تنظیمات عمومی</h1><p>راه‌های تماس، شبکه‌های اجتماعی عمومی و فعال‌سازی صریح پیوند پخش زنده.</p></div></div><CommunitySettingsManager initialSettings={settings} /></div>;
}
