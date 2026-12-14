import Link from "next/link";
import { ArrowLeft, BookOpen, HandHeart, Landmark, Mic2, ShieldCheck } from "lucide-react";
import { PageIntro } from "@/components/community/page-intro";
import { listAnnouncements, listEvents } from "@/lib/community/repository";

export const metadata = { title: "فعالیت‌های فرهنگی" };

const strands = [
  { id: "education", icon: BookOpen, title: "آموزش و معارف", description: "برای معرفی جلسات، محتوای آموزشی و برنامه‌های مرتبط با مناسبت‌ها." },
  { id: "ceremony", icon: Mic2, title: "آیین‌ها و مناسبت‌ها", description: "برای بازتاب مراسم و برنامه‌هایی که در تقویم رسمی حسینیه ثبت می‌شوند." },
  { id: "community", icon: HandHeart, title: "همدلی و خدمت", description: "برای انتشار گزارش‌های اجتماعی و مشارکت‌های مردمی با رعایت حریم افراد." },
];

export default function CulturePage() {
  const publishedEvents = listEvents(true, 100).length;
  const publishedAnnouncements = listAnnouncements(true, 100).length;
  return <><PageIntro eyebrow="معرفی برنامه‌ها" title="فعالیت‌های فرهنگی" description="این صفحه بستر معرفی برنامه‌های فرهنگی، آموزشی و اجتماعی مجموعه است. گزارش هر فعالیت پس از ثبت اطلاعات و تأیید مدیران منتشر می‌شود." breadcrumb="فعالیت‌های فرهنگی" /><section className="section culture-page-section"><div className="container">
    <div className="culture-trust-note"><ShieldCheck size={18} /><p>در حال حاضر این صفحه فقط حوزه‌های معرفی را توضیح می‌دهد؛ از تعداد یا برگزاری برنامه‌ای که در سامانه ثبت نشده باشد ادعایی نمی‌کند.</p></div>
    <div className="culture-page-grid">{strands.map(({ id, icon: Icon, title, description }, index) => <article id={id} key={id} className="culture-page-card"><span className="culture-page-count">{new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2, useGrouping: false }).format(index + 1)}</span><span className="culture-page-icon"><Icon size={22} /></span><h2>{title}</h2><p>{description}</p><Link href={id === "ceremony" ? "/events" : id === "education" ? "/archive" : "/contact"}>{id === "ceremony" ? "دیدن برنامه‌ها" : id === "education" ? "رفتن به آرشیو" : "ثبت پیشنهاد همکاری"}<ArrowLeft size={15} /></Link></article>)}</div>
    <div className="culture-report-card"><div><span><Landmark size={21} /></span><h2>گزارش‌های منتشرشده</h2><p>محتوای عمومی فعلی در این پایگاه</p></div><div className="culture-report-numbers"><span><strong>{new Intl.NumberFormat("fa-IR").format(publishedEvents)}</strong><small>مراسم ثبت‌شده</small></span><span><strong>{new Intl.NumberFormat("fa-IR").format(publishedAnnouncements)}</strong><small>خبر و اطلاعیه</small></span></div><Link href="/announcements">مشاهده تازه‌ها <ArrowLeft size={15} /></Link></div>
  </div></section></>;
}
