import type { Locale, Theme } from "@/lib/db/types";

export const LOCALE_COOKIE = "syed_locale";
export const THEME_COOKIE = "syed_theme";

export function parseLocale(value: string | undefined): Locale {
  return value === "en" ? "en" : "fa";
}

export function parseTheme(value: string | undefined): Theme {
  return value === "light" ? "light" : "dark";
}
