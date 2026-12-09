import { cookies } from "next/headers";
import type { Locale, Theme } from "@/lib/db/types";
import { IS_STATIC_EXPORT, STATIC_LOCALE } from "./paths";
import { LOCALE_COOKIE, parseLocale, parseTheme, THEME_COOKIE } from "./preferences";

export async function getRequestPreferences(): Promise<{ locale: Locale; theme: Theme }> {
  // Static exports (GitHub Pages) prerender one locale tree per build; theme is applied by the client boot script.
  if (IS_STATIC_EXPORT) return { locale: STATIC_LOCALE, theme: "dark" };
  const jar = await cookies();
  return {
    locale: parseLocale(jar.get(LOCALE_COOKIE)?.value),
    theme: parseTheme(jar.get(THEME_COOKIE)?.value),
  };
}
