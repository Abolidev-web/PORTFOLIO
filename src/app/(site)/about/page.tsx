import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BookOpenCheck, CalendarHeart, UsersRound } from "lucide-react";
import { PageIntro } from "@/components/community/page-intro";

export const metadata = { title: "درباره حسینیه" };

export default function AboutPage() {
  return <>
    <PageIntro eyebrow="درباره مجموعه" title="حسینیه حضرت موسی بن جعفر (ع)" description="آشنایی با هیئت و مؤسسه حضرت موسی بن جعفر (ع) در روستای سیوجان؛ پایگاهی برای اطلاع‌رسانی و نگهداری محتوای تأییدشده مجموعه." breadcrumb="درباره ما" />
    <section className="section about-body-section"><div className="container about-body-grid">
      <div className="about-seal-card"><Image src="/images/hosseiniyeh-seal.jpg" alt="نشان حسینیه حضرت موسی بن جعفر (ع) روستای سیوجان" width={640} height={640} /><span>نشان ارسالی مجموعه · تأسیس ۱۳۲۰</span></div>
      <div className="about-body-copy"><span className="section-eyebrow"><i />هویت مجموعه</span><h2>پایگاهی برای ارتباط، روایت و همراهی</h2><p>این وب‌سایت برای معرفی رسمی حسینیه حضرت موسی بن جعفر (ع)، انتشار اطلاعیه‌ها و برنامه‌های تأییدشده، و فراهم‌کردن دسترسی به آرشیو فرهنگی طراحی شده است.</p><p>نشان ارسالی، نام مجموعه، وابستگی به روستای سیوجان و سال ۱۳۲۰ را در بر دارد. برای حفظ امانت، جزئیات تاریخی دیگری تا زمان گردآوری و تأیید اسناد در این صفحه به‌عنوان واقعیت درج نمی‌شود.</p><div className="about-action-row"><Link className="button button-dark" href="/history">مشاهده تاریخچه <ArrowLeft size={16} /></Link><Link className="text-link" href="/contact">ارتباط با مدیران <ArrowLeft size={15} /></Link></div></div>
    </div></section>
    <section className="section soft-section"><div className="container"><div className="section-heading section-heading-center"><div className="section-heading-copy"><span className="section-eyebrow"><i />پایگاه دیجیتال</span><h2>راه‌های آشنایی و مشارکت</h2><p>هر بخش بر اساس اطلاعات واقعی و محتوای ثبت‌شده به‌روزرسانی می‌شود.</p></div></div><div className="about-values-grid">
      <Link href="/events" className="about-value-card"><span><CalendarHeart size={22} /></span><h3>مراسم و مناسبت‌ها</h3><p>برنامه‌های منتشرشده را در فهرست مراسم و تقویم شمسی و قمری ببینید.</p><ArrowLeft size={16} /></Link>
      <Link href="/archive" className="about-value-card"><span><BookOpenCheck size={22} /></span><h3>آرشیو فرهنگی</h3><p>رسانه‌های تصویری، صوتی و متنی که مدیران تأیید کرده‌اند.</p><ArrowLeft size={16} /></Link>
      <Link href="/contact" className="about-value-card"><span><UsersRound size={22} /></span><h3>همکاری و ارتباط</h3><p>برای پرسش، پیشنهاد یا هماهنگی همکاری، پیام خود را ثبت کنید.</p><ArrowLeft size={16} /></Link>
    </div></div></section>
  </>;
}
