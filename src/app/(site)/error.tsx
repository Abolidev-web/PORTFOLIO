"use client";

import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";

export default function PublicError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { locale, t } = useApp();
  return (
    <div className="container error-page">
      <TriangleAlert size={32} />
      <h1>{locale === "fa" ? "نمایش این بخش با خطا مواجهه شد." : "This view could not be loaded."}</h1>
      <p>{locale === "fa" ? "داده‌های ثبت‌شده شما دست‌نخورده‌اند. دوباره تلاش کنید یا به صفحه اصلی بروید." : "Your saved data is unaffected. Try again or return to the homepage."}</p>
      <div>
        <button type="button" className="button button-primary" onClick={reset}><RotateCcw size={16} />{t("action.retry")}</button>
        <Link href="/" className="button button-secondary">{t("action.backHome")}</Link>
      </div>
    </div>
  );
}
