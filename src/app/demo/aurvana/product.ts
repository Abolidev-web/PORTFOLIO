import type { Locale, LocalizedString } from "@/lib/db/types";
import { assetPath } from "@/lib/paths";

export const finishes = ["black", "blue", "bronze"] as const;
export type Finish = (typeof finishes)[number];
export const finishNames: Record<Finish, LocalizedString> = {
  black: { fa: "مشکی مات", en: "Matte Black" },
  blue: { fa: "آبی اقیانوسی", en: "Ocean Blue" },
  bronze: { fa: "شامپاینی", en: "Champagne" },
};

export function photo(finish: Finish, view: "hero" | "front" | "flat" = "hero") {
  return assetPath(`/images/aurvana/${finish}-${view}.webp`);
}

// All demo amounts are whole US dollars. No prices or delivery fees come from storage.
export const unitPrice = 299;
export const expressFee = 12;
export const maxQuantity = 9;
export type Delivery = "standard" | "express";
export type Basket = { finish: Finish; quantities: Record<Finish, number> };
export const emptyBasket: Basket = { finish: "black", quantities: { black: 0, blue: 0, bronze: 0 } };

export function price(amount: number, locale: Locale) {
  return locale === "fa"
    ? `${amount.toLocaleString("fa-IR")} دلار`
    : amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function quantity(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) ? Math.min(maxQuantity, Math.max(0, value)) : 0;
}

export function withQuantity(basket: Basket, finish: Finish, value: number): Basket {
  return { ...basket, quantities: { ...basket.quantities, [finish]: quantity(value) } };
}

export function restoreBasket(raw: string | null): Basket {
  if (!raw) return emptyBasket;
  try {
    const saved = JSON.parse(raw);
    return {
      finish: finishes.includes(saved?.finish) ? saved.finish : emptyBasket.finish,
      quantities: {
        black: quantity(saved?.quantities?.black),
        blue: quantity(saved?.quantities?.blue),
        bronze: quantity(saved?.quantities?.bronze),
      },
    };
  } catch {
    return emptyBasket;
  }
}

export function orderSummary({ quantities }: Basket, delivery: Delivery = "standard") {
  const items = finishes.filter((finish) => quantities[finish] > 0).map((finish) => ({
    finish,
    count: quantities[finish],
    amount: quantities[finish] * unitPrice,
  }));
  const count = items.reduce((sum, item) => sum + item.count, 0);
  const subtotal = count * unitPrice;
  const shipping = count && delivery === "express" ? expressFee : 0;
  return { items, count, subtotal, shipping, total: subtotal + shipping };
}
