import Link from "next/link";
import { ArrowLeft, Search, SearchX } from "lucide-react";
import { PageIntro } from "@/components/community/page-intro";
import { searchCommunity } from "@/lib/community/repository";

export const metadata = { title: "جست‌وجو" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const results = query.length >= 2 ? searchCommunity(query) : [];
  return <><PageIntro eyebrow="جست‌وجوی پایگاه" title="چه چیزی را می‌جویید؟" description="جست‌وجو در خبرها، اطلاعیه‌ها، مراسم و رسانه‌های منتشرشده." breadcrumb="جست‌وجو" /><section className="section search-page-section"><div className="container search-page-container">
    <form className="search-page-form" action="/search" method="get"><Search size={19} /><input type="search" name="q" defaultValue={query} minLength={2} maxLength={100} placeholder="عبارت مورد نظر را بنویسید…" aria-label="عبارت جست‌وجو" /><button type="submit">جست‌وجو <ArrowLeft size={15} /></button></form>
    {query.length < 2 ? <div className="search-prompt"><span><Search size={21} /></span><h2>عبارت جست‌وجو را وارد کنید</h2><p>برای جست‌وجو دست‌کم دو نویسه بنویسید.</p></div> : results.length ? <><div className="search-results-head"><span>نتیجه برای <strong>«{query}»</strong></span><small>{new Intl.NumberFormat("fa-IR").format(results.length)} مورد</small></div><div className="search-results-list">{results.map((item, index) => <Link key={`${item.type}-${String(item.id)}-${index}`} href={String(item.href)} className="search-result"><span className="search-result-kind">{String(item.type)}</span><div><h2>{String(item.title)}</h2><p>{String(item.text || "")}</p></div><ArrowLeft size={17} /></Link>)}</div></> : <div className="search-prompt"><span><SearchX size={21} /></span><h2>نتیجه‌ای پیدا نشد</h2><p>عبارت دیگری امتحان کنید یا در <Link href="/announcements">اطلاعیه‌ها</Link> و <Link href="/events">مراسم</Link> جست‌وجو کنید.</p></div>}
  </div></section></>;
}
