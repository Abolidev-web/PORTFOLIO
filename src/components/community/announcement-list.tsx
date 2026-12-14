import Link from "next/link";
import { Megaphone, Pin } from "lucide-react";
import { listAnnouncements } from "@/lib/community/repository";
import { formatTehranDate } from "@/lib/community/date";

export function AnnouncementList() {
  const items = listAnnouncements(true, 100);
  if (!items.length) return <div className="page-empty-state"><span><Megaphone size={23} /></span><h2>هنوز اطلاعیه‌ای منتشر نشده است</h2><p>اطلاعیه‌های رسمی پس از تأیید مسئولان در این بخش قرار می‌گیرند.</p><Link href="/contact">تماس با حسینیه <span>←</span></Link></div>;
  return <div className="announcement-list">{items.map((item) => <article className="announcement-item" id={`announcement-${item.id}`} key={item.id}>
    <div className="announcement-item-meta"><span className={`announcement-tag ${item.category === "notice" ? "notice" : "news"}`}><Megaphone size={13} />{item.category === "notice" ? "اطلاعیه" : "خبر"}</span>{item.isPinned && <span className="pinned-tag"><Pin size={13} />مهم</span>}{item.publishedAt && <time>{formatTehranDate(item.publishedAt)}</time>}</div>
    <h2>{item.title}</h2>{item.excerpt && <p className="announcement-excerpt">{item.excerpt}</p>}{item.body && <div className="announcement-body">{item.body.split("\n").map((paragraph, index) => paragraph.trim() ? <p key={`${item.id}-${index}`}>{paragraph}</p> : null)}</div>}
    <div className="announcement-item-footer"><span>اطلاع‌رسانی رسمی حسینیه</span><Link href="/contact">پرسش درباره این خبر <span>←</span></Link></div>
  </article>)}</div>;
}
