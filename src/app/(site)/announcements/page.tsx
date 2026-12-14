import { PageIntro } from "@/components/community/page-intro";
import { AnnouncementList } from "@/components/community/announcement-list";

export const metadata = { title: "اخبار و اطلاعیه‌ها" };

export default function AnnouncementsPage() {
  return <><PageIntro eyebrow="خبرهای رسمی" title="اخبار و اطلاعیه‌ها" description="اطلاعیه‌ها و خبرهایی که از پنل رسمی حسینیه ثبت و برای انتشار تأیید شده‌اند." breadcrumb="اخبار و اطلاعیه‌ها" /><section className="section page-list-section"><div className="container"><AnnouncementList /></div></section></>;
}
