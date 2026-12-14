"use client";

import { useEffect, useState } from "react";
import { parseTehranDate } from "@/lib/community/date";

export function EventCountdown({ startsAt }: { startsAt: string }) {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const target = parseTehranDate(startsAt)?.getTime();
    if (!target) return;
    const update = () => setRemaining(Math.max(0, target - Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [startsAt]);
  if (remaining === null) return <span className="countdown-loading" aria-label="شمارش معکوس" />;
  const total = Math.floor(remaining / 1000);
  const values = [Math.floor(total / 86400), Math.floor((total % 86400) / 3600), Math.floor((total % 3600) / 60), total % 60];
  const units = ["روز", "ساعت", "دقیقه", "ثانیه"];
  if (remaining === 0) return <span className="event-started-label">زمان آغاز مراسم فرا رسیده است</span>;
  return <div className="countdown" aria-label="زمان باقی‌مانده تا آغاز مراسم">
    {values.map((value, index) => <span key={units[index]}><b>{new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2, useGrouping: false }).format(value)}</b><small>{units[index]}</small></span>)}
  </div>;
}
