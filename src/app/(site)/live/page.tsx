import Link from "next/link";
import { ArrowLeft, CircleOff, Radio, ShieldCheck } from "lucide-react";
import { PageIntro } from "@/components/community/page-intro";
import { getCommunitySettings, listEvents } from "@/lib/community/repository";
import { formatTehranDate, formatTehranTime } from "@/lib/community/date";

export const metadata = { title: "پخش زنده" };

export default function LivePage() {
  const settings = getCommunitySettings();
  const activeEvent = listEvents(true, 100).find((item) => item.streamStatus === "live" && item.livestreamUrl);
  const isLive = Boolean(activeEvent || (settings.liveStatus === "live" && settings.liveUrl));
  const streamUrl = activeEvent?.livestreamUrl || (settings.liveStatus === "live" ? settings.liveUrl : "");
  return <><PageIntro eyebrow="پخش زنده رسمی" title="پخش زنده مراسم" description="نشانی پخش فقط زمانی نمایش داده می‌شود که مسئولان حسینیه آن را در پنل مدیریت فعال کنند." breadcrumb="پخش زنده" /><section className="section live-page-section"><div className="container live-page-container">
    {isLive ? <div className="live-status-card is-live"><span className="live-large-icon"><Radio size={28} /></span><span className="live-indicator"><i />پخش زنده فعال</span><h2>{activeEvent?.title || "پخش زنده حسینیه"}</h2>{activeEvent && <p>{formatTehranDate(activeEvent.startsAt)} · {formatTehranTime(activeEvent.startsAt)}</p>}<a className="button button-dark" href={streamUrl} target="_blank" rel="noopener noreferrer">رفتن به پخش زنده <ArrowLeft size={16} /></a><small><ShieldCheck size={14} />پیوند خارجی در زبانه‌ی تازه باز می‌شود.</small></div> : <div className="live-status-card"><span className="live-large-icon"><CircleOff size={26} /></span><span className="live-offline-tag">در حال حاضر پخش زنده‌ای فعال نیست</span><h2>برنامه‌ی پخش منتشر نشده است</h2><p>در صورت فعال‌شدن پخش، پیوند رسمی از همین صفحه و اطلاعیه‌های حسینیه در دسترس خواهد بود.</p><div><Link className="button button-dark" href="/events">مشاهده برنامه مراسم <ArrowLeft size={16} /></Link><Link className="text-link" href="/announcements">اخبار و اطلاعیه‌ها</Link></div></div>}
  </div></section></>;
}
