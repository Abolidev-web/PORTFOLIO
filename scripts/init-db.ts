import "./load-env";
import { closeDatabase, getDb, refreshDailySnapshot, resolveDatabasePath, resolveUploadDir } from "../src/lib/db/connection";
import { adminCount, createAdminAccount } from "../src/lib/security/auth";
import { validateAdminPassword } from "../src/lib/security/password";
import fs from "node:fs";

async function main() {
  const db = getDb();
  fs.mkdirSync(resolveUploadDir(), { recursive: true, mode: 0o700 });
  const count = adminCount(db);
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD || "";

  if (count === 0 && email && password) {
    if (!validateAdminPassword(password)) {
      throw new Error("ADMIN_PASSWORD must be 12–128 characters and include letters and numbers.");
    }
    await createAdminAccount(email, process.env.ADMIN_NAME || "مدیر حسینیه", password, db);
    console.log(`✓ Initial admin created for ${email.toLowerCase()}`);
  } else if (count === 0) {
    console.log("ℹ Database ready. No admin exists yet; run: npm run admin:create");
  } else {
    console.log(`✓ Database ready (${count} admin account${count > 1 ? "s" : ""}); existing data preserved.`);
  }
  refreshDailySnapshot(db);
  console.log(`  SQLite: ${resolveDatabasePath()}`);
  console.log(`  Uploads: ${resolveUploadDir()}`);
  closeDatabase();
}

main().catch((error) => {
  console.error("Database initialisation failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
