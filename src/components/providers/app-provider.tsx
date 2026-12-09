"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import type { Locale, Theme } from "@/lib/db/types";
import { dictionaries, type DictionaryKey } from "@/lib/i18n/dictionaries";
import { BASE_PATH, IS_STATIC_EXPORT, staticLocaleTarget } from "@/lib/paths";
import { LOCALE_COOKIE, THEME_COOKIE } from "@/lib/preferences";
import { cx } from "@/lib/utils";

type ToastTone = "success" | "error" | "info";
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface AppContextValue {
  locale: Locale;
  dir: "rtl" | "ltr";
  theme: Theme;
  t: (key: DictionaryKey) => string;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  toggleTheme: () => void;
  notify: (message: string, tone?: ToastTone) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function writePreference(name: string, value: string) {
  try {
    window.localStorage.setItem(name, value);
  } catch {
    // Storage can be blocked in hardened browsers; cookie + state still work.
  }
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`;
}

export function AppProvider({
  initialLocale,
  initialTheme,
  children,
}: {
  initialLocale: Locale;
  initialTheme: Theme;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const toastId = useRef(0);
  const syncedStaticTheme = useRef(false);
  const router = useRouter();
  const pathname = usePathname();

  const applyDom = useCallback((nextLocale: Locale, nextTheme: Theme) => {
    const root = document.documentElement;
    root.lang = nextLocale === "fa" ? "fa" : "en";
    root.dir = nextLocale === "fa" ? "rtl" : "ltr";
    root.dataset.theme = nextTheme;
    root.style.colorScheme = nextTheme;
  }, []);

  // Static trees prerender data-theme="dark"; sync React state from the anti-FOUC boot choice before first paint.
  useEffect(() => {
    if (!IS_STATIC_EXPORT || syncedStaticTheme.current) return;
    syncedStaticTheme.current = true;
    const frame = requestAnimationFrame(() => {
      let stored = "";
      try {
        stored = window.localStorage.getItem(THEME_COOKIE) || "";
      } catch {
        // Fall back to the theme already applied on <html> by the boot script (cookie).
      }
      const candidate = stored || document.documentElement.dataset.theme || "";
      if ((candidate === "light" || candidate === "dark") && candidate !== theme) {
        setThemeState(candidate);
        applyDom(locale, candidate);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [applyDom, locale, theme]);

  useEffect(() => {
    applyDom(locale, theme);
  }, [applyDom, locale, theme]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setSearchOpen(false));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const t = useCallback((key: DictionaryKey) => dictionaries[locale][key] || dictionaries.en[key], [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      writePreference(LOCALE_COOKIE, next);
      if (IS_STATIC_EXPORT) {
        window.location.assign(staticLocaleTarget(BASE_PATH, window.location, next));
        return;
      }
      setLocaleState(next);
      applyDom(next, theme);
      router.refresh();
    },
    [applyDom, locale, router, theme],
  );

  const toggleLocale = useCallback(() => setLocale(locale === "fa" ? "en" : "fa"), [locale, setLocale]);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    writePreference(THEME_COOKIE, next);
    setThemeState(next);
    applyDom(locale, next);
  }, [applyDom, locale, theme]);

  const dismissToast = useCallback((id: number) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = "info") => {
      const id = ++toastId.current;
      setToasts((items) => [...items.slice(-2), { id, message, tone }]);
      window.setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target?.matches("input, textarea, select, [contenteditable='true']");
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!pathname.startsWith("/admin")) setSearchOpen((open) => !open);
      } else if (event.key === "/" && !isTyping && !pathname.startsWith("/admin")) {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pathname]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canObserve = !reduceMotion && "IntersectionObserver" in window;
    const observer = canObserve
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer?.unobserve(entry.target);
              }
            }
          },
          { threshold: 0.06, rootMargin: "0px 0px -30px 0px" },
        )
      : null;

    const register = (node: HTMLElement) => {
      if (node.dataset.revealBound === "true") return;
      node.dataset.revealBound = "true";
      if (!observer) {
        node.classList.add("is-visible");
        return;
      }
      node.classList.add("reveal-ready");
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
        requestAnimationFrame(() => node.classList.add("is-visible"));
      } else {
        observer.observe(node);
      }
    };

    const scan = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches("[data-reveal]")) register(root);
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach(register);
    };
    scan(document);

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) scan(node);
        });
      }
    });
    mutations.observe(document.getElementById("main-content") || document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer?.disconnect();
    };
  }, [pathname, locale]);

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      dir: locale === "fa" ? "rtl" : "ltr",
      theme,
      t,
      setLocale,
      toggleLocale,
      toggleTheme,
      notify,
      searchOpen,
      setSearchOpen,
    }),
    [locale, theme, t, setLocale, toggleLocale, toggleTheme, notify, searchOpen],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="toast-region" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => {
          const Icon = toast.tone === "success" ? CheckCircle2 : toast.tone === "error" ? XCircle : Info;
          return (
            <div key={toast.id} className={cx("toast", `toast-${toast.tone}`)} role="status">
              <Icon size={18} aria-hidden="true" />
              <span>{toast.message}</span>
              <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Close notification">
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
