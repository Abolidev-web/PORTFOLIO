import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Camera, Mail, MapPin, Phone, Send } from "lucide-react";
import { getCommunitySettings } from "@/lib/community/repository";

const footerLinks = [
  { label: "درباره ما", href: "/about" }, { label: "تاریخچه", href: "/history" },
  { label: "اخبار و اطلاعیه‌ها", href: "/announcements" }, { label: "مراسم و تقویم", href: "/calendar" },
  { label: "پخش زنده", href: "/live" },
  { label: "گالری و آرشیو", href: "/archive" }, { label: "فعالیت‌های فرهنگی", href: "/culture" },
  { label: "تماس با ما", href: "/contact" }, { label: "حریم خصوصی", href: "/privacy" },
];

export function SiteFooter() {
  const settings = getCommunitySettings();
  return (
    <footer className="site-footer">
      <div className="footer-pattern" aria-hidden="true" />
      <div className="container footer-main">
        <div className="footer-brand-block">
          <Link href="/" className="footer-brand">
            <Image src="/images/hosseiniyeh-seal.jpg" alt="نشان حسینیه حضرت موسی بن جعفر (ع)" width={68} height={68} />
            <span><strong>حسینیه حضرت موسی بن جعفر <i>(ع)</i></strong><small>روستای سیوجان · تأسیس ۱۳۲۰</small></span>
          </Link>
          <p>پایگاه رسمی اطلاع‌رسانی هیئت و مؤسسه حضرت موسی بن جعفر (ع) روستای سیوجان.</p>
          <div className="footer-socials">
            {settings.instagramUrl && <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="اینستاگرام"><Camera size={17} /></a>}
            {settings.telegramUrl && <a href={settings.telegramUrl} target="_blank" rel="noopener noreferrer" aria-label="تلگرام"><Send size={17} /></a>}
            {settings.contactEmail && <a href={`mailto:${settings.contactEmail}`} aria-label="ایمیل"><Mail size={17} /></a>}
          </div>
        </div>
        <div className="footer-links-block">
          <h3>دسترسی سریع</h3>
          <div className="footer-links-grid">{footerLinks.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</div>
        </div>
        <div className="footer-contact-block">
          <h3>راه‌های ارتباطی</h3>
          <p><MapPin size={16} /><span>روستای سیوجان</span></p>
          {settings.contactPhone && <a href={`tel:${settings.contactPhone}`}><Phone size={16} /><span dir="ltr">{settings.contactPhone}</span></a>}
          {settings.contactEmail && <a href={`mailto:${settings.contactEmail}`}><Mail size={16} /><span dir="ltr">{settings.contactEmail}</span></a>}
          <Link className="footer-contact-link" href="/contact">ارسال پیام <ArrowUpLeft size={15} /></Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(new Date().getFullYear())} · حسینیه حضرت موسی بن جعفر (ع)</span>
        <span className="footer-bottom-note">اطلاعات برنامه‌ها و گزارش نذورات پس از تأیید مدیران منتشر می‌شود.</span>
        <Link href="/admin/login">ورود مدیران</Link>
      </div>
    </footer>
  );
}
