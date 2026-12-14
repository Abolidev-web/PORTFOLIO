import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ScrollText, ShieldCheck } from "lucide-react";
import { PageIntro } from "@/components/community/page-intro";

export const metadata = { title: "تاریخچه حسینیه" };

export default function HistoryPage() {
  return <>
    <PageIntro eyebrow="روایت تاریخی" title="از ۱۳۲۰ تا امروز" description="نقطه آغاز این روایت، سالی است که بر نشان ارسالی حسینیه ثبت شده؛ جزئیات دیگر پس از بررسی اسناد و خاطرات معتبر به این صفحه افزوده می‌شود." breadcrumb="تاریخچه" />
    <section className="section history-section"><div className="container history-layout">
      <aside className="history-seal"><Image src="/images/hosseiniyeh-seal.jpg" alt="نشان تاریخی حسینیه؛ عبارت تأسیس ۱۳۲۰ روی نشان" width={640} height={640} /><span><ShieldCheck size={15} />منبع سال تأسیس: نشان ارسالی</span></aside>
      <div className="timeline">
        <div className="timeline-item"><span className="timeline-dot" /><div className="timeline-year">۱۳۲۰</div><article><span className="timeline-source"><ScrollText size={15} />ثبت‌شده روی نشان مجموعه</span><h2>سال تأسیس</h2><p>سال ۱۳۲۰ مطابق نوشته‌ی نشان ارسالی حسینیه در این صفحه ثبت شده است. تبدیل این سال خورشیدی به میلادی یا تعیین رویدادهای دقیق‌تر، بدون سند معتبر انجام نمی‌شود.</p></article></div>
        <div className="timeline-item timeline-empty"><span className="timeline-dot" /><div className="timeline-year">امروز</div><article><span className="timeline-source">در انتظار اسناد و روایت‌های تأییدشده</span><h2>ادامه‌ی روایت</h2><p>تصاویر قدیمی، اسناد و خاطرات شفاهی پس از بررسی و ثبت منبع توسط مدیران به آرشیو افزوده خواهند شد. این صفحه از ساختن تاریخ یا نسبت‌دادن رویدادهای تأییدنشده خودداری می‌کند.</p><Link href="/contact">ارسال سند یا خاطره <ArrowLeft size={14} /></Link></article></div>
      </div>
    </div></section>
  </>;
}
