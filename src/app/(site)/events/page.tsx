import Link from "next/link";
import { ArrowLeft, CalendarDays, Clock3, MapPin, Radio, Sparkles } from "lucide-react";
import { EventCountdown } from "@/components/community/event-countdown";
import { PageIntro } from "@/components/community/page-intro";
import { listEvents, type CommunityEvent } from "@/lib/community/repository";
import { formatTehranDate, formatTehranTime, parseTehranDate } from "@/lib/community/date";

export const metadata = { title: "مراسم و مناسبت‌ها" };

function EventCard({ event, upcoming }: { event: CommunityEvent; upcoming: boolean }) {
  return <article className="event-list-card" id={`event-${event.id}`}>
    <div className="event-list-date"><CalendarDays size={18} /><span>{formatTehranDate(event.startsAt)}</span><small>{formatTehranTime(event.startsAt)}</small></div>
    <div className="event-list-content"><div className="event-list-meta"><span>{event.eventKind}</span>{event.streamStatus === "live" && event.livestreamUrl ? <b className="live-indicator"><i />پخش زنده</b> : null}</div><h2>{event.title}</h2>{event.summary && <p className="event-list-summary">{event.summary}</p>}{event.details && <div className="event-details-copy">{event.details.split("\n").map((line, index) => line.trim() ? <p key={index}>{line}</p> : null)}</div>}
      <div className="event-list-bottom">{event.location && <span><MapPin size={14} />{event.location}</span>}{event.endsAt && <span><Clock3 size={14} />پایان: {formatTehranTime(event.endsAt)}</span>}{event.streamStatus === "live" && event.livestreamUrl ? <a href={event.livestreamUrl} target="_blank" rel="noopener noreferrer"><Radio size={14} />ورود به پخش زنده</a> : null}</div>
      {upcoming && <div className="event-page-countdown"><span><Sparkles size={14} />شمارش معکوس</span><EventCountdown startsAt={event.startsAt} /></div>}
    </div>
    <Link className="event-anchor-link" href={`/calendar`} aria-label="مشاهده در تقویم"><ArrowLeft size={17} /></Link>
  </article>;
}

export default function EventsPage() {
  const all = listEvents(true, 100);
  const now = new Date().getTime();
  const upcoming = all.filter((event) => (parseTehranDate(event.startsAt)?.getTime() ?? 0) >= now);
  const past = all.filter((event) => (parseTehranDate(event.startsAt)?.getTime() ?? 0) < now).sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  return <><PageIntro eyebrow="برنامه‌های رسمی" title="مراسم و مناسبت‌ها" description="فهرست برنامه‌های منتشرشده و رویدادهای گذشته. تاریخ و ساعت با تقویم شمسی و بر اساس وقت ایران نمایش داده می‌شود." breadcrumb="مراسم" /><section className="section events-page-section"><div className="container">
    <div className="event-page-top"><div><span className="section-eyebrow"><i />برنامه‌های پیش رو</span><h2>قرارهای آینده</h2></div><Link href="/calendar" className="text-link">نمای تقویم <CalendarDays size={16} /></Link></div>
    {upcoming.length ? <div className="event-list">{upcoming.map((event) => <EventCard key={event.id} event={event} upcoming />)}</div> : <div className="page-empty-state"><span><CalendarDays size={23} /></span><h2>مراسم آینده‌ای برای نمایش ثبت نشده است</h2><p>برای جلوگیری از انتشار زمان یا مکان نادرست، فقط برنامه‌هایی نمایش داده می‌شوند که مدیران تأیید و منتشر کرده‌اند.</p><Link href="/calendar">بازکردن تقویم <span>←</span></Link></div>}
    {past.length > 0 && <div className="past-events-block"><div className="event-page-top"><div><span className="section-eyebrow"><i />آرشیو برنامه‌ها</span><h2>مراسم گذشته</h2></div></div><div className="event-list">{past.map((event) => <EventCard key={event.id} event={event} upcoming={false} />)}</div></div>}
  </div></section></>;
}
