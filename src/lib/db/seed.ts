import type { SqliteDatabase } from "./connection";
import seedData from "./seed-data.json";
import type { SiteSettings } from "./types";

export const defaultSettings: SiteSettings = seedData.settings;

export function seedDatabase(db: SqliteDatabase) {
  const insertSetting = db.prepare(
    "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)",
  );

  const runSeed = db.transaction(() => {
    for (const [key, value] of Object.entries(seedData.settings)) {
      insertSetting.run(key, value);
    }

    const marker = db
      .prepare("SELECT value FROM settings WHERE key = '__seed_version'")
      .get() as { value: string } | undefined;
    if (marker?.value === "1") return;

    const insertService = db.prepare(`
      INSERT OR IGNORE INTO services
      (slug, icon, title_fa, title_en, summary_fa, summary_en, description_fa, description_en,
       features_fa_json, features_en_json, is_sample, is_published, sort_order)
      VALUES (@slug, @icon, @title_fa, @title_en, @summary_fa, @summary_en, @description_fa, @description_en,
       @features_fa_json, @features_en_json, 0, 1, @sort_order)
    `);
    for (const item of seedData.services) {
      insertService.run({
        ...item,
        features_fa_json: JSON.stringify(item.features_fa),
        features_en_json: JSON.stringify(item.features_en),
      });
    }

    const insertProject = db.prepare(`
      INSERT OR IGNORE INTO projects
      (slug, category, title_fa, title_en, summary_fa, summary_en, description_fa, description_en,
       challenge_fa, challenge_en, solution_fa, solution_en, image_url, year, tags_json,
       features_fa_json, features_en_json, stack_json, is_sample, is_featured, is_published, sort_order)
      VALUES (@slug, @category, @title_fa, @title_en, @summary_fa, @summary_en, @description_fa, @description_en,
       @challenge_fa, @challenge_en, @solution_fa, @solution_en, @image_url, @year, @tags_json,
       @features_fa_json, @features_en_json, @stack_json, 1, @is_featured, 1, @sort_order)
    `);
    for (const item of seedData.projects) {
      insertProject.run({
        ...item,
        tags_json: JSON.stringify(item.tags),
        features_fa_json: JSON.stringify(item.features_fa),
        features_en_json: JSON.stringify(item.features_en),
        stack_json: JSON.stringify(item.stack),
      });
    }

    const insertPackage = db.prepare(`
      INSERT OR IGNORE INTO packages
      (slug, name_fa, name_en, tagline_fa, tagline_en, price_fa, price_en, unit_fa, unit_en,
       timeline_fa, timeline_en, features_fa_json, features_en_json, is_popular, is_sample, is_published, sort_order)
      VALUES (@slug, @name_fa, @name_en, @tagline_fa, @tagline_en, @price_fa, @price_en, @unit_fa, @unit_en,
       @timeline_fa, @timeline_en, @features_fa_json, @features_en_json, @is_popular, 1, 1, @sort_order)
    `);
    for (const item of seedData.packages) {
      insertPackage.run({
        ...item,
        features_fa_json: JSON.stringify(item.features_fa),
        features_en_json: JSON.stringify(item.features_en),
      });
    }

    const insertTestimonial = db.prepare(`
      INSERT OR IGNORE INTO testimonials
      (client_name_fa, client_name_en, role_fa, role_en, quote_fa, quote_en, rating, initials,
       is_sample, is_published, sort_order)
      VALUES (@client_name_fa, @client_name_en, @role_fa, @role_en, @quote_fa, @quote_en, @rating, @initials,
       1, 1, @sort_order)
    `);
    for (const item of seedData.testimonials) insertTestimonial.run(item);

    const insertFaq = db.prepare(`
      INSERT OR IGNORE INTO faqs (question_fa, question_en, answer_fa, answer_en, is_published, sort_order)
      VALUES (@question_fa, @question_en, @answer_fa, @answer_en, 1, @sort_order)
    `);
    for (const item of seedData.faqs) insertFaq.run(item);

    const insertPost = db.prepare(`
      INSERT OR IGNORE INTO posts
      (slug, title_fa, title_en, excerpt_fa, excerpt_en, content_fa, content_en, category_fa, category_en,
       cover_url, read_minutes, is_sample, is_published)
      VALUES (@slug, @title_fa, @title_en, @excerpt_fa, @excerpt_en, @content_fa, @content_en, @category_fa, @category_en,
       @cover_url, @read_minutes, @is_sample, 1)
    `);
    for (const item of seedData.posts) insertPost.run(item);

    insertSetting.run("__seed_version", "1");
  });

  runSeed();
}
