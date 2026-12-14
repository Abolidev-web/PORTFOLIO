import { getDb } from "@/lib/db/connection";
import type { CommunityRole } from "@/lib/community/permissions";

export type RecordStatus = "draft" | "published";
export type CommunityAnnouncement = {
  id: number; title: string; excerpt: string; body: string; category: "announcement" | "notice";
  status: RecordStatus; isPinned: boolean; publishedAt: string | null; createdAt: string; updatedAt: string;
};
export type CommunityEvent = {
  id: number; title: string; summary: string; details: string; startsAt: string; endsAt: string | null;
  location: string; eventKind: string; livestreamUrl: string; streamStatus: "scheduled" | "live" | "ended";
  status: RecordStatus; createdAt: string; updatedAt: string;
};
export type CommunityMedia = {
  id: number; title: string; description: string; mediaType: "image" | "audio" | "video" | "document";
  fileUrl: string; thumbnailUrl: string; status: RecordStatus; createdAt: string;
};
export type CommunityStaff = {
  id: number; name: string; roleTitle: string; bio: string; photoUrl: string; sortOrder: number;
  status: RecordStatus; createdAt: string;
};
export type CommunityDonation = {
  id: number; amountToman: number; purpose: string; receivedAt: string; publicNote: string;
  status: "verified" | "hidden"; createdAt: string;
};

type Row = Record<string, unknown>;
const text = (value: unknown) => typeof value === "string" ? value : "";
const number = (value: unknown) => typeof value === "number" ? value : Number(value) || 0;
const flag = (value: unknown) => Number(value) === 1;
const status = (value: unknown): RecordStatus => value === "published" ? "published" : "draft";

function mapAnnouncement(row: Row): CommunityAnnouncement {
  return {
    id: number(row.id), title: text(row.title), excerpt: text(row.excerpt), body: text(row.body),
    category: row.category === "notice" ? "notice" : "announcement", status: status(row.status),
    isPinned: flag(row.is_pinned), publishedAt: row.published_at ? text(row.published_at) : null,
    createdAt: text(row.created_at), updatedAt: text(row.updated_at),
  };
}
function mapEvent(row: Row): CommunityEvent {
  return {
    id: number(row.id), title: text(row.title), summary: text(row.summary), details: text(row.details),
    startsAt: text(row.starts_at), endsAt: row.ends_at ? text(row.ends_at) : null, location: text(row.location),
    eventKind: text(row.event_kind), livestreamUrl: text(row.livestream_url),
    streamStatus: row.stream_status === "live" || row.stream_status === "ended" ? row.stream_status : "scheduled",
    status: status(row.status), createdAt: text(row.created_at), updatedAt: text(row.updated_at),
  };
}
function mapMedia(row: Row): CommunityMedia {
  return {
    id: number(row.id), title: text(row.title), description: text(row.description),
    mediaType: row.media_type === "audio" || row.media_type === "video" || row.media_type === "document" ? row.media_type : "image",
    fileUrl: text(row.file_url), thumbnailUrl: text(row.thumbnail_url), status: status(row.status), createdAt: text(row.created_at),
  };
}
function mapStaff(row: Row): CommunityStaff {
  return {
    id: number(row.id), name: text(row.name), roleTitle: text(row.role_title), bio: text(row.bio),
    photoUrl: text(row.photo_url), sortOrder: number(row.sort_order), status: status(row.status), createdAt: text(row.created_at),
  };
}
function mapDonation(row: Row): CommunityDonation {
  return {
    id: number(row.id), amountToman: number(row.amount_toman), purpose: text(row.purpose), receivedAt: text(row.received_at),
    publicNote: text(row.public_note), status: row.status === "hidden" ? "hidden" : "verified", createdAt: text(row.created_at),
  };
}

