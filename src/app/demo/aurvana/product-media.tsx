import { useEffect, useRef, useState, type Touch, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, X } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { assetPath } from "@/lib/paths";
import { formatNumber } from "@/lib/utils";
import { Modal } from "./modal";
import { finishNames, photo, type Finish } from "./product";
import styles from "./aurvana.module.css";

const views = [
  { id: "hero", fa: "نمای سه‌رخ", en: "Three-quarter view" },
  { id: "front", fa: "نمای روبه‌رو", en: "Front view" },
  { id: "flat", fa: "گوشی‌های چرخیده", en: "Ear cups folded flat" },
] as const;

export function ProductGallery({ finish }: { finish: Finish }) {
  const { locale } = useApp();
  const fa = locale === "fa";
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const start = useRef<Touch | null>(null);
  const Previous = fa ? ChevronRight : ChevronLeft;
  const Next = fa ? ChevronLeft : ChevronRight;
  const view = views[index];
  const label = `Aurvana One · ${finishNames[finish][locale]} · ${view[locale]}`;
  const close = fa ? "بستن تصویر" : "Close image";
  const move = (by: number) => setIndex((current) => (current + by + views.length) % views.length);

  function swipe(event: TouchEvent) {
    if (!start.current) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.current.clientX;
    const dy = touch.clientY - start.current.clientY;
    start.current = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    if (event.cancelable) event.preventDefault();
    move((dx < 0 ? 1 : -1) * (fa ? -1 : 1));
  }

  function gallery(large: boolean) {
    return (
      <>
        <button
          className={styles.stage}
          aria-label={large ? close : `${fa ? "بزرگ‌نمایی" : "Enlarge"}: ${label}`}
          onClick={() => setExpanded(!large)}
          onTouchStart={(event) => { start.current = event.touches.length === 1 ? event.touches[0] : null; }}
          onTouchEnd={swipe}
        >
          <img key={`${finish}-${view.id}`} src={photo(finish, view.id)} alt={label} fetchPriority="high" draggable={false} />
          {!large && <Maximize2 size={16} aria-hidden="true" />}
        </button>
        <div className={styles.thumbnails}>
          <button className={styles.iconButton} aria-label={fa ? "تصویر قبلی" : "Previous image"} onClick={() => move(-1)}><Previous /></button>
          {views.map((shot, i) => (
            <button key={shot.id} className={styles.thumb} aria-pressed={i === index} aria-label={shot[locale]} onClick={() => setIndex(i)}>
              <img src={photo(finish, shot.id)} alt="" />
            </button>
          ))}
          <button className={styles.iconButton} aria-label={fa ? "تصویر بعدی" : "Next image"} onClick={() => move(1)}><Next /></button>
        </div>
        <span className="sr-only" aria-live="polite">{label}</span>
      </>
    );
  }

  return (
    <div
      className={styles.gallery}
      id="gallery"
      role="group"
      aria-label={fa ? "گالری هدفون" : "Headphone gallery"}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") move(fa ? -1 : 1);
        if (event.key === "ArrowLeft") move(fa ? 1 : -1);
      }}
    >
      {gallery(false)}
      {expanded && (
        <Modal label={fa ? "نمای بزرگ محصول" : "Expanded product view"} className={styles.lightbox} onDismiss={() => setExpanded(false)}>
          <div className={styles.viewer}>
            <div className={styles.viewerTop}>
              <span>Aurvana One · {finishNames[finish][locale]}</span>
              <button className={styles.iconButton} onClick={() => setExpanded(false)} aria-label={close}><X /></button>
            </div>
            {gallery(true)}
          </div>
        </Modal>
      )}
    </div>
  );
}

const bars = [4, 8, 13, 9, 5, 13, 19, 27, 20, 10, 15, 8, 4, 7, 14, 23, 16, 24, 12, 8, 4, 7, 12, 16, 9, 5, 7, 3];

export function SoundPreview() {
  const { locale, notify } = useApp();
  const fa = locale === "fa";
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const remaining = Math.max(0, 20 - Math.floor(seconds));
  const label = playing ? (fa ? "توقف صدا" : "Pause sample") : (fa ? "پخش نمونه صدا" : "Play sample");

  useEffect(() => {
    const player = audio.current;
    return () => player?.pause();
  }, []);

  async function toggle() {
    const player = audio.current!;
    if (!player.paused) return player.pause();
    try {
      await player.play();
    } catch {
      notify(fa ? "پخش صدا ممکن نشد. دوباره امتحان کنید." : "Could not play the sample. Please try again.", "error");
    }
  }

  return (
    <div className={styles.preview}>
      <audio
        ref={audio}
        preload="none"
        src={assetPath("/audio/aurvana.mp3")}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setSeconds(0)}
        onTimeUpdate={(event) => setSeconds(event.currentTarget.currentTime)}
      />
      <button onClick={toggle}>
        <span>{playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}</span>
        {label}
        <span className={styles.wave} aria-hidden="true">
          {bars.map((height, i) => <i key={i} style={{ height }} data-played={i < seconds / 20 * bars.length} />)}
        </span>
        <small dir="ltr">{formatNumber(0, locale)}:{formatNumber(remaining, locale).padStart(2, fa ? "۰" : "0")}</small>
      </button>
    </div>
  );
}
