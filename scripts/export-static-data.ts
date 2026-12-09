import "./load-env";
import fs from "node:fs";
import path from "node:path";
import { closeDatabase, getDb, resolveUploadDir } from "../src/lib/db/connection";
import { getSettings, listFaqs, listPosts, listProjects, listServices } from "../src/lib/db/repositories";
import { siteBaseUrl } from "../src/lib/paths";
import type { StaticSearchEntry, StaticSearchIndex } from "../src/lib/static-search";
import { buildVcard } from "../src/lib/vcard";

function main() {
  const outDir = path.resolve(process.env.STATIC_OUT_DIR || "out");
  if (!fs.existsSync(path.join(outDir, "index.html"))) {
    throw new Error(`Static export output not found at ${outDir}`);
  }

  const db = getDb();
  const entries: StaticSearchEntry[] = [];

  const projects = [...listProjects(true, db)].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  for (const project of projects) {
    const extra = [...project.tags, ...project.stack].join(" ");
    entries.push({
      type: "project",
      href: `/work/${project.slug}`,
      isSample: project.isSample,
      fa: {
        title: project.title.fa,
        excerpt: project.summary.fa,
        category: project.category,
        haystack: `${project.title.fa}\n${project.summary.fa}\n${extra}`,
      },
      en: {
        title: project.title.en,
        excerpt: project.summary.en,
        category: project.category,
        haystack: `${project.title.en}\n${project.summary.en}\n${extra}`,
      },
    });
  }

  for (const service of listServices(true, db)) {
    entries.push({
      type: "service",
      href: `/?service=${encodeURIComponent(service.slug)}#order`,
      isSample: false,
      fa: {
        title: service.title.fa,
        excerpt: service.summary.fa,
        category: "خدمت",
        haystack: `${service.title.fa}\n${service.summary.fa}`,
      },
      en: {
        title: service.title.en,
        excerpt: service.summary.en,
        category: "Service",
        haystack: `${service.title.en}\n${service.summary.en}`,
      },
    });
  }

  for (const post of listPosts(true, db)) {
    entries.push({
      type: "post",
      href: `/blog/${post.slug}`,
      isSample: post.isSample,
      fa: {
        title: post.title.fa,
        excerpt: post.excerpt.fa,
        category: post.category.fa,
        haystack: `${post.title.fa}\n${post.excerpt.fa}\n${post.content.fa}`,
      },
      en: {
        title: post.title.en,
        excerpt: post.excerpt.en,
        category: post.category.en,
        haystack: `${post.title.en}\n${post.excerpt.en}\n${post.content.en}`,
      },
    });
  }

  for (const faq of listFaqs(true, db)) {
    entries.push({
      type: "faq",
      href: `/#faq-${faq.id}`,
      isSample: false,
      fa: {
        title: faq.question.fa,
        excerpt: faq.answer.fa.slice(0, 160),
        category: "FAQ",
        haystack: `${faq.question.fa}\n${faq.answer.fa}`,
      },
      en: {
        title: faq.question.en,
        excerpt: faq.answer.en.slice(0, 160),
        category: "FAQ",
        haystack: `${faq.question.en}\n${faq.answer.en}`,
      },
    });
  }

  const index: StaticSearchIndex = {
    version: 1,
    generatedAt: new Date().toISOString(),
    entries,
  };
  fs.writeFileSync(path.join(outDir, "search-index.json"), JSON.stringify(index), "utf8");
  fs.writeFileSync(path.join(outDir, "syed-abolfazl.vcf"), buildVcard(getSettings(db), siteBaseUrl()), "utf8");
  fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf8");

  // Preserve public admin-uploaded covers/portraits if the build reads an existing database.
  const publicUploads = db
    .prepare("SELECT stored_name FROM uploads WHERE is_public = 1 AND kind IN ('media', 'portrait') ORDER BY created_at")
    .all() as Array<{ stored_name: string }>;
  const uploadDir = resolveUploadDir();
  let copiedMedia = 0;
  for (const row of publicUploads) {
    const safeName = path.basename(row.stored_name);
    const source = path.join(uploadDir, safeName);
    if (!fs.existsSync(source)) continue;
    const destination = path.join(outDir, "api", "media", safeName);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(source, destination);
    fs.chmodSync(destination, 0o644);
    copiedMedia += 1;
  }

  closeDatabase();
  console.log(`✓ Static data exported to ${outDir} (${entries.length} search entries, vCard, ${copiedMedia} public media files).`);
}

main();
