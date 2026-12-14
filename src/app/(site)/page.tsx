import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Camera, HeartHandshake, Megaphone, Mic2, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import { SectionHeading } from "@/components/community/section-heading";
import { EventCountdown } from "@/components/community/event-countdown";
import { getCommunitySettings, listAnnouncements, listEvents, listMedia, publicDonationSummary } from "@/lib/community/repository";
import { parseTehranDate, formatTehranDate, formatTehranTime } from "@/lib/community/date";

function announcementLabel(category: string) { return category === "notice" ? "اطلاعیه" : "خبر"; }

export default function HomePage() {
  const announcements = listAnnouncements(true, 4);
  const allEvents = listEvents(true, 80);
  const activeEvent = allEvents.find((event) => event.streamStatus === "live" && event.livestreamUrl);
  const communitySettings = getCommunitySettings();
  const liveIsActive = Boolean(activeEvent || (communitySettings.liveStatus === "live" && communitySettings.liveUrl));
  const now = new Date().getTime();
  const upcomingEvents = allEvents.filter((event) => {
    const time = parseTehranDate(event.startsAt)?.getTime();
    return (time !== undefined && time !== null && time >= now) || (event.streamStatus === "live" && Boolean(event.livestreamUrl));
  }).slice(0, 3);
  const images = listMedia(true, 8).filter((item) => item.mediaType === "image").slice(0, 3);
  const donations = publicDonationSummary();

  return <>
    <section className="hero-section">
      <div className="hero-mesh" aria-hidden="true" />
      <div className="hero-corner hero-corner-top" aria-hidden="true">۞</div>
      <div className="hero-corner hero-corner-bottom" aria-hidden="true">۞</div>
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-kicker"><span />پایگاه رسمی هیئت و مؤسسه</div>
          {liveIsActive && <Link className="hero-live-pill" href="/live"><i />پخش زنده فعال است <span>مشاهده</span></Link>}
          <p className="hero-invocation">بسم الله الرحمن الرحیم</p>
          <h1>حسینیه حضرت موسی بن جعفر <span>(ع)</span><em>روستای سیوجان</em></h1>
          <p className="hero-lead">خانه‌ای برای گردهمایی، آیین و یاد اهل‌بیت؛ پایگاهی برای همراهی اهالی روستای سیوجان.</p>
          <div className="hero-actions">
            <Link href="/about" className="button button-gold">آشنایی با حسینیه <ArrowLeft size={17} /></Link>
            <Link href="/calendar" className="button button-outline-light"><CalendarDays size={17} /> تقویم مراسم</Link>
          </div>
          <div className="hero-meta"><span><ShieldCheck size={15} />اطلاعیه‌ها پس از تأیید مدیران منتشر می‌شود</span><i /></div>
        </div>
        <div className="hero-emblem-wrap">
          <div className="hero-emblem-orbit" aria-hidden="true" />
          <div className="hero-emblem-frame"><Image src="/images/hosseiniyeh-seal.jpg" alt="نشان حسینیه حضرت موسی بن جعفر (ع)، روستای سیوجان؛ تأسیس ۱۳۲۰" width={640} height={640} priority className="hero-emblem" /></div>
          <div className="hero-emblem-caption"><span className="caption-star">✦</span><span><strong>نشان و روایت تاریخی مجموعه</strong><small>برگرفته از تصویر ارسالی حسینیه</small></span><span className="caption-star">✦</span></div>
          <div className="hero-year-stamp"><small>تأسیس</small><strong>۱۳۲۰</strong><span>به روایت نشان مجموعه</span></div>
        </div>
      </div>
      <div className="hero-bottom-line"><span /><span>یا موسی بن جعفر</span><span /></div>
    </section>

    <section className="heritage-strip" aria-label="معرفی کوتاه">
      <div className="container heritage-inner">
        <div className="heritage-year"><span>از</span><strong>۱۳۲۰</strong><small>سال تأسیس درج‌شده بر نشان</small></div>
        <div className="heritage-divider" />
        <div className="heritage-copy"><span className="eyebrow-gold">یک روایت زنده</span><p>پایگاهی برای شناخت هویت حسینیه، اطلاع از برنامه‌های تأییدشده و نگهداری یادگارهای تصویری و صوتی مجموعه.</p></div>
        <Link href="/history" className="heritage-link">روایت تاریخچه <ArrowLeft size={16} /></Link>
      </div>
    </section>

    <section className="section intro-section" id="about">
      <div className="container intro-grid">
        <div className="intro-mark" aria-hidden="true"><span>۞</span><small>موسی بن جعفر</small></div>
        <div className="intro-content">
          <SectionHeading eyebrow="درباره مجموعه" title="ریشه‌دار در ایمان، رو به سوی همراهی" description="حسینیه حضرت موسی بن جعفر (ع)، هیئت و مؤسسه‌ای وابسته به روستای سیوجان است. این پایگاه برای معرفی مجموعه و انتشار خبرها، مراسم و آرشیوهای تأییدشده راه‌اندازی شده است." />
          <div className="intro-actions"><Link href="/about" className="text-link">بیشتر درباره ما <ArrowLeft size={16} /></Link><span className="intro-note">محتوای تاریخی تازه، پس از بررسی و تأیید افزوده خواهد شد.</span></div>
        </div>
      </div>
    </section>

    <section className="section event-section" id="events">
      <div className="container">
        <SectionHeading eyebrow="مراسم و مناسبت‌ها" title="قرارهای پیش رو" description="برنامه‌هایی که مسئولان مجموعه در تقویم منتشر کرده‌اند؛ تاریخ و ساعت بر پایه زمان محلی ایران نمایش داده می‌شود." action={<Link href="/calendar" className="text-link">تقویم کامل <ArrowLeft size={16} /></Link>} />
        {upcomingEvents.length ? <div className="event-cards-grid">{upcomingEvents.map((event) => <article className="event-card" key={event.id}>
          <div className="event-card-top"><span className="event-type"><CalendarDays size={14} />{event.eventKind}</span>{event.streamStatus === "live" && event.livestreamUrl ? <span className="live-indicator"><i />پخش زنده</span> : null}</div>
          <span className="event-date">{formatTehranDate(event.startsAt)} <i>·</i> {formatTehranTime(event.startsAt)}</span>
          <h3>{event.title}</h3><p>{event.summary || event.details || "برای دریافت جزئیات بیشتر، صفحه مراسم را ببینید."}</p>
          <div className="event-countdown-wrap"><span>مانده تا آغاز</span><EventCountdown startsAt={event.startsAt} /></div>
          <div className="event-card-bottom">{event.livestreamUrl && event.streamStatus === "live" ? <a href={event.livestreamUrl} target="_blank" rel="noopener noreferrer" className="event-live-link">ورود به پخش زنده <ArrowLeft size={15} /></a> : <Link href={`/events#event-${event.id}`}>جزئیات مراسم <ArrowLeft size={15} /></Link>}</div>
        </article>)}</div> : <div className="empty-feature-card"><span className="empty-feature-icon"><CalendarDays size={23} /></span><div><strong>برنامه‌ی مراسمی برای نمایش ثبت نشده است.</strong><p>پس از ثبت و تأیید برنامه در پنل مدیریت، اطلاعات همین‌جا و در تقویم قرار می‌گیرد.</p></div><Link href="/calendar">رفتن به تقویم <ArrowLeft size={15} /></Link></div>}
      </div>
    </section>

    <section className="section news-section" id="news">
      <div className="container">
        <SectionHeading eyebrow="تازه‌های حسینیه" title="خبرها و اطلاعیه‌ها" description="اطلاعات رسمی و اطلاعیه‌های منتشرشده از سوی مدیران حسینیه." action={<Link href="/announcements" className="text-link">همه خبرها <ArrowLeft size={16} /></Link>} />
        {announcements.length ? <div className="news-grid">{announcements.map((item) => <article className="news-card" key={item.id}>
          <span className="news-category"><Megaphone size={14} />{announcementLabel(item.category)}{item.isPinned ? <i>· سنجاق‌شده</i> : null}</span>
          <h3><Link href={`/announcements#announcement-${item.id}`}>{item.title}</Link></h3>
          <p>{item.excerpt || item.body.slice(0, 150)}</p>
          <div className="news-card-bottom"><time>{item.publishedAt ? formatTehranDate(item.publishedAt) : ""}</time><Link href={`/announcements#announcement-${item.id}`} aria-label={`ادامه ${item.title}`}><ArrowLeft size={16} /></Link></div>
        </article>)}</div> : <div className="empty-inline"><Megaphone size={18} /><span>هنوز خبر یا اطلاعیه‌ای برای انتشار ثبت نشده است.</span></div>}
      </div>
    </section>

    <section className="section culture-section" id="culture">
      <div className="container">
        <SectionHeading eyebrow="همراهی و فرهنگ" title="زمینه‌های فعالیت فرهنگی" description="این بخش برای معرفی برنامه‌ها و فعالیت‌های فرهنگی مجموعه در نظر گرفته شده است؛ گزارش‌های واقعی، پس از ثبت و تأیید مدیران منتشر می‌شوند." />
        <div className="culture-cards">
          <Link href="/culture#education" className="culture-card"><span className="culture-icon"><Sparkles size={21} /></span><span className="culture-index">۰۱</span><h3>آموزش و معارف</h3><p>معرفی محتواها و برنامه‌های آموزشی مرتبط با مناسبت‌ها.</p><span className="culture-arrow"><ArrowLeft size={16} /></span></Link>
          <Link href="/culture#ceremony" className="culture-card"><span className="culture-icon"><Mic2 size={21} /></span><span className="culture-index">۰۲</span><h3>آیین‌ها و مناسبت‌ها</h3><p>بازتاب برنامه‌های مذهبی و مجالس ثبت‌شده در تقویم.</p><span className="culture-arrow"><ArrowLeft size={16} /></span></Link>
          <Link href="/culture#community" className="culture-card"><span className="culture-icon"><UsersRound size={21} /></span><span className="culture-index">۰۳</span><h3>همدلی و خدمت</h3><p>معرفی فعالیت‌های اجتماعی و مشارکت‌های مردمی با گزارش روشن.</p><span className="culture-arrow"><ArrowLeft size={16} /></span></Link>
        </div>
      </div>
    </section>

    <section className="section gallery-section" id="gallery">
      <div className="container">
        <SectionHeading eyebrow="یادگارهای تصویری" title="گالری حسینیه" description="تصاویر و رسانه‌ها تنها پس از بارگذاری و تأیید مدیران در آرشیو عمومی قرار می‌گیرند." action={<Link href="/gallery" className="text-link">ورود به گالری <ArrowLeft size={16} /></Link>} />
        {images.length ? <div className="home-gallery-grid">{images.map((image, index) => <Link key={image.id} href="/gallery" className={`home-gallery-item gallery-item-${index}`}>
          <Image src={image.fileUrl} alt={image.title} width={800} height={600} unoptimized={/^https:\/\//.test(image.fileUrl)} /><span><strong>{image.title}</strong><small>{image.description}</small></span>
        </Link>)}</div> : <div className="gallery-empty-panel"><div className="gallery-empty-icon"><Camera size={22} /></div><div><strong>گالری در حال شکل‌گیری است</strong><p>هنوز تصویری برای آرشیو عمومی ثبت نشده. نشان مجموعه در بخش معرفی حفظ شده است.</p></div><Link href="/archive">مشاهده آرشیو <ArrowLeft size={15} /></Link></div>}
      </div>
    </section>

    <section className="donation-callout-section">
      <div className="container donation-callout">
        <div className="donation-callout-icon"><HeartHandshake size={27} /></div>
        <div className="donation-callout-copy"><span className="section-eyebrow"><i />نذورات و مشارکت</span><h2>گزارش روشن، اعتماد پایدار</h2><p>{donations.count > 0 ? `در حال حاضر ${new Intl.NumberFormat("fa-IR").format(donations.count)} ردیف گزارش تأییدشده در دفتر نذورات منتشر شده است.` : "هنوز گزارشی از نذورات برای انتشار ثبت نشده است. هیچ مبلغ، شماره‌حساب یا اطلاعات مالی تأییدنشده‌ای در این پایگاه درج نمی‌شود."}</p></div>
        <div className="donation-callout-actions"><Link href="/donations" className="button button-gold">گزارش و راهنمای مشارکت <ArrowLeft size={16} /></Link><span><ShieldCheck size={14} /> ثبت درخواست نذر، پرداخت آنلاین نیست</span></div>
      </div>
    </section>

    <section className="section final-cta-section">
      <div className="container final-cta"><div><span className="section-eyebrow"><i />در ارتباط باشیم</span><h2>پرسش، پیشنهاد یا تمایل به همکاری دارید؟</h2><p>پیام خود را بفرستید تا مدیران مجموعه پس از بررسی با شما تماس بگیرند.</p></div><Link href="/contact" className="button button-dark">تماس با حسینیه <ArrowLeft size={17} /></Link><span className="cta-ornament" aria-hidden="true">۞</span></div>
    </section>
  </>;
}
