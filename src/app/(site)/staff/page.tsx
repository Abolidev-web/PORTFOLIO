import Image from "next/image";
import { UserRound, UsersRound } from "lucide-react";
import { PageIntro } from "@/components/community/page-intro";
import { listStaff } from "@/lib/community/repository";

export const metadata = { title: "خادمان حسینیه" };

export default function StaffPage() {
  const staff = listStaff(true);
  return <><PageIntro eyebrow="خدمت‌گزاران مجموعه" title="معرفی خادمان" description="معرفی افراد تنها با ثبت و تأیید مدیران و رعایت رضایت اشخاص منتشر می‌شود. اطلاعات تماس خصوصی در این صفحه نمایش داده نمی‌شود." breadcrumb="خادمان" /><section className="section staff-section"><div className="container">
    {staff.length ? <div className="staff-grid">{staff.map((item) => <article className="staff-card" key={item.id}>{item.photoUrl ? <Image src={item.photoUrl} alt={`تصویر ${item.name}`} width={400} height={400} unoptimized={/^https:\/\//.test(item.photoUrl)} /> : <span className="staff-placeholder"><UserRound size={27} /></span>}<div><h2>{item.name}</h2><span className="staff-role">{item.roleTitle}</span>{item.bio && <p>{item.bio}</p>}</div></article>)}</div> : <div className="page-empty-state"><span><UsersRound size={23} /></span><h2>معرفی عمومی خادمی ثبت نشده است</h2><p>نام و شرح خدمت افراد پس از دریافت اجازه و تأیید اطلاعات در این بخش منتشر خواهد شد.</p></div>}
  </div></section></>;
}
