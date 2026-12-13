#!/usr/bin/env node
/**
 * Build the bilingual static showcase for GitHub Pages (or any static host) without touching runtime data:
 *   - Persian tree: <base>/
 *   - English tree: <base>/en/
 *
 * API and full admin routes are parked in a temp directory during `output: "export"` builds and always restored
 * in `finally`. A transparent /admin notice page replaces the server-only panel so no fake login is exposed.
 */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

function normalizeBase(value) {
  const raw = (value || "").trim();
  if (!raw || raw === "/") return "";
  return `/${raw.replace(/^\/+|\/+$/g, "")}`;
}

const siteDir = path.resolve(root, arg("site-dir", process.env.PAGES_SITE_DIR || "_site"));
const basePath = normalizeBase(arg("base-path", process.env.PAGES_BASE_PATH ?? "/PORTFOLIO"));
const origin = arg("origin", process.env.PAGES_ORIGIN || "http://127.0.0.1:3100").replace(/\/+$/, "");
const localeChoice = arg("locale", "both");
if (!/^https?:\/\//i.test(origin)) throw new Error(`Invalid --origin: ${origin}`);
if (!["fa", "en", "both"].includes(localeChoice)) throw new Error(`Invalid --locale: ${localeChoice}`);
if (siteDir === root || siteDir === path.join(root, "src") || siteDir === path.join(root, "public")) {
  throw new Error(`Unsafe --site-dir: ${siteDir}`);
}

const locales = localeChoice === "both" ? ["fa", "en"] : [localeChoice];
const appDir = path.join(root, "src", "app");
const apiDir = path.join(appDir, "api");
const adminDir = path.join(appDir, "admin");
const staticAdminSource = path.join(root, "static-pages", "admin");
const outDir = path.join(root, "out");

if (!fs.existsSync(apiDir) || !fs.existsSync(adminDir)) {
  throw new Error("Expected src/app/api and src/app/admin to exist before starting the static build.");
}

const backupDir = fs.mkdtempSync(path.join(os.tmpdir(), "syed-pages-routes-"));
const dataDir = process.env.PAGES_DATA_DIR
  ? path.resolve(process.env.PAGES_DATA_DIR)
  : fs.mkdtempSync(path.join(os.tmpdir(), "syed-pages-data-"));
const ownsDataDir = !process.env.PAGES_DATA_DIR;
const nextBin = path.join(root, "node_modules", ".bin", process.platform === "win32" ? "next.cmd" : "next");
const tsxBin = path.join(root, "node_modules", ".bin", process.platform === "win32" ? "tsx.cmd" : "tsx");

function run(command, args, env) {
  const result = spawnSync(command, args, { cwd: root, env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${path.basename(command)} ${args.join(" ")} exited with ${result.status}`);
}

function assertTree(targetDir, locale, treeBase) {
  const indexPath = path.join(targetDir, "index.html");
  const html = fs.readFileSync(indexPath, "utf8");
  const lang = locale === "fa" ? "fa" : "en";
  const dir = locale === "fa" ? "rtl" : "ltr";
  const navMarkup = html.match(/<nav class="desktop-nav"[\s\S]*?<\/nav>/)?.[0] || "";
  const marker = locale === "fa" ? "نمونه‌کارها" : ">Work<";
  if (!html.includes(`lang="${lang}"`) || !html.includes(`dir="${dir}"`)) {
    throw new Error(`${locale} export has incorrect <html lang/dir>.`);
  }
  if (!navMarkup.includes(marker)) {
    throw new Error(`${locale} export did not render visible ${locale} navigation (stale build cache?).`);
  }
  for (const unprefixed of ['src="/_next/', 'href="/_next/', 'src="/images/']) {
    if (html.includes(unprefixed)) {
      throw new Error(`${locale} export contains an unprefixed asset URL: ${unprefixed}`);
    }
  }
  if (treeBase && !html.includes(`${treeBase}/_next/`)) {
    throw new Error(`${locale} export is missing basePath ${treeBase} on Next.js assets.`);
  }
  for (const required of [
    "404.html",
    "search-index.json",
    "syed-abolfazl.vcf",
    "robots.txt",
    "sitemap.xml",
    "manifest.webmanifest",
    "opengraph-image",
    path.join("work", "index.html"),
    path.join("demo", "aurvana", "index.html"),
    path.join("blog", "index.html"),
    path.join("track", "index.html"),
    path.join("resume", "index.html"),
    path.join("admin", "index.html"),
  ]) {
    if (!fs.existsSync(path.join(targetDir, required))) {
      throw new Error(`${locale} export is missing ${required}`);
    }
  }
}

let apiParked = false;
let adminParked = false;
try {
  fs.mkdirSync(path.join(dataDir, "uploads"), { recursive: true });
  fs.renameSync(apiDir, path.join(backupDir, "api"));
  apiParked = true;
  fs.renameSync(adminDir, path.join(backupDir, "admin"));
  adminParked = true;
  fs.cpSync(staticAdminSource, adminDir, { recursive: true });

  if (locales.includes("fa")) {
    fs.rmSync(siteDir, { recursive: true, force: true });
  }
  fs.mkdirSync(siteDir, { recursive: true });

  for (const locale of locales) {
    const treeBase = locale === "fa" ? basePath : `${basePath}/en`;
    const siteUrl = `${origin}${treeBase}`;
    const targetDir = locale === "fa" ? siteDir : path.join(siteDir, "en");
    console.log(`\n▸ Building static ${locale.toUpperCase()} tree → ${path.relative(root, targetDir) || "."} (${siteUrl})`);

    // Drop compilation cache between locales so inlined NEXT_PUBLIC_STATIC_LOCALE / BASE_PATH can never go stale.
    fs.rmSync(path.join(root, ".next", "cache"), { recursive: true, force: true });
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.rmSync(targetDir, { recursive: true, force: true });

    const env = {
      ...process.env,
      NODE_ENV: "production",
      STATIC_EXPORT: "true",
      NEXT_PUBLIC_STATIC_EXPORT: "true",
      NEXT_PUBLIC_STATIC_LOCALE: locale,
      NEXT_PUBLIC_BASE_PATH: treeBase,
      NEXT_PUBLIC_SITE_URL: siteUrl,
      DATABASE_PATH: path.join(dataDir, "portfolio.sqlite"),
      UPLOAD_DIR: path.join(dataDir, "uploads"),
      SESSION_SECRET: process.env.SESSION_SECRET || randomBytes(32).toString("hex"),
      IP_HASH_SALT: process.env.IP_HASH_SALT || randomBytes(32).toString("hex"),
      RESEND_API_KEY: "",
      KAVENEGAR_API_KEY: "",
      NOTIFICATIONS_DRY_RUN: "true",
    };

    run(nextBin, ["build"], env);
    run(tsxBin, [path.join("scripts", "export-static-data.ts")], {
      ...env,
      STATIC_OUT_DIR: outDir,
    });
    assertTree(outDir, locale, treeBase);

    if (targetDir === siteDir) {
      fs.mkdirSync(path.dirname(targetDir), { recursive: true });
    } else {
      fs.mkdirSync(siteDir, { recursive: true });
    }
    fs.renameSync(outDir, targetDir);
    console.log(`✓ ${locale.toUpperCase()} static tree verified.`);
  }

  fs.writeFileSync(path.join(siteDir, ".nojekyll"), "", "utf8");
  console.log(`\n✓ Static showcase ready at ${path.relative(root, siteDir) || siteDir}`);
  console.log(`  FA: ${origin}${basePath}/`);
  if (locales.includes("en")) console.log(`  EN: ${origin}${basePath}/en/`);
} finally {
  fs.rmSync(adminDir, { recursive: true, force: true });
  if (adminParked && fs.existsSync(path.join(backupDir, "admin"))) {
    fs.renameSync(path.join(backupDir, "admin"), adminDir);
  }
  if (apiParked && fs.existsSync(path.join(backupDir, "api"))) {
    fs.renameSync(path.join(backupDir, "api"), apiDir);
  }
  fs.rmSync(backupDir, { recursive: true, force: true });
  if (ownsDataDir) fs.rmSync(dataDir, { recursive: true, force: true });
}
