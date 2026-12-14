import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { seedDatabase } from "./seed";

export type SqliteDatabase = Database.Database;

const globalForDb = globalThis as unknown as {
  __communityDatabases?: Map<string, SqliteDatabase>;
};

const instances = globalForDb.__communityDatabases ?? new Map<string, SqliteDatabase>();
globalForDb.__communityDatabases = instances;
const dailyBackupDone = new Set<string>();

export function resolveDatabasePath() {
  const configured = process.env.DATABASE_PATH?.trim();
  if (configured === ":memory:") return configured;
  if (!configured) return path.join(process.cwd(), "data", "community.sqlite");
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

function createDailySnapshot(db: SqliteDatabase, dbPath: string) {
  if (dbPath === ":memory:" || dbPath !== resolveDatabasePath()) return;
  try {
    const day = new Date().toISOString().slice(0, 10);
    const doneKey = `${dbPath}:${day}`;
    if (dailyBackupDone.has(doneKey)) return;
    const backupDir = path.join(path.dirname(dbPath), "backups");
    fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });
    const databaseSnapshot = path.join(backupDir, `community-${day}.sqlite`);
    const mediaSnapshot = path.join(backupDir, `uploads-${day}`);

    if (!fs.existsSync(databaseSnapshot)) {
      db.exec(`VACUUM INTO '${databaseSnapshot.replace(/'/g, "''")}'`);
      fs.chmodSync(databaseSnapshot, 0o600);
    }
    if (!fs.existsSync(mediaSnapshot) && fs.existsSync(/*turbopackIgnore: true*/ resolveUploadDir())) {
      fs.mkdirSync(mediaSnapshot, { recursive: true, mode: 0o700 });
      for (const entry of fs.readdirSync(/*turbopackIgnore: true*/ resolveUploadDir(), { withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const source = path.join(/*turbopackIgnore: true*/ resolveUploadDir(), entry.name);
        const destination = path.join(mediaSnapshot, path.basename(entry.name));
        fs.copyFileSync(source, destination, fs.constants.COPYFILE_EXCL);
        fs.chmodSync(destination, 0o600);
      }
      fs.chmodSync(mediaSnapshot, 0o700);
    }

    const dates = fs.readdirSync(backupDir)
      .map((name) => /^community-(\d{4}-\d{2}-\d{2})\.sqlite$/.exec(name)?.[1])
      .filter((value): value is string => Boolean(value))
      .sort();
    for (const oldDay of dates.slice(0, Math.max(0, dates.length - 14))) {
      fs.rmSync(path.join(backupDir, `community-${oldDay}.sqlite`), { force: true });
      fs.rmSync(path.join(backupDir, `uploads-${oldDay}`), { recursive: true, force: true });
    }
    dailyBackupDone.add(doneKey);
  } catch (error) {
    console.warn("[community-backup] Daily snapshot could not be created.", error instanceof Error ? error.message : "unknown error");
  }
}

export function getDb(customPath?: string): SqliteDatabase {
  const dbPath = customPath || resolveDatabasePath();
  const existing = instances.get(dbPath);
  if (existing) {
    createDailySnapshot(existing, dbPath);
    return existing;
  }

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
  // Community mode is the safe default: public-facing collections stay empty until an authorized
  // manager verifies content. Legacy portfolio seed data is opt-in for compatibility tests only.
  if (process.env.COMMUNITY_MODE === "false") seedDatabase(db);

  instances.set(dbPath, db);
  createDailySnapshot(db, dbPath);
  return db;
}

export function refreshDailySnapshot(db: SqliteDatabase = getDb()) {
  const dbPath = resolveDatabasePath();
  if (dbPath === ":memory:") return;
  const day = new Date().toISOString().slice(0, 10);
  const backupDir = path.join(path.dirname(dbPath), "backups");
  fs.rmSync(path.join(backupDir, `community-${day}.sqlite`), { force: true });
  fs.rmSync(path.join(backupDir, `uploads-${day}`), { recursive: true, force: true });
  dailyBackupDone.delete(`${dbPath}:${day}`);
  createDailySnapshot(db, dbPath);
}

export function closeDatabase(customPath?: string) {
  const dbPath = customPath || resolveDatabasePath();
  const db = instances.get(dbPath);
  if (db) {
    db.close();
    instances.delete(dbPath);
  }
}