export function listAnnouncements(publishedOnly = true, limit = 30): CommunityAnnouncement[] {
  const rows = getDb().prepare(`SELECT * FROM community_announcements ${publishedOnly ? "WHERE status = 'published'" : ""} ORDER BY is_pinned DESC, COALESCE(published_at, created_at) DESC, id DESC LIMIT ?`).all(limit) as Row[];
  return rows.map(mapAnnouncement);
}
export function getAnnouncement(id: number, publishedOnly = true) {
  const row = getDb().prepare(`SELECT * FROM community_announcements WHERE id = ? ${publishedOnly ? "AND status = 'published'" : ""}`).get(id) as Row | undefined;
  return row ? mapAnnouncement(row) : null;
}
export function listEvents(publishedOnly = true, limit = 80): CommunityEvent[] {
  const rows = getDb().prepare(`SELECT * FROM community_events ${publishedOnly ? "WHERE status = 'published'" : ""} ORDER BY starts_at ASC, id DESC LIMIT ?`).all(limit) as Row[];
  return rows.map(mapEvent);
}
export function getEvent(id: number, publishedOnly = true) {
  const row = getDb().prepare(`SELECT * FROM community_events WHERE id = ? ${publishedOnly ? "AND status = 'published'" : ""}`).get(id) as Row | undefined;
  return row ? mapEvent(row) : null;
}
export function listMedia(publishedOnly = true, limit = 100): CommunityMedia[] {
  const rows = getDb().prepare(`SELECT * FROM community_media ${publishedOnly ? "WHERE status = 'published'" : ""} ORDER BY created_at DESC, id DESC LIMIT ?`).all(limit) as Row[];
  return rows.map(mapMedia);
}
export function listStaff(publishedOnly = true): CommunityStaff[] {
  const rows = getDb().prepare(`SELECT * FROM community_staff ${publishedOnly ? "WHERE status = 'published'" : ""} ORDER BY sort_order ASC, id ASC`).all() as Row[];
  return rows.map(mapStaff);
}
export function listPublicDonations(limit = 50): CommunityDonation[] {
  const rows = getDb().prepare("SELECT * FROM community_donations WHERE status = 'verified' ORDER BY received_at DESC, id DESC LIMIT ?").all(limit) as Row[];
  return rows.map(mapDonation);
}
export function publicDonationSummary() {
  const row = getDb().prepare("SELECT COUNT(*) AS count, COALESCE(SUM(amount_toman), 0) AS total FROM community_donations WHERE status = 'verified'").get() as { count: number; total: number };
  return { count: row.count, totalToman: row.total };
}

export type CommunityCollection = "announcements" | "events" | "media" | "staff" | "messages" | "pledges" | "donations";
export function listAdminCollection(collection: CommunityCollection, limit = 250): Record<string, unknown>[] {
  const queries: Record<CommunityCollection, string> = {
    announcements: "SELECT id,title,excerpt,body,category,status,is_pinned AS isPinned,published_at AS publishedAt,created_at AS createdAt,updated_at AS updatedAt FROM community_announcements ORDER BY updated_at DESC,id DESC LIMIT ?",
    events: "SELECT id,title,summary,details,starts_at AS startsAt,ends_at AS endsAt,location,event_kind AS eventKind,livestream_url AS livestreamUrl,stream_status AS streamStatus,status,created_at AS createdAt,updated_at AS updatedAt FROM community_events ORDER BY starts_at DESC,id DESC LIMIT ?",
    media: "SELECT id,title,description,media_type AS mediaType,file_url AS fileUrl,thumbnail_url AS thumbnailUrl,status,created_at AS createdAt,updated_at AS updatedAt FROM community_media ORDER BY created_at DESC,id DESC LIMIT ?",
    staff: "SELECT id,name,role_title AS roleTitle,bio,photo_url AS photoUrl,sort_order AS sortOrder,status,created_at AS createdAt,updated_at AS updatedAt FROM community_staff ORDER BY sort_order,id LIMIT ?",
    messages: "SELECT id,name,phone,email,subject,message,message_kind AS kind,status,consent,created_at AS createdAt FROM community_messages ORDER BY created_at DESC,id DESC LIMIT ?",
    pledges: "SELECT id,name,phone,amount_toman AS amountToman,purpose,message,status,created_at AS createdAt FROM community_pledges ORDER BY created_at DESC,id DESC LIMIT ?",
    donations: "SELECT id,amount_toman AS amountToman,purpose,received_at AS receivedAt,public_note AS publicNote,status,created_at AS createdAt FROM community_donations ORDER BY received_at DESC,id DESC LIMIT ?",
  };
  return getDb().prepare(queries[collection]).all(limit) as Record<string, unknown>[];
}

