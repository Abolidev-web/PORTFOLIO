import { createHash, randomInt, randomBytes } from "node:crypto";
import { getDb, type SqliteDatabase } from "./connection";
import { defaultSettings } from "./seed";
import { AppError } from "@/lib/errors";
import type {
  Faq,
  HomeData,
  Locale,
  Order,
  OrderEvent,
  OrderStatus,
  PackagePlan,
  Post,
  Project,
  SearchItem,
  Service,
  SiteSettings,
  Testimonial,
} from "./types";
import { normalizePhone, safeJsonArray } from "@/lib/utils";

type Row = Record<string, unknown>;
const str = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback);
const num = (value: unknown, fallback = 0) => (typeof value === "number" ? value : fallback);
const bool = (value: unknown) => Number(value) === 1;

export function getSettings(db: SqliteDatabase = getDb()): SiteSettings {
  const rows = db.prepare("SELECT key, value FROM settings").all() as Array<{ key: string; value: string }>;
  const values = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  const result = { ...defaultSettings } as SiteSettings;
  for (const key of Object.keys(defaultSettings) as Array<keyof SiteSettings>) {
    if (typeof values[key] === "string") result[key] = values[key];
  }
  return result;
}

export function updateSettings(values: Partial<SiteSettings>, db: SqliteDatabase = getDb()) {
  const allowed = new Set(Object.keys(defaultSettings));
  const statement = db.prepare(`
    INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);
  db.transaction(() => {
    for (const [key, value] of Object.entries(values)) {
      if (allowed.has(key) && typeof value === "string") statement.run(key, value);
    }
  })();
  return getSettings(db);
}

export function mapService(row: Row): Service {
  return {
    id: num(row.id),
    slug: str(row.slug),
    icon: str(row.icon, "Code2"),
    title: { fa: str(row.title_fa), en: str(row.title_en) },
    summary: { fa: str(row.summary_fa), en: str(row.summary_en) },
    description: { fa: str(row.description_fa), en: str(row.description_en) },
    features: {
      fa: safeJsonArray(str(row.features_fa_json)),
      en: safeJsonArray(str(row.features_en_json)),
    },
    isSample: bool(row.is_sample),
    isPublished: bool(row.is_published),
    sortOrder: num(row.sort_order),
  };
}

export function mapProject(row: Row): Project {
  return {
    id: num(row.id),
    slug: str(row.slug),
    category: str(row.category),
    title: { fa: str(row.title_fa), en: str(row.title_en) },
    summary: { fa: str(row.summary_fa), en: str(row.summary_en) },
    description: { fa: str(row.description_fa), en: str(row.description_en) },
    challenge: { fa: str(row.challenge_fa), en: str(row.challenge_en) },
    solution: { fa: str(row.solution_fa), en: str(row.solution_en) },
    imageUrl: str(row.image_url),
    year: str(row.year),
    tags: safeJsonArray(str(row.tags_json)),
    features: {
      fa: safeJsonArray(str(row.features_fa_json)),
      en: safeJsonArray(str(row.features_en_json)),
    },
    stack: safeJsonArray(str(row.stack_json)),
    isSample: bool(row.is_sample),
    isFeatured: bool(row.is_featured),
    isPublished: bool(row.is_published),
    sortOrder: num(row.sort_order),
    updatedAt: str(row.updated_at),
  };
}

export function mapPackage(row: Row): PackagePlan {
  return {
    id: num(row.id),
    slug: str(row.slug),
    name: { fa: str(row.name_fa), en: str(row.name_en) },
    tagline: { fa: str(row.tagline_fa), en: str(row.tagline_en) },
    price: { fa: str(row.price_fa), en: str(row.price_en) },
    unit: { fa: str(row.unit_fa), en: str(row.unit_en) },
    timeline: { fa: str(row.timeline_fa), en: str(row.timeline_en) },
    features: {
      fa: safeJsonArray(str(row.features_fa_json)),
      en: safeJsonArray(str(row.features_en_json)),
    },
    isPopular: bool(row.is_popular),
    isSample: bool(row.is_sample),
    isPublished: bool(row.is_published),
    sortOrder: num(row.sort_order),
  };
}

export function mapPost(row: Row): Post {
  return {
    id: num(row.id),
    slug: str(row.slug),
    title: { fa: str(row.title_fa), en: str(row.title_en) },
    excerpt: { fa: str(row.excerpt_fa), en: str(row.excerpt_en) },
    content: { fa: str(row.content_fa), en: str(row.content_en) },
    category: { fa: str(row.category_fa), en: str(row.category_en) },
    coverUrl: str(row.cover_url),
    readMinutes: num(row.read_minutes, 5),
    isSample: bool(row.is_sample),
    isPublished: bool(row.is_published),
    publishedAt: str(row.published_at),
    updatedAt: str(row.updated_at),
  };
}

export function mapTestimonial(row: Row): Testimonial {
  return {
    id: num(row.id),
    clientName: { fa: str(row.client_name_fa), en: str(row.client_name_en) },
    role: { fa: str(row.role_fa), en: str(row.role_en) },
    quote: { fa: str(row.quote_fa), en: str(row.quote_en) },
    rating: row.rating === null || row.rating === undefined ? null : num(row.rating),
    initials: str(row.initials, "SA").slice(0, 3),
    isSample: bool(row.is_sample),
    isPublished: bool(row.is_published),
    sortOrder: num(row.sort_order),
  };
}

export function mapFaq(row: Row): Faq {
  return {
    id: num(row.id),
    question: { fa: str(row.question_fa), en: str(row.question_en) },
    answer: { fa: str(row.answer_fa), en: str(row.answer_en) },
    isPublished: bool(row.is_published),
    sortOrder: num(row.sort_order),
  };
}

export function listServices(publishedOnly = true, db: SqliteDatabase = getDb()) {
  const rows = db
    .prepare(`SELECT * FROM services ${publishedOnly ? "WHERE is_published = 1" : ""} ORDER BY sort_order, id`)
    .all() as Row[];
  return rows.map(mapService);
}

export function listProjects(publishedOnly = true, db: SqliteDatabase = getDb()) {
  const rows = db
    .prepare(`SELECT * FROM projects ${publishedOnly ? "WHERE is_published = 1" : ""} ORDER BY sort_order, id DESC`)
    .all() as Row[];
  return rows.map(mapProject);
}

export function getProjectBySlug(slug: string, publishedOnly = true, db: SqliteDatabase = getDb()) {
  const row = db
    .prepare(`SELECT * FROM projects WHERE slug = ? ${publishedOnly ? "AND is_published = 1" : ""}`)
    .get(slug) as Row | undefined;
  return row ? mapProject(row) : null;
}

export function listPackages(publishedOnly = true, db: SqliteDatabase = getDb()) {
  const rows = db
    .prepare(`SELECT * FROM packages ${publishedOnly ? "WHERE is_published = 1" : ""} ORDER BY sort_order, id`)
    .all() as Row[];
  return rows.map(mapPackage);
}

export function listPosts(publishedOnly = true, db: SqliteDatabase = getDb()) {
  const rows = db
    .prepare(`SELECT * FROM posts ${publishedOnly ? "WHERE is_published = 1" : ""} ORDER BY published_at DESC, id DESC`)
    .all() as Row[];
  return rows.map(mapPost);
}

export function getPostBySlug(slug: string, publishedOnly = true, db: SqliteDatabase = getDb()) {
  const row = db
    .prepare(`SELECT * FROM posts WHERE slug = ? ${publishedOnly ? "AND is_published = 1" : ""}`)
    .get(slug) as Row | undefined;
  return row ? mapPost(row) : null;
}

export function listTestimonials(publishedOnly = true, db: SqliteDatabase = getDb()) {
  const rows = db
    .prepare(`SELECT * FROM testimonials ${publishedOnly ? "WHERE is_published = 1" : ""} ORDER BY sort_order, id DESC`)
    .all() as Row[];
  return rows.map(mapTestimonial);
}

export function listFaqs(publishedOnly = true, db: SqliteDatabase = getDb()) {
  const rows = db
    .prepare(`SELECT * FROM faqs ${publishedOnly ? "WHERE is_published = 1" : ""} ORDER BY sort_order, id`)
    .all() as Row[];
  return rows.map(mapFaq);
}

export function getHomeData(db: SqliteDatabase = getDb()): HomeData {
  return {
    settings: getSettings(db),
    services: listServices(true, db),
    projects: listProjects(true, db),
    packages: listPackages(true, db),
    posts: listPosts(true, db),
    testimonials: listTestimonials(true, db),
    faqs: listFaqs(true, db),
  };
}

function mapOrder(row: Row): Order {
  const hasAttachment = typeof row.attachment_id === "string" && row.attachment_id.length > 0;
  return {
    id: num(row.id),
    trackingCode: str(row.tracking_code),
    customerName: str(row.customer_name),
    email: str(row.email),
    phone: str(row.phone),
    company: row.company ? str(row.company) : null,
    projectType: str(row.project_type),
    packageSlug: row.package_slug ? str(row.package_slug) : null,
    budget: str(row.budget),
    timeline: row.timeline ? str(row.timeline) : null,
    description: str(row.description),
    attachment: hasAttachment
      ? {
          id: str(row.attachment_id),
          originalName: str(row.original_name, "attachment"),
          mimeType: str(row.mime_type, "application/octet-stream"),
          size: num(row.size),
        }
      : null,
    locale: str(row.locale) === "en" ? "en" : "fa",
    status: str(row.status, "new") as OrderStatus,
    publicNote: row.public_note ? str(row.public_note) : null,
    adminNotes: row.admin_notes ? str(row.admin_notes) : null,
    emailStatus: str(row.email_status, "not_configured"),
    smsStatus: str(row.sms_status, "not_configured"),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

function mapOrderEvent(row: Row): OrderEvent {
  return {
    id: num(row.id),
    status: str(row.status, "new") as OrderStatus,
    note: row.note ? str(row.note) : null,
    actor: str(row.actor, "system"),
    createdAt: str(row.created_at),
  };
}

const orderSelect = `
  SELECT o.*, u.original_name, u.mime_type, u.size
  FROM orders o
  LEFT JOIN uploads u ON u.id = o.attachment_id
`;

export interface CreateOrderRecord {
  customerName: string;
  email: string;
  phone: string;
  company?: string;
  projectType: string;
  packageSlug?: string;
  budget: string;
  timeline?: string;
  description: string;
  attachmentId?: string | null;
  locale: Locale;
  ipHash?: string | null;
}

export function createTrackingCode(db: SqliteDatabase = getDb()) {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const year = new Date().getUTCFullYear();
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const suffix = Array.from({ length: 6 }, () => alphabet[randomInt(0, alphabet.length)]).join("");
    const code = `SYD-${year}-${suffix}`;
    const exists = db.prepare("SELECT 1 FROM orders WHERE tracking_code = ?").get(code);
    if (!exists) return code;
  }
  return `SYD-${year}-${randomBytes(6).toString("hex").toUpperCase()}`;
}

export function createOrder(input: CreateOrderRecord, db: SqliteDatabase = getDb()) {
  const trackingCode = createTrackingCode(db);
  const result = db.transaction(() => {
    const inserted = db
      .prepare(`
        INSERT INTO orders
        (tracking_code, customer_name, email, phone, company, project_type, package_slug, budget,
         timeline, description, attachment_id, locale, status, ip_hash)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)
      `)
      .run(
        trackingCode,
        input.customerName,
        input.email.toLowerCase(),
        input.phone,
        input.company || null,
        input.projectType,
        input.packageSlug || null,
        input.budget,
        input.timeline || null,
        input.description,
        input.attachmentId || null,
        input.locale,
        input.ipHash || null,
      );
    const orderId = Number(inserted.lastInsertRowid);
    db.prepare("INSERT INTO order_events (order_id, status, note, actor) VALUES (?, 'new', NULL, 'system')").run(orderId);
    return orderId;
  })();
  return getOrderById(result, db)!;
}

export function getOrderById(id: number, db: SqliteDatabase = getDb()) {
  const row = db.prepare(`${orderSelect} WHERE o.id = ?`).get(id) as Row | undefined;
  if (!row) return null;
  const order = mapOrder(row);
  const events = db
    .prepare("SELECT * FROM order_events WHERE order_id = ? ORDER BY created_at ASC, id ASC")
    .all(id) as Row[];
  order.events = events.map(mapOrderEvent);
  return order;
}

export function getOrderByTrackingCode(code: string, db: SqliteDatabase = getDb()) {
  const row = db
    .prepare(`${orderSelect} WHERE o.tracking_code = ?`)
    .get(code.trim().toUpperCase()) as Row | undefined;
  return row ? mapOrder(row) : null;
}

export function verifyOrderContact(order: Order, contact: string) {
  const trimmed = contact.trim().toLowerCase();
  if (trimmed.includes("@")) return trimmed === order.email.toLowerCase();
  const normalized = normalizePhone(contact);
  return normalized.length >= 7 && normalized === normalizePhone(order.phone);
}

export function findOrderForTracking(code: string, contact: string, db: SqliteDatabase = getDb()) {
  const order = getOrderByTrackingCode(code, db);
  if (!order || !verifyOrderContact(order, contact)) return null;
  const events = db
    .prepare("SELECT * FROM order_events WHERE order_id = ? ORDER BY created_at ASC, id ASC")
    .all(order.id) as Row[];
  order.events = events
    .filter((event) => str(event.actor) !== "internal")
    .map((event) => {
      const mapped = mapOrderEvent(event);
      const actor = str(event.actor);
      if (actor !== "system" && actor !== "public") mapped.actor = "admin";
      return mapped;
    });
  return order;
}

export function listOrders(
  filters: { status?: OrderStatus | "all"; query?: string; limit?: number } = {},
  db: SqliteDatabase = getDb(),
) {
  const conditions: string[] = [];
  const params: Array<string | number> = [];
  if (filters.status && filters.status !== "all") {
    conditions.push("o.status = ?");
    params.push(filters.status);
  }
  if (filters.query?.trim()) {
    conditions.push("(o.tracking_code LIKE ? OR o.customer_name LIKE ? OR o.email LIKE ? OR o.phone LIKE ? OR o.company LIKE ?)");
    const q = `%${filters.query.trim()}%`;
    params.push(q, q, q, q, q);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const limit = Math.min(Math.max(filters.limit || 100, 1), 500);
  const rows = db
    .prepare(`${orderSelect} ${where} ORDER BY o.created_at DESC, o.id DESC LIMIT ?`)
    .all(...params, limit) as Row[];
  return rows.map(mapOrder);
}

export function updateOrderStatusAndNotifications(
  id: number,
  statuses: { emailStatus?: string; smsStatus?: string },
  db: SqliteDatabase = getDb(),
) {
  if (statuses.emailStatus) {
    db.prepare("UPDATE orders SET email_status = ? WHERE id = ?").run(statuses.emailStatus, id);
  }
  if (statuses.smsStatus) {
    db.prepare("UPDATE orders SET sms_status = ? WHERE id = ?").run(statuses.smsStatus, id);
  }
}

export function updateOrder(
  id: number,
  patch: { status?: OrderStatus; publicNote?: string | null; adminNotes?: string | null },
  actor: string,
  db: SqliteDatabase = getDb(),
) {
  const current = getOrderById(id, db);
  if (!current) return null;
  const nextStatus = patch.status ?? current.status;
  const nextPublicNote = patch.publicNote !== undefined ? patch.publicNote : current.publicNote;
  const nextAdminNotes = patch.adminNotes !== undefined ? patch.adminNotes : current.adminNotes;

  db.transaction(() => {
    db.prepare(`
      UPDATE orders SET status = ?, public_note = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?
    `).run(nextStatus, nextPublicNote || null, nextAdminNotes || null, id);
    if (nextStatus !== current.status || nextPublicNote !== current.publicNote) {
      db.prepare("INSERT INTO order_events (order_id, status, note, actor) VALUES (?, ?, ?, ?)").run(
        id,
        nextStatus,
        nextPublicNote || null,
        actor.trim().slice(0, 160) || "admin",
      );
    }
  })();
  return getOrderById(id, db);
}

export function deleteOrder(id: number, db: SqliteDatabase = getDb()) {
  const existing = getOrderById(id, db);
  if (!existing) return null;
  db.prepare("DELETE FROM orders WHERE id = ?").run(id);
  return existing;
}

export function getOrderStats(db: SqliteDatabase = getDb()) {
  const byStatus = db
    .prepare("SELECT status, COUNT(*) AS count FROM orders GROUP BY status")
    .all() as Array<{ status: OrderStatus; count: number }>;
  const counts: Record<OrderStatus, number> = {
    new: 0,
    reviewing: 0,
    quoted: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
  };
  for (const item of byStatus) counts[item.status] = item.count;
  return {
    total: Object.values(counts).reduce((sum, value) => sum + value, 0),
    byStatus: counts,
    projects: num((db.prepare("SELECT COUNT(*) AS c FROM projects").get() as Row).c),
    posts: num((db.prepare("SELECT COUNT(*) AS c FROM posts").get() as Row).c),
    services: num((db.prepare("SELECT COUNT(*) AS c FROM services").get() as Row).c),
    testimonials: num((db.prepare("SELECT COUNT(*) AS c FROM testimonials").get() as Row).c),
  };
}

export function searchSite(query: string, locale: Locale, db: SqliteDatabase = getDb()): SearchItem[] {
  const q = query.trim();
  if (q.length < 2) return [];
  const like = `%${q}%`;
  const results: SearchItem[] = [];

  const projects = db
    .prepare(`
      SELECT slug, category, title_fa, title_en, summary_fa, summary_en, is_sample FROM projects
      WHERE is_published = 1 AND (title_fa LIKE ? OR title_en LIKE ? OR summary_fa LIKE ? OR summary_en LIKE ? OR tags_json LIKE ?)
      ORDER BY is_featured DESC, sort_order LIMIT 5
    `)
    .all(like, like, like, like, like) as Row[];
  for (const row of projects) {
    results.push({
      type: "project",
      title: str(locale === "fa" ? row.title_fa : row.title_en),
      excerpt: str(locale === "fa" ? row.summary_fa : row.summary_en),
      href: `/work/${str(row.slug)}`,
      category: str(row.category),
      isSample: bool(row.is_sample),
    });
  }

  const services = db
    .prepare(`
      SELECT slug, title_fa, title_en, summary_fa, summary_en FROM services
      WHERE is_published = 1 AND (title_fa LIKE ? OR title_en LIKE ? OR summary_fa LIKE ? OR summary_en LIKE ?)
      ORDER BY sort_order LIMIT 4
    `)
    .all(like, like, like, like) as Row[];
  for (const row of services) {
    results.push({
      type: "service",
      title: str(locale === "fa" ? row.title_fa : row.title_en),
      excerpt: str(locale === "fa" ? row.summary_fa : row.summary_en),
      href: `/?service=${encodeURIComponent(str(row.slug))}#order`,
      category: locale === "fa" ? "خدمت" : "Service",
      isSample: false,
    });
  }

  const posts = db
    .prepare(`
      SELECT slug, title_fa, title_en, excerpt_fa, excerpt_en, category_fa, category_en, is_sample FROM posts
      WHERE is_published = 1 AND (title_fa LIKE ? OR title_en LIKE ? OR excerpt_fa LIKE ? OR excerpt_en LIKE ? OR content_fa LIKE ? OR content_en LIKE ?)
      ORDER BY published_at DESC LIMIT 5
    `)
    .all(like, like, like, like, like, like) as Row[];
  for (const row of posts) {
    results.push({
      type: "post",
      title: str(locale === "fa" ? row.title_fa : row.title_en),
      excerpt: str(locale === "fa" ? row.excerpt_fa : row.excerpt_en),
      href: `/blog/${str(row.slug)}`,
      category: str(locale === "fa" ? row.category_fa : row.category_en),
      isSample: bool(row.is_sample),
    });
  }

  const faqs = db
    .prepare(`
      SELECT id, question_fa, question_en, answer_fa, answer_en FROM faqs
      WHERE is_published = 1 AND (question_fa LIKE ? OR question_en LIKE ? OR answer_fa LIKE ? OR answer_en LIKE ?)
      ORDER BY sort_order LIMIT 3
    `)
    .all(like, like, like, like) as Row[];
  for (const row of faqs) {
    results.push({
      type: "faq",
      title: str(locale === "fa" ? row.question_fa : row.question_en),
      excerpt: str(locale === "fa" ? row.answer_fa : row.answer_en).slice(0, 160),
      href: `/#faq-${num(row.id)}`,
      category: "FAQ",
      isSample: false,
    });
  }

  return results.slice(0, 14);
}

export function logAudit(
  adminId: number | null,
  action: string,
  entity: string,
  entityId?: string | number | null,
  details: Record<string, unknown> = {},
  db: SqliteDatabase = getDb(),
) {
  db.prepare(
    "INSERT INTO audit_logs (admin_id, action, entity, entity_id, details_json) VALUES (?, ?, ?, ?, ?)",
  ).run(adminId, action, entity, entityId === null || entityId === undefined ? null : String(entityId), JSON.stringify(details));
}

export function hashIp(ip: string) {
  const salt = process.env.IP_HASH_SALT?.trim() || "";
  if (process.env.NODE_ENV === "production" && (salt.length < 32 || salt.startsWith("replace-"))) {
    throw new AppError(503, "IP_HASH_SALT must be configured with an independent random secret before accepting public requests.", "IP_HASH_NOT_CONFIGURED");
  }
  return createHash("sha256")
    .update(`${salt || process.env.SESSION_SECRET || "local-ip-salt"}:${ip}`)
    .digest("hex");
}
