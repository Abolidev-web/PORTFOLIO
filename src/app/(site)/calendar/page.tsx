import { PageIntro } from "@/components/community/page-intro";
import { CalendarPanel } from "@/components/community/calendar-panel";
import { listEvents } from "@/lib/community/repository";

export const metadata = { title: "تقویم مذهبی" };

export default function CalendarPage() {
  return <><PageIntro eyebrow="برنامه‌ریزی مراسم" title="تقویم مذهبی" description="نمایش تاریخ شمسی، تاریخ قمری و برنامه‌های منتشرشده. تقویم قمری برای آگاهی عمومی است و رؤیت هلال یا اعلام رسمی را جایگزین نمی‌کند." breadcrumb="تقویم مذهبی" /><section className="section calendar-page-section"><div className="container"><CalendarPanel events={listEvents(true, 120)} /><p className="calendar-disclaimer">زمان مراسم بر پایه ساعت ایران نمایش داده می‌شود. برای مناسبت‌های وابسته به رؤیت هلال، اطلاعیه رسمی حسینیه ملاک خواهد بود.</p></div></section></>;
}
