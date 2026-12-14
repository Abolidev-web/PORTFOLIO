import Image from "next/image";
import Link from "next/link";
import { Archive, AudioLines, FileText, Play, Video } from "lucide-react";
import { PageIntro } from "@/components/community/page-intro";
import { listMedia } from "@/lib/community/repository";

export const metadata = { title: "آرشیو صوتی و تصویری" };

function MediaIcon({ type }: { type: string }) {
  if (type === "audio") return <AudioLines size={19} />;
  if (type === "video") return <Video size={19} />;
  if (type === "document") return <FileText size={19} />;
  return <Archive size={19} />;
}

export default function ArchivePage() {
  const media = listMedia(true, 200);
  return <><PageIntro eyebrow="حافظه دیجیتال" title="آرشیو صوتی و تصویری" description="رسانه‌های عمومی حسینیه در این بخش دسته‌بندی می‌شوند. هیچ فایل یا سخنرانی‌ای بدون ثبت منبع و تأیید مدیران نمایش داده نمی‌شود." breadcrumb="آرشیو دیجیتال" /><section className="section archive-section"><div className="container">
    {media.length ? <div className="archive-grid">{media.map((item) => <article key={item.id} className="archive-card">
      {item.mediaType === "image" ? <Link className="archive-thumb" href={item.fileUrl} target="_blank"><Image src={item.fileUrl} alt={item.title} width={780} height={520} unoptimized={/^https:\/\//.test(item.fileUrl)} /><span><Play size={17} /></span></Link> : item.thumbnailUrl ? <a className="archive-thumb" href={item.fileUrl} target="_blank" rel="noopener noreferrer"><Image src={item.thumbnailUrl} alt={item.title} width={780} height={520} unoptimized={/^https:\/\//.test(item.thumbnailUrl)} /><span><Play size={17} /></span></a> : <div className={`archive-media-icon media-${item.mediaType}`}><MediaIcon type={item.mediaType} /><small>{item.mediaType === "audio" ? "صوت" : item.mediaType === "video" ? "ویدئو" : "سند"}</small></div>}
      <div className="archive-card-copy"><span className="archive-type"><MediaIcon type={item.mediaType} />{item.mediaType === "audio" ? "فایل صوتی" : item.mediaType === "video" ? "ویدئو" : item.mediaType === "document" ? "سند" : "تصویر"}</span><h2>{item.title}</h2>{item.description && <p>{item.description}</p>}
        {item.mediaType === "audio" ? <audio controls preload="none" src={item.fileUrl} aria-label={`پخش ${item.title}`}>مرورگر شما از پخش صوت پشتیبانی نمی‌کند.</audio> : <a className="archive-open-link" href={item.fileUrl} target="_blank" rel="noopener noreferrer">{item.mediaType === "video" ? "مشاهده ویدئو" : item.mediaType === "document" ? "بازکردن سند" : "مشاهده تصویر"}<span>←</span></a>}
      </div>
    </article>)}</div> : <div className="page-empty-state"><span><Archive size={23} /></span><h2>آرشیو دیجیتال هنوز محتوایی ندارد</h2><p>فایل‌های صوتی، تصویری و اسناد پس از ثبت و تأیید مدیران در این بخش منتشر خواهند شد.</p><Link href="/contact">ارسال پیشنهاد برای آرشیو <span>←</span></Link></div>}
  </div></section></>;
}
