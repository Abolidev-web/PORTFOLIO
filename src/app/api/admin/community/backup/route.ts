import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, resolveDatabasePath } from "@/lib/db/connection";
import { logAudit } from "@/lib/db/repositories";
import { AppError, errorResponse } from "@/lib/errors";
import { requireCommunityPermission } from "@/lib/community/permissions";

export const runtime = "nodejs";

export async function GET() {
  let outputPath = "";
  try {
    const admin = await requireCommunityPermission("backup");
    const databasePath = resolveDatabasePath();
    if (databasePath === ":memory:") throw new AppError(503, "پایگاه‌داده پایدار برای پشتیبان‌گیری در دسترس نیست.", "BACKUP_UNAVAILABLE");
    const dir = path.join(path.dirname(databasePath), "backups");
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    outputPath = path.join(dir, `community-manual-${stamp}-${randomBytes(3).toString("hex")}.sqlite`);
    getDb().exec(`VACUUM INTO '${outputPath.replace(/'/g, "''")}'`);
    fs.chmodSync(outputPath, 0o600);
    const bytes = fs.readFileSync(outputPath);
    logAudit(admin.id, "backup_download", "database", stamp);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.sqlite3",
        "Content-Disposition": `attachment; filename="community-${stamp.slice(0, 10)}.sqlite"`,
        "Cache-Control": "no-store, private",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return errorResponse(error);
  } finally {
    if (outputPath) fs.rmSync(outputPath, { force: true });
  }
}
