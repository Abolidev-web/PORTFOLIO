import Link from "next/link";
import { HeartHandshake, ListChecks, ShieldCheck } from "lucide-react";
import { PledgeForm } from "@/components/community/inquiry-forms";
import { PageIntro } from "@/components/community/page-intro";
import { listPublicDonations, publicDonationSummary } from "@/lib/community/repository";
import { formatTehranDate } from "@/lib/community/date";

export const metadata = { title: "نذورات و گزارش شفاف" };

export default function DonationsPage() {
  const summary = publicDonationSummary();
  const donations = listPublicDonations(100);
  const money = (amount: number) => new Intl.NumberFormat("fa-IR").format(amount);
  return <><PageIntro eyebrow="نذر و مشارکت مردمی" title="نذورات؛ با گزارش شفاف" description="این صفحه فقط مبالغی را نمایش می‌دهد که مدیران مالی مجموعه ثبت و برای انتشار تأیید کرده‌اند. هیچ اطلاعات مالی یا بانکی ساختگی درج نمی‌شود." breadcrumb="نذورات" /><section className="section donation-page-section"><div className="container donation-page-grid">
    <div className="donation-ledger-column"><div className="ledger-heading"><span className="section-eyebrow"><i />گزارش عمومی</span><h2>دفتر نذورات منتشرشده</h2><p>نام اهداکننده نمایش داده نمی‌شود. مبالغ به تومان هستند و از ردیف‌های عمومی دفتر محاسبه می‌شوند.</p></div>
      {summary.count ? <><div className="donation-total-card"><div><span>جمع مبالغ ثبت‌شده</span><strong>{money(summary.totalToman)} <small>تومان</small></strong><p>{money(summary.count)} ردیف تأییدشده</p></div><span className="donation-ledger-mark"><ListChecks size={25} /></span></div><div className="donation-ledger-list">{donations.map((item) => <article className="donation-row" key={item.id}><div><strong>{item.purpose}</strong><span>{formatTehranDate(item.receivedAt)}{item.publicNote ? ` · ${item.publicNote}` : ""}</span></div><b>{money(item.amountToman)} <small>تومان</small></b></article>)}</div><p className="ledger-note"><ShieldCheck size={15} />این گزارش بر اساس ردیف‌های ثبت‌شده توسط مدیران مالی تهیه شده است.</p></> : <div className="ledger-empty"><span><ListChecks size={22} /></span><strong>هنوز گزارشی برای انتشار ثبت نشده است</strong><p>تا زمان ثبت و تأیید ردیف‌های مالی، جمع یا مبلغی نمایش داده نمی‌شود.</p></div>}
      <div className="donation-disclaimer"><ShieldCheck size={16} /><p>اطلاعات عمومی این دفتر شامل مبلغ، موضوع و تاریخ ثبت‌شده است؛ اطلاعات شخصی اهداکنندگان منتشر نمی‌شود. برای اصلاح یا پرسش، از <Link href="/contact">فرم تماس</Link> استفاده کنید.</p></div>
    </div>
    <aside className="pledge-panel"><span className="pledge-symbol"><HeartHandshake size={24} /></span><span className="section-eyebrow"><i />ثبت درخواست نذر</span><h2>برای هماهنگی تماس بگیرید</h2><p>اگر مایل به هماهنگی درباره نذر یا مشارکت هستید، درخواست تماس ثبت کنید. مدیران پس از بررسی با شما ارتباط می‌گیرند.</p><div className="pledge-warning"><ShieldCheck size={16} /><span>این فرم پرداخت نیست؛ شماره کارت، رمز یا اطلاعات بانکی وارد نکنید.</span></div><PledgeForm /></aside>
  </div></section></>;
}
