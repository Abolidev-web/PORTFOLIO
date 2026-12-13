import { describe, expect, it } from "vitest";
import { emptyBasket, orderSummary, restoreBasket, withQuantity } from "@/app/demo/aurvana/product";
import { projectDemoHref } from "@/lib/project-summary";

describe("Aurvana concept store", () => {
  it("only attaches the demo to the matching sample, never a client project", () => {
    const project = { slug: "aurvana-commerce-concept", isSample: true };
    expect(projectDemoHref(project)).toBe("/demo/aurvana");
    expect(projectDemoHref({ ...project, isSample: false })).toBeNull();
    expect(projectDemoHref({ ...project, slug: "another-concept" })).toBeNull();
  });

  it("keeps finishes separate and charges express delivery once per non-empty order", () => {
    const first = withQuantity(emptyBasket, "black", 1);
    const second = withQuantity(first, "blue", 2);
    const cart = withQuantity(second, "black", 2);
    expect(orderSummary(cart)).toEqual({
      items: [{ finish: "black", count: 2, amount: 598 }, { finish: "blue", count: 2, amount: 598 }],
      count: 4, subtotal: 1196, shipping: 0, total: 1196,
    });
    expect(orderSummary(cart, "express").total).toBe(1208);
    const removed = withQuantity(cart, "blue", 0);
    expect(orderSummary(removed, "express")).toMatchObject({ count: 2, total: 610 });
    expect(orderSummary(emptyBasket, "express")).toMatchObject({ count: 0, items: [], total: 0 });
  });

  it("restores only known finishes and bounded whole quantities from the browser session", () => {
    const basket = withQuantity({ ...emptyBasket, finish: "bronze" }, "bronze", 2);
    expect(restoreBasket(JSON.stringify(basket))).toEqual(basket);
    expect(restoreBasket(null)).toEqual(emptyBasket);
    expect(restoreBasket("broken JSON")).toEqual(emptyBasket);
    const invalid = { finish: "red", quantities: { black: -2, blue: 1.5, bronze: 250, red: 2 }, total: 1 };
    expect(restoreBasket(JSON.stringify(invalid))).toEqual({ finish: "black", quantities: { black: 0, blue: 0, bronze: 9 } });
  });
});
