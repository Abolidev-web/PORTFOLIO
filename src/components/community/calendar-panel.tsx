"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import type { CommunityEvent } from "@/lib/community/repository";
import { formatGregorianKey, formatTehranDate, formatTehranTime, getPersianParts } from "@/lib/community/date";

function dayOnly(date: Date, amount: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + amount);
  copy.setHours(12, 0, 0, 0);
  return copy;
}
function getMonthStart(date: Date) {
  let cursor = new Date(date);
  cursor.setHours(12, 0, 0, 0);
  const targetKey = getPersianParts(cursor).monthKey;
  for (let i = 0; i < 36; i += 1) {
    const previous = dayOnly(cursor, -1);
    if (getPersianParts(previous).monthKey !== targetKey) break;
    cursor = previous;
  }
  return cursor;
}

export function CalendarPanel({ events }: { events: CommunityEvent[] }) {
  const [monthAnchor, setMonthAnchor] = useState(() => getMonthStart(new Date()));
  const [selected, setSelected] = useState(() => formatGregorianKey(new Date()));
  const monthStart = getMonthStart(monthAnchor);
  const firstParts = getPersianParts(monthStart);
  const cells = useMemo(() => {
    const result: Array<{ date: Date; key: string; day: string }> = [];
    let cursor = new Date(monthStart);
    for (let i = 0; i < 36; i += 1) {
      const parts = getPersianParts(cursor);
      if (parts.monthKey !== firstParts.monthKey) break;
      result.push({ date: new Date(cursor), key: formatGregorianKey(cursor), day: parts.day });
      cursor = dayOnly(cursor, 1);
    }
    return result;
  }, [monthStart, firstParts.monthKey]);
  const firstWeekday = (monthStart.getDay() + 1) % 7;
  const monthEvents = useMemo(() => {
    const index = new Map<string, CommunityEvent[]>();
    for (const event of events) {
      const key = event.startsAt.slice(0, 10);
      index.set(key, [...(index.get(key) || []), event]);
    }
    return index;
  }, [events]);
  const selectedEvents = monthEvents.get(selected) || [];
  const selectedDate = cells.find((cell) => cell.key === selected);
  const hijriLabel = selectedDate
    ? new Intl.DateTimeFormat("fa-IR-u-ca-islamic-umalqura", { day: "numeric", month: "long", timeZone: "Asia/Tehran" }).format(selectedDate.date)
    : "";
  const week = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

  function changeMonth(direction: -1 | 1) {
    const pivot = direction === 1 ? dayOnly(monthStart, 40) : dayOnly(monthStart, -1);
    const nextStart = getMonthStart(pivot);
    setMonthAnchor(nextStart);
    setSelected(formatGregorianKey(nextStart));
  }

  return <div className="calendar-module">
    <div className="calendar-main">
      <div className="calendar-toolbar">
        <div><span className="calendar-kicker"><CalendarDays size={16} />تقویم شمسی و قمری</span><h2>{new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "long", year: "numeric", timeZone: "Asia/Tehran" }).format(monthStart)}</h2></div>
        <div className="calendar-controls"><button type="button" onClick={() => changeMonth(-1)} aria-label="ماه قبل"><ChevronRight size={19} /></button><button type="button" onClick={() => { setMonthAnchor(getMonthStart(new Date())); setSelected(formatGregorianKey(new Date())); }} aria-label="رفتن به ماه جاری"><span>امروز</span></button><button type="button" onClick={() => changeMonth(1)} aria-label="ماه بعد"><ChevronLeft size={19} /></button></div>
      </div>
      <div className="calendar-grid" role="grid" aria-label="تقویم ماهانه">
        {week.map((day) => <div key={day} className="calendar-weekday" role="columnheader">{day}</div>)}
        {Array.from({ length: firstWeekday }, (_, index) => <span key={`blank-${index}`} className="calendar-empty-cell" aria-hidden="true" />)}
        {cells.map((cell) => {
          const count = monthEvents.get(cell.key)?.length || 0;
          const active = cell.key === selected;
          const today = cell.key === formatGregorianKey(new Date());
          return <button key={cell.key} type="button" role="gridcell" aria-selected={active} aria-label={`${cell.day}${count ? `، ${count} مراسم` : ""}`} className={`calendar-day${active ? " is-selected" : ""}${today ? " is-today" : ""}${count ? " has-event" : ""}`} onClick={() => setSelected(cell.key)}>
            <span>{cell.day}</span>{count > 0 && <i aria-label="دارای مراسم" />}
          </button>;
        })}
      </div>
      <div className="calendar-hijri-note"><span className="hijri-dot" />کنار هر روز دارای نقطه، دست‌کم یک برنامه منتشرشده ثبت شده است.</div>
    </div>
    <aside className="calendar-selected-panel">
      <div className="selected-date-label"><span>تاریخ انتخاب‌شده</span><strong>{selectedDate ? formatTehranDate(selectedDate.key) : ""}</strong><small>برابر با {hijriLabel} قمری</small></div>
      <div className="selected-events">
        {selectedEvents.length ? selectedEvents.map((event) => <article key={event.id} className="calendar-event">
          <span className="calendar-event-type">{event.eventKind}</span><h3>{event.title}</h3><p className="calendar-event-time">{formatTehranTime(event.startsAt)}{event.location ? <> <span>·</span> <MapPin size={13} /> {event.location}</> : null}</p><Link href={`/events#event-${event.id}`}>جزئیات مراسم <span>←</span></Link>
        </article>) : <div className="calendar-empty"><span className="calendar-empty-icon"><CalendarDays size={20} /></span><strong>برنامه‌ای برای این روز ثبت نشده</strong><p>برنامه‌های تأییدشده پس از انتشار در این تقویم دیده می‌شوند.</p><Link href="/events">دیدن همه مراسم <span>←</span></Link></div>}
      </div>
    </aside>
  </div>;
}
