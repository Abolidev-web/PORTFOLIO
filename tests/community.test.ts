import Database from "better-sqlite3";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { closeDatabase, getDb, refreshDailySnapshot, type SqliteDatabase } from "@/lib/db/connection";
import { canManageCollection, getCommunityRole } from "@/lib/community/permissions";
import { readJsonLimited } from "@/lib/community/request";
import { POST as recordPageView } from "@/app/api/community/views/route";
import {
  createCommunityRecord,
  getCommunityDashboard,
  listAdminCollection,
  listAnnouncements,
  listEvents,
  listPublicDonations,
  publicDonationSummary,
  recordCommunityView,
  searchCommunity,
  updateCommunityRecord,
} from "@/lib/community/repository";
import { collectionSchemas, pledgeInputSchema } from "@/lib/community/validation";

let tempDir: string;
let dbPath: string;
let db: SqliteDatabase;
let previousDatabasePath: string | undefined;
let previousUploadDir: string | undefined;
let previousCommunityMode: string | undefined;
let adminId: number;

beforeEach(() => {
  previousDatabasePath = process.env.DATABASE_PATH;
  previousUploadDir = process.env.UPLOAD_DIR;
  previousCommunityMode = process.env.COMMUNITY_MODE;
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "community-cms-test-"));
  dbPath = path.join(tempDir, "community.sqlite");
  process.env.DATABASE_PATH = dbPath;
  process.env.UPLOAD_DIR = path.join(tempDir, "uploads");
  process.env.COMMUNITY_MODE = "true";
  db = getDb();
  const result = db.prepare("INSERT INTO admins (email,name,password_hash) VALUES (?,?,?)").run("owner@example.test", "Test owner", "test-hash");
  adminId = Number(result.lastInsertRowid);
  db.prepare("INSERT INTO community_admin_roles (admin_id,role) VALUES (?,'owner')").run(adminId);
});

afterEach(() => {
  closeDatabase(dbPath);
  fs.rmSync(tempDir, { recursive: true, force: true });
  if (previousDatabasePath === undefined) delete process.env.DATABASE_PATH;
  else process.env.DATABASE_PATH = previousDatabasePath;
  if (previousUploadDir === undefined) delete process.env.UPLOAD_DIR;
  else process.env.UPLOAD_DIR = previousUploadDir;
  if (previousCommunityMode === undefined) delete process.env.COMMUNITY_MODE;
  else process.env.COMMUNITY_MODE = previousCommunityMode;
});