export function createCommunityRecord(collection: CommunityCollection, data: Record<string, unknown>, adminId: number) {
  const db = getDb();
  const statusValue = data.status === "published" ? "published" : "draft";
  let result: { lastInsertRowid: number | bigint };
  switch (collection) {
    case "announcements":
      result = db.prepare(`INSERT INTO community_announcements (title,excerpt,body,category,status,is_pinned,published_at,created_by)
        VALUES (?,?,?,?,?,?,CASE WHEN ?='published' THEN datetime('now') ELSE NULL END,?)`)
        .run(data.title, data.excerpt ?? "", data.body ?? "", data.category, statusValue, data.isPinned ? 1 : 0, statusValue, adminId);
      break;
    case "events":
      result = db.prepare(`INSERT INTO community_events (title,summary,details,starts_at,ends_at,location,event_kind,livestream_url,stream_status,status,created_by)
        VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
        .run(data.title, data.summary ?? "", data.details ?? "", data.startsAt, data.endsAt || null, data.location ?? "", data.eventKind ?? "religious", data.livestreamUrl ?? "", data.streamStatus ?? "scheduled", statusValue, adminId);
      break;
    case "media":
      result = db.prepare(`INSERT INTO community_media (title,description,media_type,file_url,thumbnail_url,status,created_by)
        VALUES (?,?,?,?,?,?,?)`)
        .run(data.title, data.description ?? "", data.mediaType, data.fileUrl, data.thumbnailUrl ?? "", statusValue, adminId);
      break;
    case "staff":
      result = db.prepare(`INSERT INTO community_staff (name,role_title,bio,photo_url,sort_order,status,created_by)
        VALUES (?,?,?,?,?,?,?)`)
        .run(data.name, data.roleTitle, data.bio ?? "", data.photoUrl ?? "", Number(data.sortOrder) || 0, statusValue, adminId);
      break;
    case "donations":
      result = db.prepare(`INSERT INTO community_donations (amount_toman,purpose,received_at,public_note,status,created_by)
        VALUES (?,?,?,?,?,?)`)
        .run(data.amountToman, data.purpose, data.receivedAt, data.publicNote ?? "", data.status === "hidden" ? "hidden" : "verified", adminId);
      break;
    default:
      throw new Error("This collection does not support direct creation.");
  }
  return Number(result.lastInsertRowid);
}

export function updateCommunityRecord(collection: CommunityCollection, id: number, data: Record<string, unknown>) {
  const db = getDb();
  const configs: Partial<Record<CommunityCollection, { table: string; fields: Record<string, string>; bools?: string[] }>> = {
    announcements: { table: "community_announcements", fields: { title: "title", excerpt: "excerpt", body: "body", category: "category", status: "status", isPinned: "is_pinned" }, bools: ["isPinned"] },
    events: { table: "community_events", fields: { title: "title", summary: "summary", details: "details", startsAt: "starts_at", endsAt: "ends_at", location: "location", eventKind: "event_kind", livestreamUrl: "livestream_url", streamStatus: "stream_status", status: "status" } },
    media: { table: "community_media", fields: { title: "title", description: "description", mediaType: "media_type", fileUrl: "file_url", thumbnailUrl: "thumbnail_url", status: "status" } },
    staff: { table: "community_staff", fields: { name: "name", roleTitle: "role_title", bio: "bio", photoUrl: "photo_url", sortOrder: "sort_order", status: "status" } },
    messages: { table: "community_messages", fields: { status: "status" } },
    pledges: { table: "community_pledges", fields: { status: "status" } },
    donations: { table: "community_donations", fields: { amountToman: "amount_toman", purpose: "purpose", receivedAt: "received_at", publicNote: "public_note", status: "status" } },
  };
  const config = configs[collection];
  if (!config) return false;
  const entries = Object.entries(data).filter(([key]) => key in config.fields!);
  if (!entries.length) return false;
  const assignments = entries.map(([key]) => `${config.fields![key]} = ?`);
  const values = entries.map(([key, value]) => config.bools?.includes(key) ? (value ? 1 : 0) : (key === "endsAt" && value === "" ? null : value));
  assignments.push("updated_at = datetime('now')");
  if (collection === "announcements" && data.status === "published") assignments.push("published_at = COALESCE(published_at, datetime('now'))");
  const result = db.prepare(`UPDATE ${config.table} SET ${assignments.join(", ")} WHERE id = ?`).run(...values, id);
  return result.changes > 0;
}

export function deleteCommunityRecord(collection: CommunityCollection, id: number) {
  const tables: Partial<Record<CommunityCollection, string>> = {
    announcements: "community_announcements", events: "community_events", media: "community_media", staff: "community_staff",
  };
  const table = tables[collection];
  if (!table) return false;
  return getDb().prepare(`DELETE FROM ${table} WHERE id = ?`).run(id).changes > 0;
}

export function getCommunitySettings() {
  const defaults = { contactPhone: "", contactEmail: "", instagramUrl: "", telegramUrl: "", liveUrl: "", liveStatus: "offline" };
  const rows = getDb().prepare("SELECT key,value FROM community_settings").all() as Array<{ key: string; value: string }>;
  return { ...defaults, ...Object.fromEntries(rows.map((row) => [row.key, row.value])) };
}
export function updateCommunitySettings(values: Record<string, string>) {
  const db = getDb();
  const upsert = db.prepare(`INSERT INTO community_settings (key,value,updated_at) VALUES (?,?,datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=datetime('now')`);
  const transaction = db.transaction(() => Object.entries(values).forEach(([key, value]) => upsert.run(key, value)));
  transaction();
  return getCommunitySettings();
}

export function recordCommunityView(path: string, date: string) {
  getDb().prepare(`INSERT INTO community_page_views (day,path,views) VALUES (?,?,1)
    ON CONFLICT(day,path) DO UPDATE SET views=views+1`).run(date, path);
}

export function getCommunityDashboard() {
  const db = getDb();
  const count = (table: string, where = "") => (db.prepare(`SELECT COUNT(*) AS c FROM ${table} ${where}`).get() as { c: number }).c;
  const views = db.prepare("SELECT day, SUM(views) AS views FROM community_page_views WHERE day >= date('now','-6 days') GROUP BY day ORDER BY day").all() as Array<{ day: string; views: number }>;
  const today = new Date().toISOString().slice(0, 10);
  return {
    announcements: count("community_announcements", "WHERE status='published'"),
    events: count("community_events", "WHERE status='published'"),
    media: count("community_media", "WHERE status='published'"),
    staff: count("community_staff", "WHERE status='published'"),
    messages: count("community_messages"),
    unreadMessages: count("community_messages", "WHERE status='new'"),
    pledges: count("community_pledges", "WHERE status='new'"),
    donations: count("community_donations", "WHERE status='verified'"),
    totalDonationsToman: Number((db.prepare("SELECT COALESCE(SUM(amount_toman),0) AS c FROM community_donations WHERE status='verified'").get() as { c: number }).c),
    admins: count("admins"),
    totalViews: views.reduce((sum, item) => sum + Number(item.views), 0),
    todayViews: (db.prepare("SELECT COALESCE(SUM(views),0) AS c FROM community_page_views WHERE day=?").get(today) as { c: number }).c,
    chart: views,
    latestMessages: db.prepare("SELECT id,name,subject,message_kind AS kind,status,created_at AS createdAt FROM community_messages ORDER BY created_at DESC LIMIT 5").all() as Array<Record<string, unknown>>,
  };
}

export function searchCommunity(query: string) {
  const q = query.trim().slice(0, 100);
  if (q.length < 2) return [];
  const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const db = getDb();
  const announcements = db.prepare("SELECT id,title,excerpt AS text,published_at AS date,'اطلاعیه' AS type,'/announcements' AS href FROM community_announcements WHERE status='published' AND (title LIKE ? ESCAPE '\\' OR excerpt LIKE ? ESCAPE '\\' OR body LIKE ? ESCAPE '\\') ORDER BY is_pinned DESC,published_at DESC LIMIT 8").all(like, like, like) as Array<Record<string, unknown>>;
  const events = db.prepare("SELECT id,title,summary AS text,starts_at AS date,'مراسم' AS type,'/events' AS href FROM community_events WHERE status='published' AND (title LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\' OR details LIKE ? ESCAPE '\\') ORDER BY starts_at DESC LIMIT 8").all(like, like, like) as Array<Record<string, unknown>>;
  const media = db.prepare("SELECT id,title,description AS text,created_at AS date,'رسانه' AS type,'/archive' AS href FROM community_media WHERE status='published' AND (title LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\') ORDER BY created_at DESC LIMIT 8").all(like, like) as Array<Record<string, unknown>>;
  return [...announcements, ...events, ...media].slice(0, 20);
}

export const roles: CommunityRole[] = ["owner", "editor", "finance", "media", "viewer"];
