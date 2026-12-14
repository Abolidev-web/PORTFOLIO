import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/community/inquiry-forms";
import { PageIntro } from "@/components/community/page-intro";
import { getCommunitySettings } from "@/lib/community/repository";

export const metadata = { title: "تماس با ما" };

export default function ContactPage() {
  const settings = getCommunitySettings();
  const hasContact = Boolean(settings.contactPhone || settings.contactEmail);
  return <><PageIntro eyebrow="ارتباط با حسینیه" title="با ما در تماس باشید" description="برای پرسش، پیشنهاد، همکاری فرهنگی یا ارسال سند تاریخی پیام بگذارید. اطلاعات شما فقط برای پاسخ به درخواست استفاده خواهد شد." breadcrumb="تماس با ما" /><section className="section contact-page-section"><div className="container contact-page-grid">
    <aside className="contact-information"><span className="section-eyebrow"><i />راه‌های ارتباطی</span><h2>پاسخ‌گوی پیام‌های شما هستیم</h2><p>فرم پیام مستقیماً در پایگاه ثبت می‌شود و مدیران آن را از پنل بررسی می‌کنند.</p><div className="contact-details-list"><div><span><MapPin size={18} /></span><div><small>نشانی مجموعه</small><strong>روستای سیوجان</strong></div></div>{settings.contactPhone && <a href={`tel:${settings.contactPhone}`}><span><Phone size={18} /></span><div><small>تلفن</small><strong dir="ltr">{settings.contactPhone}</strong></div></a>}{settings.contactEmail && <a href={`mailto:${settings.contactEmail}`}><span><Mail size={18} /></span><div><small>ایمیل</small><strong dir="ltr">{settings.contactEmail}</strong></div></a>}</div>{!hasContact && <div className="contact-not-set"><ShieldCheck size={17} /><span>شماره تلفن یا ایمیل عمومی هنوز از سوی مدیران ثبت نشده است؛ از فرم پیام استفاده کنید.</span></div>}<Link className="contact-cooperate-link" href="/culture">آشنایی با زمینه‌های همکاری <span>←</span></Link></aside>
    <div className="contact-form-panel"><div className="contact-form-heading"><h2>ارسال پیام</h2><p>موارد ستاره‌دار الزامی هستند.</p></div><ContactForm /></div>
  </div></section></>;
}
