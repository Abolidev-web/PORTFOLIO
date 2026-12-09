import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { seedDatabase } from "./seed";

export type SqliteDatabase = Database.Database;

const globalForDb = globalThis as unknown as {
  __syedDatabases?: Map<string, SqliteDatabase>;
};

const instances = globalForDb.__syedDatabases ?? new Map<string, SqliteDatabase>();
globalForDb.__syedDatabases = instances;

export function resolveDatabasePath() {
  const configured = process.env.DATABASE_PATH?.trim();
  if (configured === ":memory:") return configured;
  if (!configured) return path.join(process.cwd(), "data", "portfolio.sqlite");
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(/* turbopackIgnore: true */ process.cwd(), configured);
}

export function resolveUploadDir() {
  const configured = process.env.UPLOAD_DIR?.trim();
  if (!configured) return path.join(process.cwd(), "data", "uploads");
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(/* turbopackIgnore: true */ process.cwd(), configured);
}

export function getDb(customPath?: string): SqliteDatabase {
  const dbPath = customPath || resolveDatabasePath();
  const existing = instances.get(dbPath);
  if (existing) return existing;

  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true, mode: 0o700 });
  }

  const db = new Database(dbPath);
  if (dbPath !== ":memory:") {
    try {
      fs.chmodSync(dbPath, 0o600);
    } catch {
      // Some mounted filesystems do not support chmod; directory isolation still applies.
    }
  }

  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
  if (dbPath !== ":memory:") {
    db.pragma("journal_mode = WAL");
    db.pragma("synchronous = NORMAL");
  }

  const schemaPath = path.join(process.cwd(), "src/lib/db/schema.sql");
  db.exec(fs.readFileSync(schemaPath, "utf8"));
  seedDatabase(db);

  instances.set(dbPath, db);
  return db;
}

export function closeDatabase(customPath?: string) {
  const dbPath = customPath || resolveDatabasePath();
  const db = instances.get(dbPath);
  if (db) {
    db.close();
    instances.delete(dbPath);
  }
}
