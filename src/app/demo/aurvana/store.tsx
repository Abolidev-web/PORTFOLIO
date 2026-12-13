"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, AudioLines, BatteryCharging, Bluetooth,
  Check, Globe, HeadphoneOff, Menu, ShieldCheck, ShoppingBag, Truck, X,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cx, formatNumber } from "@/lib/utils";
import { CartDrawer } from "./cart-drawer";
import { ProductDetails } from "./details";
import {
  emptyBasket, finishes, finishNames, maxQuantity, orderSummary, photo, price, restoreBasket,
  unitPrice, withQuantity, type Basket,
} from "./product";
import { ProductGallery, SoundPreview } from "./product-media";
import styles from "./aurvana.module.css";

const sections = [
  { id: "overview", fa: "معرفی", en: "Overview" },
  { id: "features", fa: "ویژگی‌ها", en: "Features" },
  { id: "specs", fa: "مشخصات فنی", en: "Tech specs" },
  { id: "faq", fa: "پرسش‌ها", en: "FAQ" },
];

function Header({ count, active, onOpen }: { count: number; active: string; onOpen: () => void }) {
  const { locale, toggleLocale } = useApp();
  const fa = locale === "fa";
  const Diagonal = fa ? ArrowUpLeft : ArrowUpRight;
  const [menu, setMenu] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <header
      className={styles.header}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false); }}
      onKeyDown={(event) => {
        if (menu && event.key === "Escape") {
          setMenu(false);
          trigger.current?.focus();
        }
      }}
    >
      <div className={cx(styles.wrap, styles.headerRow)}>
        <a className={styles.brand} href="#overview" onClick={() => setMenu(false)}>
          <span dir="ltr">AURVANA</span><small>{fa ? "دمو" : "Demo"}</small>
        </a>
        <button
          ref={trigger}
          className={cx(styles.iconButton, styles.menuButton)}
          aria-label={fa ? "منو" : "Menu"}
          aria-expanded={menu}
          aria-controls="store-nav"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav id="store-nav" aria-label={fa ? "فروشگاه" : "Store"} className={styles.nav} data-open={menu} onClick={() => setMenu(false)}>
          {sections.map(({ id, ...name }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>{name[locale]}</a>
          ))}
          <Link href="/work" className={styles.exit}>{fa ? "نمونه‌کارها" : "Portfolio"}<Diagonal size={15} /></Link>
        </nav>
        <div className={styles.actions}>
          <button onClick={toggleLocale} lang={fa ? "en" : "fa"} aria-label={fa ? "EN · English" : "فارسی"}>
            <Globe size={18} />{fa ? "EN" : "فارسی"}
          </button>
          <button
            className={styles.bag}
            onClick={() => { setMenu(false); onOpen(); }}
            aria-haspopup="dialog"
            aria-label={`${fa ? "سبد خرید" : "Cart"}: ${formatNumber(count, locale)}`}
          >
            <ShoppingBag size={23} /><span>{formatNumber(count, locale)}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

const sessionKey = "syed.aurvana.v1";

