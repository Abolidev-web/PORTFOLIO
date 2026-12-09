"use client";

import { useRef, useState } from "react";
import { Check, Image as ImageIcon, Images, LoaderCircle, Trash2, Upload, X } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cx } from "@/lib/utils";

const presetImages = [
  { url: "/images/projects/atelier-concept.jpg", label: "تحریریه‌ای / شخصی" },
  { url: "/images/projects/nova-commerce-concept.jpg", label: "فروشگاهی تیره" },
  { url: "/images/projects/vertex-corporate-concept.jpg", label: "شرکتی / انرژی" },
  { url: "/images/projects/aria-service-concept.jpg", label: "خدماتی / رزرو" },
  { url: "/images/projects/orbit-custom-concept.jpg", label: "داشبورد اختصاصی" },
  { url: "/images/projects/noor-wordpress-concept.jpg", label: "وردپرس / مجله" },
];

interface MediaItem {
  id: string;
  name: string;
  url: string;
  size: number;
}

export function ImageField({
  value,
  onChange,
  kind = "media",
  allowPresets = true,
  portrait = false,
  error,
}: {
  value: string;
  onChange: (url: string) => void;
  kind?: "media" | "portrait";
  allowPresets?: boolean;
  portrait?: boolean;
  error?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [localError, setLocalError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { notify } = useApp();

  async function upload(file?: File | null) {
    if (!file) return;
    setLocalError("");
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["jpg", "jpeg", "png", "webp"].includes(ext || "")) {
      setLocalError("فقط JPG، PNG یا WebP معتبر انتخاب کنید.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLocalError("حجم تصویر نباید بیش از ۵ مگابایت باشد.");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("kind", kind);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await response.json()) as { upload?: { id: string; originalName: string; url: string; size: number }; message?: string };
      if (!response.ok || !data.upload?.url) throw new Error(data.message || "upload");
      onChange(data.upload.url);
      setMedia((items) => [{ id: data.upload!.id, name: data.upload!.originalName, url: data.upload!.url!, size: data.upload!.size }, ...items]);
      notify(kind === "portrait" ? "عکس اصلی بارگذاری شد؛ برای انتشار، تنظیمات را ذخیره کنید." : "تصویر بارگذاری و انتخاب شد.", "success");
    } catch {
      setLocalError("بارگذاری تصویر انجام نشد. فرمت واقعی فایل و حجم آن را بررسی کنید.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function loadLibrary() {
    setPickerOpen((open) => !open);
    try {
      const response = await fetch("/api/admin/media");
      const data = (await response.json()) as { media?: MediaItem[] };
      if (response.ok && data.media) setMedia(data.media);
    } catch {
      // Presets remain usable even if uploaded media list cannot be refreshed.
    }
  }

  async function deleteMedia(item: MediaItem) {
    setDeletingId(item.id);
    setLocalError("");
    try {
      const response = await fetch(`/api/admin/media/${encodeURIComponent(item.id)}`, { method: "DELETE" });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        notify(data.message || "حذف رسانه انجام نشد.", "error");
        return;
      }
      setMedia((items) => items.filter((entry) => entry.id !== item.id));
      if (value === item.url) onChange("");
      notify("رسانه استفاده‌نشده حذف شد.", "success");
    } catch {
      notify("ارتباط برای حذف رسانه برقرار نشد.", "error");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <div className={cx("admin-image-field", portrait && "is-portrait")}>
      <input ref={inputRef} type="file" className="sr-only" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(e) => void upload(e.target.files?.[0])} tabIndex={-1} />
      <div className="admin-image-preview">
        {value ? (
          <>
            <img src={value} alt="پیش‌نمایش تصویر انتخاب‌شده" />
            <button type="button" className="admin-image-remove" onClick={() => onChange("")} aria-label="حذف انتخاب تصویر"><X size={15} /></button>
          </>
        ) : (
          <div><ImageIcon size={24} /><span>تصویری انتخاب نشده</span></div>
        )}
      </div>
      <div className="admin-image-controls">
        <input value={value} onChange={(e) => onChange(e.target.value)} dir="ltr" placeholder="/images/projects/… یا /api/media/…" aria-label="نشانی تصویر" />
        <div className="admin-image-buttons">
          <button type="button" className="admin-btn admin-btn-primary admin-btn-sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
            {uploading ? <LoaderCircle size={15} className="spin" /> : <Upload size={15} />}{uploading ? "در حال بارگذاری…" : kind === "portrait" ? "بارگذاری عکس واقعی" : "بارگذاری تصویر"}
          </button>
          <button type="button" className="admin-btn admin-btn-secondary admin-btn-sm" onClick={() => void loadLibrary()}><Images size={15} />کتابخانه</button>
          {value && <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => onChange("")}>پاک کردن</button>}
        </div>
        <small> JPG، PNG یا WebP · حداکثر ۵ مگابایت · امضای واقعی فایل بررسی می‌شود.{portrait ? " هیچ فیلتر یا تغییر چهره‌ای اعمال نمی‌شود." : ""}</small>
        {(error || localError) && <p className="admin-field-error">{error || localError}</p>}
      </div>

      {pickerOpen && (
        <div className="admin-media-library">
          {allowPresets && (
            <div>
              <p>کاورهای مفهومی موجود</p>
              <div className="admin-media-grid">
                {presetImages.map((item) => (
                  <button key={item.url} type="button" className={cx(value === item.url && "is-selected")} onClick={() => { onChange(item.url); setPickerOpen(false); }}>
                    <img src={item.url} alt="" /><span>{item.label}</span>{value === item.url && <Check size={14} />}
                  </button>
                ))}
              </div>
            </div>
          )}
          {media.length > 0 && (
            <div>
              <p>بارگذاری‌های قبلی</p>
              <div className="admin-media-grid">
                {media.map((item) => (
                  <div key={item.id} className={cx("admin-media-item", value === item.url && "is-selected")}>
                    <button type="button" onClick={() => { onChange(item.url); setPickerOpen(false); }}>
                      <img src={item.url} alt="" /><span dir="auto">{item.name}</span>{value === item.url && <Check size={14} />}
                    </button>
                    <button
                      type="button"
                      className="admin-media-delete"
                      onClick={() => void deleteMedia(item)}
                      disabled={deletingId === item.id}
                      aria-label={`حذف ${item.name}`}
                      title="حذف دائمی در صورت عدم استفاده"
                    >
                      {deletingId === item.id ? <LoaderCircle size={12} className="spin" /> : <Trash2 size={12} />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {!allowPresets && media.length === 0 && <p className="admin-muted">هنوز رسانه بارگذاری‌شده‌ای وجود ندارد.</p>}
        </div>
      )}
    </div>
  );
}
