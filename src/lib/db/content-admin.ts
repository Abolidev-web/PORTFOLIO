import { z } from "zod";
import { getDb, type SqliteDatabase } from "./connection";
import {
  faqContentSchema,
  packageContentSchema,
  postContentSchema,
  projectContentSchema,
  serviceContentSchema,
  testimonialContentSchema,
} from "@/lib/validation";
import { collectionConfigs, isContentCollection } from "@/lib/admin-config";
import { AppError } from "@/lib/errors";
import { linesToArray } from "@/lib/utils";
import type { ContentCollection } from "./types";
import {
  listFaqs,
  listPackages,
  listPosts,
  listProjects,
  listServices,
  listTestimonials,
} from "./repositories";

export type AdminFormRecord = Record<string, string | number | boolean | null> & { id?: number };

const commaList = (items: string[]) => items.join(", ");

export function serializeContent(collection: ContentCollection, db: SqliteDatabase = getDb()): AdminFormRecord[] {
  if (collection === "projects") {
    return listProjects(false, db).map((item) => ({
      id: item.id,
      slug: item.slug,
      category: item.category,
      titleFa: item.title.fa,
      titleEn: item.title.en,
      summaryFa: item.summary.fa,
      summaryEn: item.summary.en,
      descriptionFa: item.description.fa,
      descriptionEn: item.description.en,
      challengeFa: item.challenge.fa,
      challengeEn: item.challenge.en,
      solutionFa: item.solution.fa,
      solutionEn: item.solution.en,
      imageUrl: item.imageUrl,
      year: item.year,
      tags: commaList(item.tags),
      featuresFa: item.features.fa.join("\n"),
      featuresEn: item.features.en.join("\n"),
      stack: commaList(item.stack),
      isSample: item.isSample,
      isFeatured: item.isFeatured,
      isPublished: item.isPublished,
      sortOrder: item.sortOrder,
    }));
  }
  if (collection === "services") {
    return listServices(false, db).map((item) => ({
      id: item.id,
      slug: item.slug,
      icon: item.icon,
      titleFa: item.title.fa,
      titleEn: item.title.en,
      summaryFa: item.summary.fa,
      summaryEn: item.summary.en,
      descriptionFa: item.description.fa,
      descriptionEn: item.description.en,
      featuresFa: item.features.fa.join("\n"),
      featuresEn: item.features.en.join("\n"),
      isSample: item.isSample,
      isPublished: item.isPublished,
      sortOrder: item.sortOrder,
    }));
  }
  if (collection === "packages") {
    return listPackages(false, db).map((item) => ({
      id: item.id,
      slug: item.slug,
      nameFa: item.name.fa,
      nameEn: item.name.en,
      taglineFa: item.tagline.fa,
      taglineEn: item.tagline.en,
      priceFa: item.price.fa,
      priceEn: item.price.en,
      unitFa: item.unit.fa,
      unitEn: item.unit.en,
      timelineFa: item.timeline.fa,
      timelineEn: item.timeline.en,
      featuresFa: item.features.fa.join("\n"),
      featuresEn: item.features.en.join("\n"),
      isPopular: item.isPopular,
      isSample: item.isSample,
      isPublished: item.isPublished,
      sortOrder: item.sortOrder,
    }));
  }
  if (collection === "posts") {
    return listPosts(false, db).map((item) => ({
      id: item.id,
      slug: item.slug,
      titleFa: item.title.fa,
      titleEn: item.title.en,
      excerptFa: item.excerpt.fa,
      excerptEn: item.excerpt.en,
      contentFa: item.content.fa,
      contentEn: item.content.en,
      categoryFa: item.category.fa,
      categoryEn: item.category.en,
      coverUrl: item.coverUrl,
      readMinutes: item.readMinutes,
      isSample: item.isSample,
      isPublished: item.isPublished,
    }));
  }
  if (collection === "testimonials") {
    return listTestimonials(false, db).map((item) => ({
      id: item.id,
      clientNameFa: item.clientName.fa,
      clientNameEn: item.clientName.en,
      roleFa: item.role.fa,
      roleEn: item.role.en,
      quoteFa: item.quote.fa,
      quoteEn: item.quote.en,
      rating: item.rating ?? "",
      initials: item.initials,
      isSample: item.isSample,
      isPublished: item.isPublished,
      sortOrder: item.sortOrder,
    }));
  }
  return listFaqs(false, db).map((item) => ({
    id: item.id,
    questionFa: item.question.fa,
    questionEn: item.question.en,
    answerFa: item.answer.fa,
    answerEn: item.answer.en,
    isPublished: item.isPublished,
    sortOrder: item.sortOrder,
  }));
}

export function defaultContentRecord(collection: ContentCollection): AdminFormRecord {
  const record: AdminFormRecord = {};
  for (const field of collectionConfigs[collection].fields) {
    if (field.type === "checkbox") {
      record[field.name] = field.name === "isPublished" || field.name === "isSample";
    } else if (field.type === "number") {
      record[field.name] = field.name === "readMinutes" ? 5 : field.name === "rating" ? "" : 0;
    } else if (field.type === "select") {
      record[field.name] = field.options?.[0]?.value || "";
    } else {
      record[field.name] = field.name === "icon" ? "Code2" : field.name === "initials" ? "SA" : "";
    }
  }
  if (collection === "services") record.isSample = false;
  if (collection === "packages") {
    record.unitFa = "تومان";
    record.unitEn = "Toman";
  }
  return record;
}

function commaArray(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 30);
}