export function AurvanaStore() {
  const { locale } = useApp();
  const fa = locale === "fa";
  const Arrow = fa ? ArrowLeft : ArrowRight;
  const [basket, setBasket] = useState(emptyBasket);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("overview");
  const [sticky, setSticky] = useState(false);
  const purchase = useRef<HTMLDivElement>(null);
  const { finish, quantities } = basket;
  const full = quantities[finish] === maxQuantity;
  const color = finishNames[finish][locale];
  const amount = price(unitPrice, locale);

  useEffect(() => {
    // Keep the same basket when a static locale switch reloads the page. Never store checkout details.
    const frame = requestAnimationFrame(() => {
      try {
        setBasket(restoreBasket(sessionStorage.getItem(sessionKey)));
      } catch { /* Session storage may be disabled. */ }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function update(next: Basket) {
    setBasket(next);
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify(next));
    } catch { /* The in-memory cart still works. */ }
  }

  useEffect(() => {
    const anchors = sections.map(({ id }) => document.getElementById(id)!);
    function syncScroll() {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const current = anchors.findLast((section) => section.getBoundingClientRect().top <= 115);
      setActive(atEnd ? "faq" : current?.id ?? "overview");
      setSticky((purchase.current?.getBoundingClientRect().bottom ?? Infinity) < 64);
    }
    const frame = requestAnimationFrame(syncScroll);
    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);
    };
  }, []);

  const highlights = [
    { icon: AudioLines, name: fa ? "صدای Hi-Res" : "Hi-Res Audio", detail: fa ? "جزئیات هر نت، بدون افت کیفیت" : "Lossless clarity, every detail" },
    { icon: BatteryCharging, name: fa ? "تا ۶۰ ساعت پخش" : "60-hour battery", detail: fa ? "چند روز موسیقی با یک شارژ" : "Days of music on one charge" },
    { icon: Bluetooth, name: fa ? "بلوتوث ۵٫۳" : "Bluetooth 5.3", detail: fa ? "اتصال هم‌زمان به دو دستگاه" : "Pair two devices at once" },
    { icon: HeadphoneOff, name: fa ? "حذف نویز تطبیقی" : "Adaptive ANC", detail: fa ? "کاهش خودکار صدای محیط" : "Tunes out background noise" },
  ];
  const buy = (
    <button
      className={styles.primary}
      aria-haspopup="dialog"
      onClick={() => {
        if (!full) update(withQuantity(basket, finish, quantities[finish] + 1));
        setOpen(true);
      }}
    >
      {full ? (fa ? "مشاهده سبد خرید" : "View cart") : (fa ? "افزودن به سبد خرید" : "Add to cart")}<Arrow />
    </button>
  );

  return (
    <div className={styles.store}>
      <Header count={orderSummary(basket).count} active={active} onOpen={() => setOpen(true)} />
      <main id="main-content">
        <section className={cx(styles.wrap, styles.hero)} id="overview" aria-labelledby="hero-title">
          <div className={styles.intro}>
            <p className={styles.eyebrow}>{fa ? "تازه رسیده" : "New release"}</p>
            <h1 id="hero-title">
              {fa ? <>فقط تو <span>و موسیقی</span></> : <>Sound <br />without <span>compromise</span></>}
            </h1>
            <p className={styles.lead}>
              {fa ? "هیاهوی شهر را پشت سر بگذار. با حذف هوشمند صدای اطراف، هر نت را با تمام جزئیات بشنو." : "Leave the city behind. Hear every layer of your music with adaptive noise cancellation."}
            </p>
            <SoundPreview />
          </div>
          <ProductGallery finish={finish} />
          <div className={styles.purchase} ref={purchase}>
            <div className={styles.productTitle}>
              <p className={styles.eyebrow}>Aurvana One</p>
              <h2>{fa ? "هدفون بی‌سیم" : "Wireless Headphones"}</h2>
            </div>
            <ul className={styles.highlights}>
              {highlights.map(({ icon: Icon, name, detail }) => (
                <li key={name}>
                  <span><Icon size={20} /></span>
                  <div>{name}<small>{detail}</small></div>
                </li>
              ))}
            </ul>
            <div className={styles.finishes} role="radiogroup" aria-label={fa ? "انتخاب رنگ" : "Choose a finish"}>
              <p>{fa ? "رنگ" : "Finish"}<strong>{color}</strong></p>
              <div>
                {finishes.map((value) => (
                  <label key={value} title={finishNames[value][locale]}>
                    <input type="radio" name="finish" value={value} aria-label={finishNames[value][locale]} checked={finish === value} onChange={() => update({ ...basket, finish: value })} />
                    <span data-finish={value}>{finish === value && <Check size={15} strokeWidth={2.4} />}</span>
                  </label>
                ))}
              </div>
            </div>
            <p className={styles.price}>{amount}</p>
            {buy}
            <div className={styles.perks}>
              <span><ShieldCheck />{fa ? "۲ سال ضمانت" : "2-year warranty"}</span>
              <span><Truck />{fa ? "ارسال رایگان" : "Free shipping"}</span>
            </div>
          </div>
        </section>
        <ProductDetails />
      </main>
      {sticky && (
        <aside className={styles.sticky} aria-label={fa ? "خرید سریع" : "Quick purchase"}>
          <div className={styles.wrap}>
            <a href="#gallery">
              <img src={photo(finish)} alt="" />
              <span>Aurvana One <small>{color}</small></span>
              <span className="sr-only">{fa ? "تغییر رنگ" : "Change finish"}</span>
            </a>
            <strong>{amount}</strong>
            {buy}
          </div>
        </aside>
      )}
      {open && <CartDrawer basket={basket} onChange={update} onDismiss={() => setOpen(false)} />}
    </div>
  );
}
