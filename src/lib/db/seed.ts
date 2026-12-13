import type { SqliteDatabase } from "./connection";
import seedData from "./seed-data.json";
import type { SiteSettings } from "./types";

export const defaultSettings: SiteSettings = seedData.settings;
const SEED_VERSION = "2";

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
    if (marker?.value === "1") {
      // Update only the original sample prices. Never reseed deleted plans or replace custom quotes.
      const updatePrice = db.prepare(`
        UPDATE packages SET price_fa = @price_fa, price_en = @price_en, updated_at = datetime('now')
        WHERE slug = @slug AND is_sample = 1 AND unit_fa = @unit_fa AND unit_en = @unit_en
          AND ((slug = 'launch' AND price_fa = 'از ۱۸ میلیون' AND price_en = 'From 18M')
            OR (slug = 'signature' AND price_fa = 'از ۳۵ میلیون' AND price_en = 'From 35M'))
      `);
      for (const plan of seedData.packages) updatePrice.run(plan);
      db.prepare("UPDATE settings SET value = ?, updated_at = datetime('now') WHERE key = '__seed_version'").run(SEED_VERSION);
    }
    if (marker) return;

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

    insertSetting.run("__seed_version", SEED_VERSION);
  });

  runSeed();
}
