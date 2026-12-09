import Link from "next/link";
import { ArrowRight, FolderX } from "lucide-react";

export default function AdminNotFound() {
  return (
    <div className="admin-panel-card admin-empty" dir="rtl">
      <FolderX size={30} />
      <strong>این بخش مدیریتی وجود ندارد.</strong>
      <Link href="/admin" className="admin-btn admin-btn-primary admin-btn-sm"><ArrowRight size={15} />بازگشت به داشبورد</Link>
    </div>
  );
}