describe("community CMS content and privacy boundaries", () => {
  it("starts with no unverified events, announcements or financial records", () => {
    expect(listAnnouncements()).toEqual([]);
    expect(listEvents()).toEqual([]);
    expect(listPublicDonations()).toEqual([]);
    expect(publicDonationSummary()).toEqual({ count: 0, totalToman: 0 });
  });

  it("defaults to no legacy sample data when COMMUNITY_MODE is omitted", () => {
    const previousMode = process.env.COMMUNITY_MODE;
    const defaultPath = path.join(tempDir, "without-community-mode.sqlite");
    try {
      delete process.env.COMMUNITY_MODE;
      const defaultDb = getDb(defaultPath);
      expect(defaultDb.prepare("SELECT COUNT(*) AS count FROM services").get()).toEqual({ count: 0 });
      expect(defaultDb.prepare("SELECT COUNT(*) AS count FROM admins").get()).toEqual({ count: 0 });
    } finally {
      closeDatabase(defaultPath);
      if (previousMode === undefined) delete process.env.COMMUNITY_MODE;
      else process.env.COMMUNITY_MODE = previousMode;
    }
  });

  it("publishes only explicitly published announcements and events", () => {
    const announcementId = createCommunityRecord("announcements", {
      title: "اطلاعیه آزمایشی", excerpt: "خلاصه", body: "متن", category: "notice", status: "draft", isPinned: false,
    }, adminId);
    expect(listAnnouncements()).toHaveLength(0);
    expect(updateCommunityRecord("announcements", announcementId, { status: "published" })).toBe(true);
    expect(listAnnouncements()).toHaveLength(1);
    expect(listAnnouncements()[0]?.title).toBe("اطلاعیه آزمایشی");

    const eventId = createCommunityRecord("events", {
      title: "مراسم نمونه", summary: "خلاصه", details: "", startsAt: "2026-12-20T18:00", endsAt: "", location: "", eventKind: "مذهبی",
      livestreamUrl: "", streamStatus: "scheduled", status: "published",
    }, adminId);
    expect(listEvents()).toHaveLength(1);
    expect(listAdminCollection("events").find((event) => event.id === eventId)?.startsAt).toBe("2026-12-20T18:00");
  });

  it("keeps pledge amounts optional and requires secure live URLs", () => {
    const parsed = pledgeInputSchema.parse({ name: "مراجع تست", phone: "09123456789", amountToman: "", purpose: "نذر عام", message: "", consent: true });
    expect(parsed.amountToman).toBeNull();
    expect(pledgeInputSchema.safeParse({ name: "مراجع تست", phone: "۰۹۱۲۳۴۵۶۷۸۹", amountToman: "", purpose: "نذر عام", consent: true }).success).toBe(true);
    expect(pledgeInputSchema.safeParse({ name: "مراجع تست", phone: "", amountToman: "", purpose: "نذر عام", consent: true }).success).toBe(false);
    expect(collectionSchemas.events.safeParse({
      title: "پخش", startsAt: "2026-12-20T18:00", livestreamUrl: "http://insecure.example/live", streamStatus: "live", status: "published",
    }).success).toBe(false);
    expect(collectionSchemas.events.safeParse({ title: "تاریخ نامعتبر", startsAt: "2026-02-30T18:00", status: "published" }).success).toBe(false);
    expect(collectionSchemas.donations.safeParse({ amountToman: 5000, purpose: "نذر نمونه", receivedAt: "2026-02-30", status: "verified" }).success).toBe(false);
  });

  it("aggregates only public verified donations and stores page views without visitor IDs", () => {
    createCommunityRecord("donations", { amountToman: 250000, purpose: "هزینه‌ی ثبت‌شده", receivedAt: "2026-12-14", publicNote: "", status: "verified" }, adminId);
    createCommunityRecord("donations", { amountToman: 900000, purpose: "پیش‌نویس مالی", receivedAt: "2026-12-14", publicNote: "", status: "hidden" }, adminId);
    expect(publicDonationSummary()).toEqual({ count: 1, totalToman: 250000 });
    expect(listPublicDonations()).toHaveLength(1);

    const today = new Date().toISOString().slice(0, 10);
    recordCommunityView("/about", today);
    recordCommunityView("/about", today);
    const view = db.prepare("SELECT day,path,views FROM community_page_views").get() as { day: string; path: string; views: number };
    expect(view).toEqual({ day: today, path: "/about", views: 2 });
    const viewColumns = db.prepare("PRAGMA table_info(community_page_views)").all() as Array<{ name: string }>;
    expect(viewColumns.some((column) => /ip|user|visitor/i.test(column.name))).toBe(false);
    expect(getCommunityDashboard().totalViews).toBe(2);
  });

  it("searches only published records", () => {
    createCommunityRecord("announcements", { title: "جست‌وجوی پنهان", excerpt: "", body: "", category: "announcement", status: "draft", isPinned: false }, adminId);
    expect(searchCommunity("پنهان")).toHaveLength(0);
    const id = Number((db.prepare("SELECT id FROM community_announcements").get() as { id: number }).id);
    updateCommunityRecord("announcements", id, { status: "published" });
    expect(searchCommunity("پنهان")).toHaveLength(1);
  });

  it("enforces the community role matrix and fails closed for unassigned admins", () => {
    expect(getCommunityRole(adminId)).toBe("owner");
    expect(canManageCollection("owner", "donations", "write")).toBe(true);
    expect(canManageCollection("editor", "announcements", "read")).toBe(true);
    expect(canManageCollection("editor", "messages", "write")).toBe(true);
    expect(canManageCollection("editor", "donations", "read")).toBe(false);
    expect(canManageCollection("media", "media", "write")).toBe(true);
    expect(canManageCollection("viewer", "messages", "read")).toBe(false);
    const row = db.prepare("INSERT INTO admins (email,name,password_hash) VALUES (?,?,?)").run("unassigned@example.test", "Unassigned", "test-hash");
    expect(getCommunityRole(Number(row.lastInsertRowid))).toBe("viewer");
  });

  it("limits streamed JSON bodies, rejects malformed JSON and preserves Persian UTF-8", async () => {
    const request = new Request("https://example.test/api/community/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: "پیام فارسی" }),
    });
    await expect(readJsonLimited(request, 128)).resolves.toEqual({ message: "پیام فارسی" });
    await expect(readJsonLimited(new Request("https://example.test", { method: "POST", body: "{\"long\":\"1234567890\"}" }), 8))
      .rejects.toMatchObject({ status: 413, code: "PAYLOAD_TOO_LARGE" });
    await expect(readJsonLimited(new Request("https://example.test", { method: "POST", body: "{" }), 16))
      .rejects.toMatchObject({ status: 400, code: "INVALID_JSON" });
  });

  it("accepts live-page views, rejects private paths and bounds the input body", async () => {
    const allowed = await recordPageView(new Request("https://example.test/api/community/views", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ path: "/live?source=header" }),
    }));
    expect(allowed.status).toBe(202);
    expect(db.prepare("SELECT views FROM community_page_views WHERE path='/live'").get()).toEqual({ views: 1 });

    const denied = await recordPageView(new Request("https://example.test/api/community/views", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ path: "/admin/messages" }),
    }));
    expect(denied.status).toBe(400);
    const malformed = await recordPageView(new Request("https://example.test/api/community/views", {
      method: "POST", headers: { "content-type": "application/json" }, body: "null",
    }));
    expect(malformed.status).toBe(400);
  });

  it("refreshes a private, current SQLite snapshot after setup changes", () => {
    db.prepare("INSERT INTO community_settings (key,value) VALUES ('contactEmail','owner@example.test')").run();
    refreshDailySnapshot(db);
    const today = new Date().toISOString().slice(0, 10);
    const snapshotPath = path.join(tempDir, "backups", `community-${today}.sqlite`);
    expect(fs.existsSync(snapshotPath)).toBe(true);
    expect(fs.statSync(snapshotPath).mode & 0o777).toBe(0o600);
    const snapshot = new Database(snapshotPath, { readonly: true, fileMustExist: true });
    expect(snapshot.prepare("SELECT value FROM community_settings WHERE key='contactEmail'").get()).toEqual({ value: "owner@example.test" });
    snapshot.close();
  });
});
