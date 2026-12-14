import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { closeDatabase, getDb, type SqliteDatabase } from "@/lib/db/connection";
import {
  createOrder,
  findOrderForTracking,
  getHomeData,
  getOrderById,
  getOrderStats,
  listOrders,
  searchSite,
  updateOrder,
  updateSettings,
} from "@/lib/db/repositories";
import { deleteContent, saveContent, serializeContent } from "@/lib/db/content-admin";
import { consumeRateLimit } from "@/lib/security/rate-limit";

let tempDir: string;
let dbPath: string;
let db: SqliteDatabase;
let previousCommunityMode: string | undefined;

beforeEach(() => {
  previousCommunityMode = process.env.COMMUNITY_MODE;
  process.env.COMMUNITY_MODE = "false";
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "syed-db-test-"));
  dbPath = path.join(tempDir, "test.sqlite");
  db = getDb(dbPath);
});

afterEach(() => {
  closeDatabase(dbPath);
  fs.rmSync(tempDir, { recursive: true, force: true });
  if (previousCommunityMode === undefined) delete process.env.COMMUNITY_MODE;
  else process.env.COMMUNITY_MODE = previousCommunityMode;
});

describe("relational database and repositories", () => {
  it("runs schema and seeds honest sample-labelled content once", () => {
    const data = getHomeData(db);
    expect(data.settings.ownerNameFa).toBe("سید ابوالفضل");
    expect(data.services).toHaveLength(7);
    expect(data.projects).toHaveLength(6);
    expect(data.projects.every((project) => project.isSample)).toBe(true);
    expect(data.packages).toHaveLength(3);
    expect(data.packages.every((item) => item.isSample)).toBe(true);
    expect(data.testimonials.every((item) => item.isSample && item.rating === null)).toBe(true);
    expect(data.posts.every((post) => post.isSample)).toBe(true);

    db.prepare("DELETE FROM projects").run();
    closeDatabase(dbPath);
    db = getDb(dbPath);
    expect(serializeContent("projects", db)).toHaveLength(0);
  });

  it("updates the original sample prices once without recreating deleted plans", () => {
    const prices = () => getHomeData(db).packages.map((plan) => plan.price);
    const defaults = prices().slice(0, 2);
    expect(defaults).toEqual([
      { fa: "از ۱۰ میلیون", en: "From 10M" },
      { fa: "از ۲۰ میلیون", en: "From 20M" },
    ]);

    db.exec(`
      UPDATE settings SET value = '1' WHERE key = '__seed_version';
      UPDATE packages SET price_fa = 'از ۱۸ میلیون', price_en = 'From 18M' WHERE slug = 'launch';
      UPDATE packages SET price_fa = 'از ۳۵ میلیون', price_en = 'From 35M' WHERE slug = 'signature';
      DELETE FROM packages WHERE slug = 'bespoke';
    `);
    closeDatabase(dbPath);
    db = getDb(dbPath);
    expect(prices()).toEqual(defaults);

    db.exec("UPDATE packages SET price_fa = 'از ۱۸ میلیون', price_en = 'From 18M' WHERE slug = 'launch'");
    closeDatabase(dbPath);
    db = getDb(dbPath);
    expect(prices()[0].en).toBe("From 18M");
  });

  it("leaves custom and non-sample prices alone when upgrading", () => {
    db.exec(`
      UPDATE settings SET value = '1' WHERE key = '__seed_version';
      UPDATE packages SET price_fa = 'توافقی', price_en = 'From 18M' WHERE slug = 'launch';
      UPDATE packages SET price_fa = 'از ۳۵ میلیون', price_en = 'From 35M', is_sample = 0 WHERE slug = 'signature';
    `);
    const before = getHomeData(db).packages;
    closeDatabase(dbPath);
    db = getDb(dbPath);
    expect(getHomeData(db).packages).toEqual(before);
  });

  it("persists settings without overwriting on reopen", () => {
    updateSettings({ email: "owner@example.com", portraitUrl: "/api/media/pub-123.png" }, db);
    closeDatabase(dbPath);
    db = getDb(dbPath);
    const settings = getHomeData(db).settings;
    expect(settings.email).toBe("owner@example.com");
    expect(settings.portraitUrl).toBe("/api/media/pub-123.png");
  });

  it("creates an order transactionally, tracks it privately and records status history", () => {
    const order = createOrder(
      {
        customerName: "مراجع آزمایشی",
        email: "Client@Example.com",
        phone: "09123456789",
        projectType: "corporate-websites",
        packageSlug: "signature",
        budget: "20-40",
        description: "این یک درخواست آزمایشی برای بررسی ثبت تراکنش و پیگیری امن است.",
        locale: "fa",
      },
      db,
    );
    expect(order.trackingCode).toMatch(/^SYD-\d{4}-[A-Z0-9]{6}$/);
    expect(order.email).toBe("client@example.com");
    expect(order.events).toHaveLength(1);

    expect(findOrderForTracking(order.trackingCode, "wrong@example.com", db)).toBeNull();
    expect(findOrderForTracking(order.trackingCode.toLowerCase(), "+98 912 345 6789", db)?.id).toBe(order.id);
    expect(findOrderForTracking(order.trackingCode, "۰۹۱۲۳۴۵۶۷۸۹", db)?.id).toBe(order.id);
    expect(findOrderForTracking(order.trackingCode, "CLIENT@example.com", db)?.id).toBe(order.id);

    const updated = updateOrder(order.id, { status: "reviewing", publicNote: "در حال بررسی دامنه", adminNotes: "تماس" }, "admin", db);
    expect(updated?.status).toBe("reviewing");
    expect(updated?.events).toHaveLength(2);
    expect(findOrderForTracking(order.trackingCode, order.email, db)?.events).toHaveLength(2);
    expect(listOrders({ status: "reviewing", query: order.trackingCode.slice(-6) }, db)).toHaveLength(1);
    expect(getOrderById(order.id, db)?.adminNotes).toBe("تماس");
    expect(getOrderStats(db).byStatus.reviewing).toBe(1);
  });

  it("supports full content CRUD and bilingual search", () => {
    const id = saveContent(
      "projects",
      {
        slug: "verified-case-study",
        category: "custom",
        titleFa: "پروژه تأییدشده",
        titleEn: "Verified Case Study",
        summaryFa: "خلاصه قابل جست‌وجوی پروژه",
        summaryEn: "Searchable verified summary",
        descriptionFa: "",
        descriptionEn: "",
        challengeFa: "",
        challengeEn: "",
        solutionFa: "",
        solutionEn: "",
        imageUrl: "/images/projects/orbit-custom-concept.jpg",
        year: "2026",
        tags: "TypeScript, API",
        featuresFa: "مورد اول\nمورد دوم",
        featuresEn: "First\nSecond",
        stack: "Next.js, SQLite",
        isSample: false,
        isFeatured: true,
        isPublished: true,
        sortOrder: 9,
      },
      undefined,
      db,
    );
    expect(searchSite("تأییدشده", "fa", db)[0]?.isSample).toBe(false);
    expect(searchSite("Verified", "en", db)[0]?.title).toBe("Verified Case Study");
    saveContent("projects", {
      ...serializeContent("projects", db).find((item) => item.id === id),
      titleEn: "Updated Case Study",
    }, id, db);
    expect(searchSite("Updated", "en", db)[0]?.title).toBe("Updated Case Study");
    deleteContent("projects", id, db);
    expect(searchSite("Updated", "en", db)).toHaveLength(0);
  });

  it("enforces rate-limit windows", () => {
    const results = Array.from({ length: 4 }, () => consumeRateLimit("test:ip", 3, 60, db));
    expect(results.slice(0, 3).every((result) => result.allowed)).toBe(true);
    expect(results[3].allowed).toBe(false);
    expect(results[3].retryAfterSeconds).toBeGreaterThan(0);
  });
});
