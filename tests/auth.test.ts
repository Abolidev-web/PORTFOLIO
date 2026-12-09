import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { closeDatabase, getDb, type SqliteDatabase } from "@/lib/db/connection";
import {
  authenticateAdmin,
  createAdminAccount,
  issueSession,
  revokeSession,
  verifySession,
} from "@/lib/security/auth";

let tempDir: string;
let dbPath: string;
let db: SqliteDatabase;
const previousSecret = process.env.SESSION_SECRET;

beforeEach(() => {
  process.env.SESSION_SECRET = "test-session-secret-with-at-least-32-characters-long";
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "syed-auth-test-"));
  dbPath = path.join(tempDir, "auth.sqlite");
  db = getDb(dbPath);
});

afterEach(() => {
  closeDatabase(dbPath);
  fs.rmSync(tempDir, { recursive: true, force: true });
  if (previousSecret === undefined) delete process.env.SESSION_SECRET;
  else process.env.SESSION_SECRET = previousSecret;
});

describe("revocable admin sessions", () => {
  it("authenticates an admin, verifies a DB-backed JWT and revokes it", async () => {
    const admin = await createAdminAccount("Owner@Example.com", "Owner", "SecurePassword2026!", db);
    expect(admin.email).toBe("owner@example.com");
    expect(await authenticateAdmin("owner@example.com", "wrong-password", db)).toBeNull();
    expect(await authenticateAdmin("missing@example.com", "SecurePassword2026!", db)).toBeNull();
    const authenticated = await authenticateAdmin("OWNER@example.com", "SecurePassword2026!", db);
    expect(authenticated?.id).toBe(admin.id);

    const session = await issueSession(admin, { userAgent: "vitest", ipHash: "hash" }, db);
    expect((await verifySession(session.token, db))?.email).toBe("owner@example.com");
    expect((db.prepare("SELECT id FROM sessions").get() as { id: string }).id).not.toBe(session.token);
    revokeSession(session.token, db);
    expect(await verifySession(session.token, db)).toBeNull();
  });

  it("rejects weak initial passwords", async () => {
    await expect(createAdminAccount("a@b.co", "Admin", "weak", db)).rejects.toMatchObject({ code: "WEAK_PASSWORD" });
  });
});
