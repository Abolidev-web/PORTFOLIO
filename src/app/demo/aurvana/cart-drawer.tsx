import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, MapPin, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { formatNumber } from "@/lib/utils";
import { Modal } from "./modal";
import {
  emptyBasket, expressFee, finishNames, maxQuantity, orderSummary, photo, price, withQuantity,
  type Basket, type Delivery,
} from "./product";
import styles from "./aurvana.module.css";

type Step = "cart" | "delivery" | "review" | "success";

export function CartDrawer({ basket, onChange, onDismiss }: {
  basket: Basket;
  onChange: (next: Basket) => void;
  onDismiss: () => void;
}) {
  const { locale } = useApp();
  const fa = locale === "fa";
  const Back = fa ? ArrowRight : ArrowLeft;
  const Forward = fa ? ArrowLeft : ArrowRight;
  const heading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState<Step>("cart");
  const [address, setAddress] = useState(0);
  const [delivery, setDelivery] = useState<Delivery>("standard");
  const { items, count, subtotal, shipping, total } = orderSummary(basket, delivery);
  const money = (amount: number) => price(amount, locale);
  const free = fa ? "رایگان" : "Free";
  const titles = {
    cart: fa ? "سبد خرید" : "Your cart",
    delivery: fa ? "نشانی و ارسال" : "Delivery",
    review: fa ? "بررسی سفارش" : "Review order",
    success: fa ? "خرید آزمایشی" : "Demo checkout",
  };
  const addresses = fa ? ["خانه · خیابان نغمه، پلاک ۱۲", "محل کار · میدان صدا، پلاک ۸"] : ["Home · 12 Melody Lane", "Office · 8 Sound Square"];
  const methods = {
    standard: { name: fa ? "ارسال عادی" : "Standard delivery", time: fa ? "۳ تا ۵ روز کاری" : "3–5 business days" },
    express: { name: fa ? "ارسال سریع" : "Express delivery", time: fa ? "۱ تا ۲ روز کاری" : "1–2 business days" },
  };

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest("dialog")?.scrollTo(0, 0);
  }, [step]);

  return (
    <Modal label={titles[step]} className={styles.drawer} onDismiss={onDismiss}>
      <div className={styles.drawerContent}>
        <div className={styles.drawerHeader}>
          {(step === "delivery" || step === "review") && (
            <button className={styles.iconButton} aria-label={fa ? "بازگشت" : "Back"} onClick={() => setStep(step === "review" ? "delivery" : "cart")}><Back /></button>
          )}
          <h2 tabIndex={-1} ref={heading}>{titles[step]}</h2>
          <button className={styles.iconButton} aria-label={fa ? "بستن" : "Close"} onClick={onDismiss}><X /></button>
        </div>

        {step === "success" || count === 0 ? (
          <div className={styles.result}>
            {step === "success" ? (
              <>
                <Check size={42} />
                <h3>{fa ? "خرید آزمایشی کامل شد" : "Demo checkout complete"}</h3>
                <p>{fa ? "هیچ مبلغی پرداخت نشد و سفارش واقعی ثبت نشد." : "No payment was taken and no real order was placed."}</p>
                <Link href="/#contact" className={styles.primary}>{fa ? "درخواست طراحی فروشگاه مشابه" : "Discuss a similar store"}<Forward /></Link>
              </>
            ) : (
              <>
                <ShoppingBag size={42} />
                <h3>{fa ? "سبد خرید خالی است" : "Your cart is empty"}</h3>
                <p>{fa ? "رنگ دلخواهتان را انتخاب کنید و هدفون را به سبد اضافه کنید." : "Pick a finish and add your headphones to the cart."}</p>
              </>
            )}
            <a href="#overview" onClick={onDismiss}>{fa ? "بازگشت به فروشگاه" : "Back to the store"}</a>
          </div>
        ) : (
          <>
            <div className={styles.cartBody}>
              <ol className={styles.steps}>
                {(["cart", "delivery", "review"] as const).map((key) => (
                  <li key={key} aria-current={step === key ? "step" : undefined}>{titles[key]}</li>
                ))}
              </ol>
              {step === "delivery" ? (
                <>
                  <fieldset className={styles.choices}>
                    <legend>{fa ? "نشانی نمونه" : "Sample address"}</legend>
                    {addresses.map((text, i) => (
                      <label key={text}>
                        <input type="radio" name="address" checked={address === i} onChange={() => setAddress(i)} />
                        {text}
                      </label>
                    ))}
                  </fieldset>
                  <fieldset className={styles.choices}>
                    <legend>{fa ? "روش ارسال" : "Delivery method"}</legend>
                    {(["standard", "express"] as const).map((method) => (
                      <label key={method}>
                        <input type="radio" name="delivery" checked={delivery === method} onChange={() => setDelivery(method)} />
                        <span>{methods[method].name}<small>{methods[method].time}</small></span>
                        <strong>{method === "express" ? money(expressFee) : free}</strong>
                      </label>
                    ))}
                  </fieldset>
                </>
              ) : (
                <ul className={styles.cartList}>
                  {items.map(({ finish, count: units, amount }) => {
                    const name = finishNames[finish][locale];
                    const setUnits = (value: number) => onChange(withQuantity(basket, finish, value));
                    return (
                      <li key={finish}>
                        <img src={photo(finish)} alt="" />
                        <div>
                          <h3 dir="ltr">Aurvana One</h3>
                          <small>{name}</small>
                          {step === "cart" ? (
                            <div className={styles.quantity} dir="ltr">
                              <button disabled={units === 1} aria-label={`${fa ? "کاهش تعداد" : "Decrease"} ${name}`} onClick={() => setUnits(units - 1)}><Minus size={14} /></button>
                              <span>{formatNumber(units, locale)}</span>
                              <button disabled={units === maxQuantity} aria-label={`${fa ? "افزایش تعداد" : "Increase"} ${name}`} onClick={() => setUnits(units + 1)}><Plus size={14} /></button>
                            </div>
                          ) : <small>{fa ? "تعداد: " : "Qty: "}{formatNumber(units, locale)}</small>}
                        </div>
                        <div className={styles.lineAmount}>
                          <strong>{money(amount)}</strong>
                          {step === "cart" && <button aria-label={`${fa ? "حذف" : "Remove"} ${name}`} onClick={() => setUnits(0)}><Trash2 size={17} /></button>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {step === "cart" ? (
                <button className={styles.continue} onClick={onDismiss}>{fa ? "ادامه خرید" : "Continue shopping"}</button>
              ) : step === "review" && (
                <div className={styles.destination}>
                  <p><MapPin size={17} />{addresses[address]}</p>
                  <p><Truck size={17} />{methods[delivery].name} · {methods[delivery].time}</p>
                </div>
              )}
            </div>
            <div className={styles.checkout}>
              <dl aria-live="polite" aria-atomic="true">
                <div><dt>{fa ? "جمع کالاها" : "Subtotal"} ({formatNumber(count, locale)})</dt><dd>{money(subtotal)}</dd></div>
                <div><dt>{methods[delivery].name}</dt><dd>{shipping ? money(shipping) : free}</dd></div>
                <div><dt>{fa ? "مبلغ کل" : "Total"}</dt><dd>{money(total)}</dd></div>
              </dl>
              <p>{fa ? "این خرید نمایشی است. سفارش و پرداخت واقعی انجام نمی‌شود." : "Demo only. No real orders or payments."}</p>
              {step === "review" ? (
                <button className={styles.primary} onClick={() => {
                  onChange({ ...emptyBasket, finish: basket.finish });
                  setStep("success");
                }}>
                  {fa ? "تأیید خرید آزمایشی" : "Confirm demo purchase"}<Check />
                </button>
              ) : (
                <button className={styles.primary} onClick={() => setStep(step === "cart" ? "delivery" : "review")}>
                  {step === "cart" ? (fa ? "تکمیل خرید" : "Checkout") : titles.review}<Forward />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
