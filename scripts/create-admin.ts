import "./load-env";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { closeDatabase, getDb, refreshDailySnapshot } from "../src/lib/db/connection";
import { createAdminAccount } from "../src/lib/security/auth";

async function main() {
  const args = process.argv.slice(2);
  const getArg = (name: string) => {
    const index = args.indexOf(`--${name}`);
    return index >= 0 ? args[index + 1]?.trim() : "";
  };

  const interactive = stdin.isTTY && !getArg("email");
  const rl = interactive ? readline.createInterface({ input: stdin, output: stdout }) : null;
  const email = getArg("email") || (rl ? await rl.question("Admin email: ") : "");
  const name = getArg("name") || (rl ? await rl.question("Admin name [Administrator]: ") : "") || "Administrator";
  const password = getArg("password") || process.env.ADMIN_PASSWORD || "";
  rl?.close();

  if (!password) {
    throw new Error(
      "Pass --password (or ADMIN_PASSWORD in .env). Interactive hidden password prompt: use ADMIN_PASSWORD in .env then run `npm run admin:create -- --email you@domain.com`.",
    );
  }
  const db = getDb();
  const admin = await createAdminAccount(email, name, password, db);
  refreshDailySnapshot(db);
  console.log(`✓ Admin created: ${admin.email} (id ${admin.id})`);
  closeDatabase();
}

main().catch((error) => {
  console.error("Could not create admin:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
