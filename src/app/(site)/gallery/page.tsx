import Image from "next/image";
import Link from "next/link";
import { Camera, ImageIcon } from "lucide-react";
import { PageIntro } from "@/components/community/page-intro";
import { listMedia } from "@/lib/community/repository";

export const metadata = { title: "گالری تصاویر" };

export default function GalleryPage() {
  const images = listMedia(true, 150).filter((item) => item.mediaType === "image");
  return <><PageIntro eyebrow="تصاویر تأییدشده" title="گالری حسینیه" description="آلبوم‌های تصویری پس از انتخاب و تأیید مدیران در این صفحه منتشر می‌شوند. تصویر نشان در بخش معرفی به‌عنوان هویت ارسالی مجموعه حفظ شده است." breadcrumb="گالری" /><section className="section gallery-page-section"><div className="container">
    {images.length ? <div className="gallery-page-grid">{images.map((item) => <figure key={item.id} className="gallery-page-card"><a href={item.fileUrl} target="_blank" rel="noopener noreferrer" aria-label={`نمایش تصویر ${item.title}`}><Image src={item.fileUrl} alt={item.title} width={900} height={700} unoptimized={/^https:\/\//.test(item.fileUrl)} /><span><ImageIcon size={17} /></span></a><figcaption><strong>{item.title}</strong>{item.description && <p>{item.description}</p>}</figcaption></figure>)}</div> : <div className="page-empty-state"><span><Camera size={23} /></span><h2>تصویری برای آرشیو عمومی ثبت نشده است</h2><p>پس از بارگذاری تصاویر مجاز و تأیید آن‌ها از پنل مدیریت، آلبوم‌ها در اینجا نمایش داده می‌شوند.</p><Link href="/archive">مشاهده آرشیو دیجیتال <span>←</span></Link></div>}
  </div></section></>;
}
