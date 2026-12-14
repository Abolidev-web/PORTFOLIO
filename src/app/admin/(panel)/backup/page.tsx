import fs from "node:fs";
import path from "node:path";
import { Archive, Database, Download, ShieldCheck } from "lucide-react";
import { getCommunityRole } from "@/lib/community/permissions";
import { getCurrentAdmin } from "@/lib/security/auth";
import { resolveDatabasePath, resolveUploadDir } from "@/lib/db/connection";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function BackupPage() {
  const admin = await getCurrentAdmin();
  if (!admin || getCommunityRole(admin.id) !== "owner") notFound();
  const database = resolveDatabasePath();
  const backupDir = database === ":memory:" ? "" : path.join(path.dirname(database), "backups");
  const snapshots = backupDir && fs.existsSync(backupDir) ? fs.readdirSync(backupDir).filter((name) => /^community-\d{4}-\d{2}-\d{2}\.sqlite$/.test(name)).sort().reverse() : [];
  const latest = snapshots[0] || "";
  const uploadDir = resolveUploadDir();
  const latestMediaSnapshot = backupDir && latest ? path.join(backupDir, `uploads-${latest.slice("community-".length, -".sqlite".length)}`) : "";
  const mediaExists = Boolean(latestMediaSnapshot && fs.existsSync(latestMediaSnapshot));
  return <div className="admin-page-wrap"><div className="admin-page-heading"><div><span className="admin-kicker">حفاظت از داده‌ها</span><h1>پشتیبان‌گیری</h1><p>نسخه‌ی پایگاه داده و فایل‌های عمومی در فضای ذخیره‌سازی خصوصی سرور نگهداری می‌شوند.</p></div></div>
    <div className="admin-backup-grid"><section className="admin-settings-card"><div className="admin-settings-heading"><span><Database size={18} /></span><div><h2>نسخه SQLite</h2><p>پشتیبان سازگار از داده‌ها، نشست‌ها و تنظیمات.</p></div></div><div className="admin-backup-detail"><strong>{latest ? `آخرین snapshot روزانه: ${latest.replace("community-", "").replace(".sqlite", "")}` : "هنوز نسخه پشتیبانی ایجاد نشده است"}</strong><span>یک snapshot روزانه در اولین درخواست سرور پس از تغییر روز ایجاد می‌شود و تا ۱۴ روز نگهداری خواهد شد.</span>{/* API response streams an authenticated SQLite attachment, so a native anchor is intentional. */}
    <a className="admin-primary-button" href="/api/admin/community/backup" download><Download size={16} />دانلود نسخه SQLite</a></div></section>
      <section className="admin-settings-card"><div className="admin-settings-heading"><span><Archive size={18} /></span><div><h2>رسانه‌ها</h2><p>فایل‌ها جدا از پایگاه داده نسخه‌برداری می‌شوند.</p></div></div><div className="admin-backup-detail"><strong>{mediaExists ? "نسخه رسانه‌های روزانه موجود است" : "نسخه رسانه‌ای برای آخرین روز پیدا نشد"}</strong><span>مسیر رسانه‌ی جاری روی سرور: <code dir="ltr">{uploadDir}</code></span><span>در استقرار production، از volume پایدار استفاده کنید و پوشه‌ی data/backups را روی دیسک رمزگذاری‌شده یا فضای پشتیبان جداگانه خارج از وب‌ریشه نگه دارید.</span></div></section>
    </div><div className="admin-backup-warning"><ShieldCheck size={18} /><p>فایل پشتیبان شامل اطلاعات خصوصی فرم‌ها و محتوای مدیریتی است. دسترسی به آن فقط برای مالک سامانه مجاز است. برای بازیابی، ابتدا سرویس را متوقف و snapshot را روی فایل دیتابیس/پوشه رسانه جایگزین کنید؛ پیش از بازیابی از نسخه فعلی یک کپی جداگانه بگیرید.</p></div>
  </div>;
}
