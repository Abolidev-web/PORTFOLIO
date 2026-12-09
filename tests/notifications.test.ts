import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { closeDatabase, getDb } from "@/lib/db/connection";
import { createOrder, getOrderById } from "@/lib/db/repositories";
import { buildCustomerReceipt, dispatchOrderNotifications, notificationConfiguration } from "@/lib/notifications/service";

const savedEnv = { ...process.env };
let tempDir = "";
let dbPath = "";

afterEach(() => {
  closeDatabase(dbPath);
  if (tempDir) fs.rmSync(tempDir, { recursive: true, force: true });
  for (const key of ["RESEND_API_KEY", "EMAIL_FROM", "NOTIFICATION_EMAIL", "KAVENEGAR_API_KEY", "NOTIFICATIONS_DRY_RUN"]) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
});

describe("notification adapters", () => {
  it("escapes user content in email HTML", () => {
    const order = createOrder({
      customerName: '<img src=x onerror="alert(1)">',
      email: "user@example.com",
      phone: "09123456789",
      projectType: "custom-development",
      budget: "40-80",
      description: "توضیح کامل درخواست برای بررسی خروجی ایمیل",
      locale: "fa",
    }, getDb(":memory:"));
    const receipt = buildCustomerReceipt(order, "fa");
    expect(receipt.html).not.toContain("<img");
    expect(receipt.html).toContain("&lt;img");
    expect(receipt.html).toContain(order.trackingCode);
  });

  it("marks providers ready from API keys while admin copy recipients remain optional", () => {
    delete process.env.RESEND_API_KEY;
    delete process.env.EMAIL_FROM;
    delete process.env.NOTIFICATION_EMAIL;
    delete process.env.KAVENEGAR_API_KEY;
    process.env.NOTIFICATIONS_DRY_RUN = "false";
    expect(notificationConfiguration()).toMatchObject({ email: false, sms: false, dryRun: false });

    process.env.RESEND_API_KEY = "re_test";
    process.env.EMAIL_FROM = "SYED <orders@example.com>";
    process.env.KAVENEGAR_API_KEY = "kvn_test";
    process.env.NOTIFICATIONS_DRY_RUN = "true";
    const config = notificationConfiguration();
    expect(config.email).toBe(true);
    expect(config.sms).toBe(true);
    expect(config.dryRun).toBe(true);
    expect(config.adminEmail).toBe(false);
  });

  it("supports safe dry-run and persists provider state without affecting order creation", async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "syed-notify-test-"));
    dbPath = path.join(tempDir, "notify.sqlite");
    const db = getDb(dbPath);
    const order = createOrder({
      customerName: "Dry Run",
      email: "dry@example.com",
      phone: "09123456789",
      projectType: "custom-development",
      budget: "40-80",
      description: "Testing provider dry-run recording after database persistence.",
      locale: "en",
    }, db);

    delete process.env.RESEND_API_KEY;
    delete process.env.KAVENEGAR_API_KEY;
    expect(await dispatchOrderNotifications(order.id, db)).toEqual({ email: "not_configured", sms: "not_configured" });

    process.env.RESEND_API_KEY = "test-key";
    process.env.EMAIL_FROM = "SYED <orders@example.com>";
    process.env.KAVENEGAR_API_KEY = "test-kavenegar";
    process.env.NOTIFICATION_MOBILE = "09120000000";
    process.env.NOTIFICATIONS_DRY_RUN = "true";
    expect(await dispatchOrderNotifications(order.id, db)).toEqual({ email: "dry_run", sms: "dry_run" });
    const updated = getOrderById(order.id, db);
    expect(updated?.emailStatus).toBe("dry_run");
    expect(updated?.smsStatus).toBe("dry_run");
  });
});
