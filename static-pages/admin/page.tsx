import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, BookOpenText, ServerCog, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { getRequestPreferences } from "@/lib/server-preferences";

export const metadata: Metadata = {
  title: "Admin · Static showcase",
  robots: { index: false, follow: false },
};

export default async function StaticAdminNoticePage() {
  const { locale } = await getRequestPreferences();
  const fa = locale === "fa";
  const Arrow = fa ? ArrowUpLeft : ArrowUpRight;
  const repo = process.env.GITHUB_REPOSITORY || "Abolidev-web/PORTFOLIO";

  return (
    <main id="main-content" className="static-admin-page">
      <div className="container">
        <section className="static-admin-card">
          <BrandMark />
          <h1>{fa ? "پنل مدیریت روی میزبانی استاتیک اجرا نمی‌شود" : "The admin panel runs on the full server deployment"}</h1>
          <p>
            {fa
              ? "این نشانی روی GitHub Pages میزبانی می‌شود و فقط فایل‌های استاتیک را سرو می‌کند. ورود امن مدیر، SQLite، مدیریت سفارش‌ها و آپلود خصوصی به اجرای Node.js نیاز دارند؛ به همین دلیل فرم ورود غیرفعالی در اینجا قرار نداده‌ایم و هیچ رمز یا نشستی پردازش نمی‌شود."
              : "This URL is hosted on GitHub Pages, which serves static files only. Secure admin login, SQLite, order management and private uploads require the Node.js runtime, so no non-functional login form or credential handling is offered here."}
          </p>
          <p>
            <ShieldCheck size={15} style={{ verticalAlign: "middle", marginInlineEnd: 6 }} />
            {fa
              ? "برای فعال‌سازی نسخه کامل، برنامه را روی VPS با دیسک پایدار اجرا کنید:"
              : "To run the complete application with orders and admin, start it on a VPS with persistent storage:"}{" "}
            <code>npm run build &amp;&amp; npm run start</code>
          </p>
          <div className="static-admin-actions">
            <Link href="/" className="button button-primary">
              <ServerCog size={16} />{fa ? "بازگشت به وب‌سایت" : "Back to the website"}<Arrow size={15} />
            </Link>
            <a href={`https://github.com/${repo}/blob/main/README.md`} target="_blank" rel="noopener noreferrer" className="button button-secondary">
              <BookOpenText size={16} />{fa ? "راهنمای استقرار کامل" : "Full deployment guide"}
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
