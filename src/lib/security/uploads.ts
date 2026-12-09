import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getDb, resolveUploadDir, type SqliteDatabase } from "@/lib/db/connection";
import { AppError } from "@/lib/errors";

export type UploadKind = "order" | "portrait" | "media";

export const ORDER_UPLOAD_MAX_BYTES = 8 * 1024 * 1024;
export const MEDIA_UPLOAD_MAX_BYTES = 5 * 1024 * 1024;

interface FileRule {
  ext: string;
  mime: string;
  label: string;
}

function startsWithBytes(buffer: Buffer, signature: number[], offset = 0) {
  return signature.every((byte, index) => buffer[offset + index] === byte);
}

export function detectAllowedFile(originalName: string, declaredMime: string, buffer: Buffer, kind: UploadKind): FileRule {
  const extension = path.extname(originalName).toLowerCase();
  const image = kind !== "order";

  if (startsWithBytes(buffer, [0xff, 0xd8, 0xff]) && (extension === ".jpg" || extension === ".jpeg")) {
    return { ext: ".jpg", mime: "image/jpeg", label: "JPEG" };
  }
  if (
    buffer.length >= 8 &&
    startsWithBytes(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) &&
    extension === ".png"
  ) {
    return { ext: ".png", mime: "image/png", label: "PNG" };
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP" &&
    extension === ".webp"
  ) {
    return { ext: ".webp", mime: "image/webp", label: "WebP" };
  }

  if (image) {
    throw new AppError(422, "Portrait/media uploads must be genuine JPG, PNG or WebP images.", "INVALID_FILE_TYPE");
  }

  if (buffer.subarray(0, 5).toString("ascii") === "%PDF-" && extension === ".pdf") {
    return { ext: ".pdf", mime: "application/pdf", label: "PDF" };
  }
  if (startsWithBytes(buffer, [0x50, 0x4b, 0x03, 0x04]) && (extension === ".zip" || extension === ".docx")) {
    return {
      ext: extension,
      mime: extension === ".zip" ? "application/zip" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      label: extension === ".zip" ? "ZIP" : "DOCX",
    };
  }
  if (startsWithBytes(buffer, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]) && extension === ".doc") {
    return { ext: ".doc", mime: "application/msword", label: "DOC" };
  }
  if (extension === ".txt" || extension === ".md") {
    const sample = buffer.subarray(0, Math.min(buffer.length, 4096));
    if (!sample.includes(0) && !/[\u0001-\u0008\u000e-\u001f]/.test(sample.toString("utf8"))) {
      return { ext: extension, mime: "text/plain; charset=utf-8", label: "Text" };
    }
  }

  void declaredMime;
  throw new AppError(
    422,
    "Allowed brief files: PDF, DOC, DOCX, ZIP, TXT, MD, JPG, PNG or WebP (extension and file signature must match).",
    "INVALID_FILE_TYPE",
  );
}

export async function storeUploadedFile(
  file: File,
  kind: UploadKind,
  db: SqliteDatabase = getDb(),
) {
  const maxBytes = kind === "order" ? ORDER_UPLOAD_MAX_BYTES : MEDIA_UPLOAD_MAX_BYTES;
  if (file.size <= 0) throw new AppError(422, "The selected file is empty.", "EMPTY_FILE");
  if (file.size > maxBytes) {
    throw new AppError(413, `File exceeds the ${Math.floor(maxBytes / 1024 / 1024)} MB limit.`, "FILE_TOO_LARGE");
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const rule = detectAllowedFile(file.name, file.type, buffer, kind);
  const id = randomUUID();
  const prefix = kind === "order" ? "ord" : "pub";
  const storedName = `${prefix}-${id}${rule.ext}`;
  const uploadDir = resolveUploadDir();
  fs.mkdirSync(uploadDir, { recursive: true, mode: 0o700 });
  const destination = path.join(uploadDir, storedName);
  fs.writeFileSync(destination, buffer, { mode: 0o600, flag: "wx" });

  try {
    const originalName = path.basename(file.name).replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 180) || `upload${rule.ext}`;
    db.prepare(`
      INSERT INTO uploads (id, stored_name, original_name, mime_type, size, kind, is_public)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, storedName, originalName, rule.mime, buffer.length, kind, kind === "order" ? 0 : 1);
  } catch (error) {
    fs.rmSync(destination, { force: true });
    throw error;
  }

  return {
    id,
    storedName,
    originalName: path.basename(file.name).slice(0, 180),
    mimeType: rule.mime,
    size: buffer.length,
    url: kind === "order" ? null : `/api/media/${storedName}`,
  };
}

export function getUploadByStoredName(storedName: string, db: SqliteDatabase = getDb()) {
  if (!/^(pub|ord)-[a-f0-9-]{36}\.(jpg|png|webp|pdf|zip|docx|doc|txt|md)$/i.test(storedName)) return null;
  return (
    (db.prepare("SELECT * FROM uploads WHERE stored_name = ?").get(storedName) as
      | {
          id: string;
          stored_name: string;
          original_name: string;
          mime_type: string;
          size: number;
          kind: UploadKind;
          is_public: number;
        }
      | undefined) ?? null
  );
}

export function readUploadFile(storedName: string) {
  const uploadDir = path.resolve(resolveUploadDir());
  const target = path.resolve(uploadDir, path.basename(storedName));
  if (!target.startsWith(`${uploadDir}${path.sep}`) || !fs.existsSync(target)) return null;
  return fs.readFileSync(target);
}

export function removeUpload(idOrStoredName: string, db: SqliteDatabase = getDb()) {
  const row = (db
    .prepare("SELECT id, stored_name FROM uploads WHERE id = ? OR stored_name = ?")
    .get(idOrStoredName, idOrStoredName) as { id: string; stored_name: string } | undefined);
  if (!row) return;
  const referenced = db.prepare("SELECT 1 FROM orders WHERE attachment_id = ?").get(row.id);
  if (!referenced) {
    const target = path.join(resolveUploadDir(), path.basename(row.stored_name));
    fs.rmSync(target, { force: true });
    db.prepare("DELETE FROM uploads WHERE id = ?").run(row.id);
  }
}

export function safeContentDispositionFilename(name: string) {
  const ascii = name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\/\r\n]/g, "_").slice(0, 120) || "attachment";
  const encoded = encodeURIComponent(name).replace(/['()]/g, escape).slice(0, 240);
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}
