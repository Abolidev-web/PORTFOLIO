import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getDb, type SqliteDatabase } from "@/lib/db/connection";
import type { AdminUser } from "@/lib/db/types";
import { AppError } from "@/lib/errors";
import { hashPassword, validateAdminPassword, verifyPassword } from "./password";

export const SESSION_COOKIE = "hosseiniyeh_admin_session";
const SESSION_SECONDS = 60 * 60 * 8;

interface AdminRow {
  id: number;
  email: string;
  name: string;
  password_hash: string;
}

function secretKey() {
  const configured = process.env.SESSION_SECRET || "";
  if (configured.length >= 32 && !configured.startsWith("replace-")) {
    return new TextEncoder().encode(configured);
  }
  if (process.env.NODE_ENV === "production") {
    throw new AppError(503, "Authentication is disabled until SESSION_SECRET is configured.", "AUTH_NOT_CONFIGURED");
  }
  return new TextEncoder().encode("development-session-secret-not-for-production-use");
}

function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function toAdmin(row: AdminRow): AdminUser {
  return { id: row.id, email: row.email, name: row.name };
}

export function adminCount(db: SqliteDatabase = getDb()) {
  return (db.prepare("SELECT COUNT(*) AS count FROM admins").get() as { count: number }).count;
}

export async function createAdminAccount(
  email: string,
  name: string,
  password: string,
  db: SqliteDatabase = getDb(),
) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new AppError(422, "A valid admin email is required.", "INVALID_ADMIN_EMAIL");
  }
  if (!validateAdminPassword(password)) {
    throw new AppError(
      422,
      "Admin password must be 12–128 characters and include letters and numbers.",
      "WEAK_PASSWORD",
    );
  }
  const passwordHash = await hashPassword(password);
  const result = db
    .prepare("INSERT INTO admins (email, name, password_hash) VALUES (?, ?, ?)")
    .run(normalizedEmail, name.trim() || "Administrator", passwordHash);
  const id = Number(result.lastInsertRowid);
  const role = adminCount(db) === 1 ? "owner" : "editor";
  db.prepare("INSERT OR IGNORE INTO community_admin_roles (admin_id, role) VALUES (?, ?)").run(id, role);
  return { id, email: normalizedEmail, name: name.trim() || "Administrator" };
}

export async function authenticateAdmin(email: string, password: string, db: SqliteDatabase = getDb()) {
  const row = db
    .prepare("SELECT * FROM admins WHERE email = ? COLLATE NOCASE")
    .get(email.trim().toLowerCase()) as AdminRow | undefined;
  // A real hash keeps failure timing comparable when an account does not exist.
  const fallbackHash =
    "scrypt$16384$8$1$ZGV2ZWxvcG1lbnQtc2FsdA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
  const valid = await verifyPassword(password, row?.password_hash || fallbackHash);
  if (!row || !valid) return null;
  return toAdmin(row);
}

export async function issueSession(
  admin: AdminUser,
  metadata: { userAgent?: string; ipHash?: string },
  db: SqliteDatabase = getDb(),
) {
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Math.floor(Date.now() / 1000));
  const jti = randomBytes(24).toString("base64url");
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const token = await new SignJWT({ email: admin.email, name: admin.name })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(String(admin.id))
    .setJti(jti)
    .setIssuedAt()
    .setIssuer("hosseiniyeh-siojan")
    .setAudience("hosseiniyeh-admin")
    .setExpirationTime(expiresAt)
    .sign(secretKey());

  db.prepare(
    "INSERT INTO sessions (id, admin_id, expires_at, user_agent, ip_hash) VALUES (?, ?, ?, ?, ?)",
  ).run(hashValue(jti), admin.id, expiresAt, metadata.userAgent?.slice(0, 300) || null, metadata.ipHash || null);

  return { token, expiresAt };
}

export async function verifySession(token: string, db: SqliteDatabase = getDb()): Promise<AdminUser | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      issuer: "hosseiniyeh-siojan",
      audience: "hosseiniyeh-admin",
      algorithms: ["HS256"],
    });
    if (!payload.jti || !payload.sub) return null;
    const now = Math.floor(Date.now() / 1000);
    const row = db
      .prepare(`
        SELECT a.id, a.email, a.name FROM sessions s
        JOIN admins a ON a.id = s.admin_id
        WHERE s.id = ? AND s.expires_at > ?
      `)
      .get(hashValue(payload.jti), now) as Omit<AdminRow, "password_hash"> | undefined;
    return row ? { id: row.id, email: row.email, name: row.name } : null;
  } catch (error) {
    if (error instanceof AppError) throw error;
    return null;
  }
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) throw new AppError(401, "Authentication required.", "UNAUTHORIZED");
  return admin;
}

export function revokeSession(token: string, db: SqliteDatabase = getDb()) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return;
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as { jti?: string };
    if (payload.jti) db.prepare("DELETE FROM sessions WHERE id = ?").run(hashValue(payload.jti));
  } catch {
    // Clearing the browser cookie still completes local sign-out.
  }
}

export function sessionCookieOptions(expiresAt?: number) {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: expiresAt ? Math.max(0, expiresAt - Math.floor(Date.now() / 1000)) : SESSION_SECONDS,
  };
}
