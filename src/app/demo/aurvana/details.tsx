import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, Disc3, Feather, Mic, Plus, Zap } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { assetPath } from "@/lib/paths";
import { aurvanaDemo } from "@/lib/project-summary";
import { cx } from "@/lib/utils";
import styles from "./aurvana.module.css";

export function ProductDetails() {
  const { locale, t } = useApp();
  const fa = locale === "fa";
  const Arrow = fa ? ArrowUpLeft : ArrowUpRight;
  const features = [
    { icon: Disc3, title: fa ? "درایور ۴۰ میلی‌متری" : "Custom drivers", text: fa ? "بیس عمیق و صدای متعادل" : "Balanced sound with deep bass" },
    { icon: Feather, title: fa ? "راحتی طولانی‌مدت" : "Premium comfort", text: fa ? "بالشتک‌های نرم از جنس مموری فوم" : "Soft memory foam cushions" },
    { icon: Mic, title: fa ? "مکالمه شفاف" : "Crystal-clear calls", text: fa ? "چهار میکروفون برای تفکیک صدا" : "Four mics isolate your voice" },
    { icon: Zap, title: fa ? "شارژ سریع" : "Fast charging", text: fa ? "۵ ساعت پخش با ۱۰ دقیقه شارژ" : "5 hours from a 10-minute charge" },
  ];
  const specs = fa ? [
    ["نوع هدفون", "دورگوشی، پشت بسته"],
    ["درایور", "داینامیک ۴۰ میلی‌متری"],
    ["پاسخ فرکانسی", "۱۰ هرتز تا ۴۰ کیلوهرتز"],
    ["اتصال", "بلوتوث ۵٫۳ و USB-C"],
    ["شارژدهی", "۶۰ ساعت، با حذف نویز ۴۰ ساعت"],
    ["وزن", "۲۴۰ گرم"],
  ] : [
    ["Design", "Over-ear, closed-back"],
    ["Drivers", "40 mm dynamic"],
    ["Frequency response", "10 Hz – 40 kHz"],
    ["Connections", "Bluetooth 5.3 & USB-C"],
    ["Battery life", "60 hours / 40 hours with ANC"],
    ["Weight", "240 g"],
  ];
  const questions = fa ? [
    ["داخل جعبه چیست؟", "هدفون Aurvana One، کیف محافظ، کابل USB-C و راهنمای شروع سریع."],
    ["می‌توانم هم‌زمان به گوشی و لپ‌تاپ وصل شوم؟", "بله. با اتصال چندنقطه‌ای می‌توانید بدون قطع اتصال لپ‌تاپ، تماس گوشی را پاسخ دهید."],
    ["حذف نویز تطبیقی چطور کار می‌کند؟", "میکروفون‌ها صدای محیط را می‌سنجند و میزان حذف نویز را متناسب با شلوغی اطراف تنظیم می‌کنند."],
    ["آیا می‌توانم این هدفون را بخرم؟", "خیر. این فروشگاه یک نمونه‌کار تعاملی است. می‌توانید تمام مراحل خرید را با نشانی‌های نمونه امتحان کنید، اما مبلغی پرداخت نمی‌کنید و کالایی ارسال نمی‌شود."],
  ] : [
    ["What’s in the box?", "Aurvana One headphones, a protective travel case, a USB-C cable and a quick start guide."],
    ["Can I connect my laptop and phone at once?", "Yes. Multipoint Bluetooth lets you take a call on your phone without disconnecting your laptop."],
    ["How does adaptive noise cancellation work?", "Microphones listen to the sounds around you and adjust the level of noise cancellation as your surroundings change."],
    ["Can I actually buy these headphones?", "No. This is an interactive portfolio concept. Try the complete checkout with sample addresses. No payment will be taken and nothing will be shipped."],
  ];

  return (
    <>
      <section id="features" className={styles.features} aria-label={fa ? "ویژگی‌ها" : "Features"}>
        <ul className={styles.wrap}>
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title}><Icon size={39} /><div><h2>{title}</h2><p>{text}</p></div></li>
          ))}
        </ul>
      </section>
      <section id="specs" className={cx(styles.wrap, styles.specs)}>
        <img src={assetPath("/images/aurvana/detail.webp")} width={1152} height={928} loading="lazy" alt={fa ? "نمای نزدیک بالشتک، دکمه‌های صدا و درگاه شارژ" : "Close-up of the ear cushion, volume control and charging port"} />
        <div>
          <p className={styles.eyebrow}>Aurvana One</p>
          <h2>{fa ? "مشخصات فنی" : "Tech specs"}</h2>
          <dl>
            {specs.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
      </section>
      <section id="faq" className={cx(styles.wrap, styles.faq)}>
        <h2>{fa ? "پرسش‌های متداول" : "Frequently asked questions"}</h2>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<Plus size={20} /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <footer className={cx(styles.wrap, styles.footer)}>
        <p>{fa ? "دموی فروشگاهی سید ابوالفضل · محصول و قیمت‌ها نمایشی‌اند." : "A concept store by Syed Abolfazl. Product and prices are fictional."}</p>
        <Link href={`/work/${aurvanaDemo.slug}`}>{t("action.caseStudy")}<Arrow size={16} /></Link>
        <Link href="/#contact">{fa ? "طراحی فروشگاه مشابه" : "Discuss a similar store"}<Arrow size={16} /></Link>
      </footer>
    </>
  );
}
