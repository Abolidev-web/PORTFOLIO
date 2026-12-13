import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { closeDatabase, getDb } from "@/lib/db/connection";
import { defaultSettings } from "@/lib/db/seed";
import { budgetLabel, budgetSlugs } from "@/lib/i18n/dictionaries";
import { assertSameOrigin } from "@/lib/security/request";
import { detectAllowedFile, readUploadFile, storeUploadedFile } from "@/lib/security/uploads";
import { orderInputSchema, settingsSchema, trackingSchema } from "@/lib/validation";

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) {
    closeDatabase(path.join(dir, "db.sqlite"));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("input, CSRF and file-signature security", () => {
  it("validates order fields and normalises Persian digits", () => {
    const parsed = orderInputSchema.parse({
      customerName: "کاربر تست",
      email: "TEST@EXAMPLE.COM",
      phone: "۰۹۱۲ ۳۴۵ ۶۷۸۹",
      projectType: "personal-websites",
      budget: "undecided",
      description: "توضیح کامل و معتبر برای بررسی پروژه آزمایشی",
      consent: true,
    });
    expect(parsed.email).toBe("test@example.com");
    expect(parsed.phone).toBe("0912 345 6789");
    expect(orderInputSchema.safeParse({ ...parsed, description: "کوتاه" }).success).toBe(false);
    expect(orderInputSchema.safeParse({ ...parsed, consent: false }).success).toBe(false);
    expect(trackingSchema.safeParse({ code: "syd-2026-ABC234", contact: "test@example.com" }).success).toBe(true);
  });

  it("accepts and translates the current and previously offered budget ranges", () => {
    for (const slug of [...budgetSlugs, "under-20", "40-80", "80-plus"]) {
      expect(orderInputSchema.shape.budget.parse(slug)).toBe(slug);
      expect(budgetLabel(slug, "fa")).not.toBe(slug);
      expect(budgetLabel(slug, "en")).not.toBe(slug);
    }
    expect(budgetLabel(budgetSlugs[0], "fa")).toBe("تا ۱۰ میلیون تومان");
    expect(budgetLabel("under-20", "en")).toBe("Under 20M Toman");
  });

  it("blocks unsafe media paths and control characters in settings", () => {
    expect(settingsSchema.safeParse(defaultSettings).success).toBe(true);
    expect(settingsSchema.safeParse({ ...defaultSettings, portraitUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...defaultSettings, portraitUrl: "/images/../../.env" }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...defaultSettings, brandName: "SYED\u0000" }).success).toBe(false);
  });

  it("accepts a plain Rubika ID or an empty value, not a URL or path", () => {
    const parse = (rubikaId: string) => settingsSchema.safeParse({ ...defaultSettings, rubikaId });
    expect(parse("Example_1").success).toBe(true);
    expect(parse("").success).toBe(true);
    expect(parse("https://example.com/user").success).toBe(false);
    expect(parse("../user").success).toBe(false);
  });

  it("checks magic bytes instead of trusting extension or MIME", async () => {
    const png = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.alloc(32, 1),
    ]);
    expect(detectAllowedFile("avatar.png", "image/png", png, "portrait").mime).toBe("image/png");
    expect(() => detectAllowedFile("evil.png", "image/png", Buffer.from("<script>alert(1)</script>"), "portrait")).toThrow();
    expect(() => detectAllowedFile("fake.pdf", "application/pdf", Buffer.from("MZ executable"), "order")).toThrow();

    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "syed-upload-test-"));
    dirs.push(dir);
    const previousDir = process.env.UPLOAD_DIR;
    process.env.UPLOAD_DIR = path.join(dir, "uploads");
    const db = getDb(path.join(dir, "db.sqlite"));
    const saved = await storeUploadedFile(new File([png], "../../avatar.png", { type: "image/png" }), "portrait", db);
    expect(saved.url).toMatch(/^\/api\/media\/pub-[a-f0-9-]{36}\.png$/);
    expect(readUploadFile(saved.url!.split("/").pop()!)?.subarray(0, 4).toString("hex")).toBe("89504e47");
    if (previousDir === undefined) delete process.env.UPLOAD_DIR;
    else process.env.UPLOAD_DIR = previousDir;
  });

  it("accepts same-origin requests and rejects cross-site origins", () => {
    expect(() =>
      assertSameOrigin(
        new Request("https://portfolio.example/api/orders", {
          method: "POST",
          headers: { origin: "https://portfolio.example", host: "portfolio.example" },
        }),
      ),
    ).not.toThrow();
    expect(() =>
      assertSameOrigin(
        new Request("https://portfolio.example/api/orders", {
          method: "POST",
          headers: { origin: "https://attacker.example", host: "portfolio.example" },
        }),
      ),
    ).toThrow();
    expect(() =>
      assertSameOrigin(
        new Request("https://portfolio.example/api/orders", {
          method: "POST",
          headers: { "sec-fetch-site": "cross-site", host: "portfolio.example" },
        }),
      ),
    ).toThrow();
  });
});