function toSqlValues(collection: ContentCollection, input: unknown) {
  if (collection === "projects") {
    const p = projectContentSchema.parse(input);
    return {
      slug: p.slug,
      category: p.category,
      title_fa: p.titleFa,
      title_en: p.titleEn,
      summary_fa: p.summaryFa,
      summary_en: p.summaryEn,
      description_fa: p.descriptionFa,
      description_en: p.descriptionEn,
      challenge_fa: p.challengeFa,
      challenge_en: p.challengeEn,
      solution_fa: p.solutionFa,
      solution_en: p.solutionEn,
      image_url: p.imageUrl,
      year: p.year,
      tags_json: JSON.stringify(commaArray(p.tags)),
      features_fa_json: JSON.stringify(linesToArray(p.featuresFa)),
      features_en_json: JSON.stringify(linesToArray(p.featuresEn)),
      stack_json: JSON.stringify(commaArray(p.stack)),
      is_sample: p.isSample ? 1 : 0,
      is_featured: p.isFeatured ? 1 : 0,
      is_published: p.isPublished ? 1 : 0,
      sort_order: p.sortOrder,
    };
  }
  if (collection === "services") {
    const p = serviceContentSchema.parse(input);
    return {
      slug: p.slug,
      icon: p.icon,
      title_fa: p.titleFa,
      title_en: p.titleEn,
      summary_fa: p.summaryFa,
      summary_en: p.summaryEn,
      description_fa: p.descriptionFa,
      description_en: p.descriptionEn,
      features_fa_json: JSON.stringify(linesToArray(p.featuresFa)),
      features_en_json: JSON.stringify(linesToArray(p.featuresEn)),
      is_sample: p.isSample ? 1 : 0,
      is_published: p.isPublished ? 1 : 0,
      sort_order: p.sortOrder,
    };
  }
  if (collection === "packages") {
    const p = packageContentSchema.parse(input);
    return {
      slug: p.slug,
      name_fa: p.nameFa,
      name_en: p.nameEn,
      tagline_fa: p.taglineFa,
      tagline_en: p.taglineEn,
      price_fa: p.priceFa,
      price_en: p.priceEn,
      unit_fa: p.unitFa,
      unit_en: p.unitEn,
      timeline_fa: p.timelineFa,
      timeline_en: p.timelineEn,
      features_fa_json: JSON.stringify(linesToArray(p.featuresFa)),
      features_en_json: JSON.stringify(linesToArray(p.featuresEn)),
      is_popular: p.isPopular ? 1 : 0,
      is_sample: p.isSample ? 1 : 0,
      is_published: p.isPublished ? 1 : 0,
      sort_order: p.sortOrder,
    };
  }
  if (collection === "posts") {
    const p = postContentSchema.parse(input);
    return {
      slug: p.slug,
      title_fa: p.titleFa,
      title_en: p.titleEn,
      excerpt_fa: p.excerptFa,
      excerpt_en: p.excerptEn,
      content_fa: p.contentFa,
      content_en: p.contentEn,
      category_fa: p.categoryFa,
      category_en: p.categoryEn,
      cover_url: p.coverUrl,
      read_minutes: p.readMinutes,
      is_sample: p.isSample ? 1 : 0,
      is_published: p.isPublished ? 1 : 0,
    };
  }
  if (collection === "testimonials") {
    const p = testimonialContentSchema.parse(input);
    return {
      client_name_fa: p.clientNameFa,
      client_name_en: p.clientNameEn,
      role_fa: p.roleFa,
      role_en: p.roleEn,
      quote_fa: p.quoteFa,
      quote_en: p.quoteEn,
      rating: p.rating === "" ? null : p.rating,
      initials: p.initials,
      is_sample: p.isSample ? 1 : 0,
      is_published: p.isPublished ? 1 : 0,
      sort_order: p.sortOrder,
    };
  }
  const p = faqContentSchema.parse(input);
  return {
    question_fa: p.questionFa,
    question_en: p.questionEn,
    answer_fa: p.answerFa,
    answer_en: p.answerEn,
    is_published: p.isPublished ? 1 : 0,
    sort_order: p.sortOrder,
  };
}

export function saveContent(
  collectionName: string,
  input: unknown,
  id?: number,
  db: SqliteDatabase = getDb(),
) {
  if (!isContentCollection(collectionName)) throw new AppError(404, "Unknown collection.", "NOT_FOUND");
  const values = toSqlValues(collectionName, input);
  const entries = Object.entries(values);
  if (id !== undefined) {
    if (!Number.isInteger(id) || id <= 0) throw new AppError(400, "Invalid record id.", "INVALID_ID");
    const assignments = entries.map(([column]) => `${column} = @${column}`).join(", ");
    const result = db
      .prepare(`UPDATE ${collectionName} SET ${assignments}, updated_at = datetime('now') WHERE id = @__id`)
      .run({ ...values, __id: id });
    if (!result.changes) throw new AppError(404, "Record not found.", "NOT_FOUND");
    return id;
  }
  const columns = entries.map(([column]) => column).join(", ");
  const placeholders = entries.map(([column]) => `@${column}`).join(", ");
  const result = db.prepare(`INSERT INTO ${collectionName} (${columns}) VALUES (${placeholders})`).run(values);
  return Number(result.lastInsertRowid);
}

export function deleteContent(collectionName: string, id: number, db: SqliteDatabase = getDb()) {
  if (!isContentCollection(collectionName)) throw new AppError(404, "Unknown collection.", "NOT_FOUND");
  const result = db.prepare(`DELETE FROM ${collectionName} WHERE id = ?`).run(id);
  if (!result.changes) throw new AppError(404, "Record not found.", "NOT_FOUND");
}

export const contentSchemaByCollection: Record<ContentCollection, z.ZodTypeAny> = {
  projects: projectContentSchema,
  services: serviceContentSchema,
  packages: packageContentSchema,
  posts: postContentSchema,
  testimonials: testimonialContentSchema,
  faqs: faqContentSchema,
};
