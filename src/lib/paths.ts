import type { Locale } from "@/lib/db/types";

export const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";
export const STATIC_LOCALE: Locale = process.env.NEXT_PUBLIC_STATIC_LOCALE === "en" ? "en" : "fa";

export function normalizeBasePath(raw?: string | null): string {
  const value = (raw || "").trim();
  if (!value || value === "/") return "";
  const withLeading = value.startsWith("/") ? value : `/${value}`;
  return withLeading.replace(/\/+$/, "");
}

export const BASE_PATH = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

/** Prefix root-relative asset/API URLs for sub-path static hosting (e.g. /PORTFOLIO on GitHub Pages). */
export function withBasePath(basePath: string, target: string): string {
  const base = normalizeBasePath(basePath);
  if (!base || !target.startsWith("/") || target.startsWith("//")) return target;
  if (target === base || target.startsWith(`${base}/`) || target.startsWith(`${base}?`) || target.startsWith(`${base}#`)) {
    return target;
  }
  return `${base}${target}`;
}

export function assetPath(target: string): string {
  return withBasePath(BASE_PATH, target);
}

export function vcardHref(): string {
  return assetPath(IS_STATIC_EXPORT ? "/syed-abolfazl.vcf" : "/api/vcard");
}

export function searchFormAction(): string {
  const base = assetPath("/search");
  return IS_STATIC_EXPORT ? `${base}/` : base;
}

export function siteBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function absoluteSiteUrl(target = "/"): string {
  if (/^https?:\/\//i.test(target)) return target;
  return `${siteBaseUrl()}${target.startsWith("/") ? target : `/${target}`}`;
}

/**
 * Next resolves root-relative canonicals against the origin, dropping a project sub-path such as /PORTFOLIO.
 * Use an absolute canonical whenever the configured site URL lives below the origin root.
 */
export function canonicalHref(target: string): string {
  const base = siteBaseUrl();
  let hasSubPath = IS_STATIC_EXPORT;
  try {
    hasSubPath = hasSubPath || new URL(base).pathname.replace(/\/+$/, "") !== "";
  } catch {
    // Fall back to relative canonical for malformed local URLs.
  }
  return hasSubPath ? absoluteSiteUrl(target) : target;
}

/** Map the current URL between the Persian static tree (<base>/) and English static tree (<base>/en/). */
export function staticLocaleTarget(
  basePath: string,
  location: { pathname: string; search?: string; hash?: string },
  nextLocale: Locale,
): string {
  const current = normalizeBasePath(basePath);
  const isEnglishTree = current === "/en" || current.endsWith("/en");
  const faBase = isEnglishTree ? current.slice(0, -3) : current;
  const targetBase = nextLocale === "en" ? `${faBase}/en` : faBase;

  let rest = location.pathname || "/";
  if (current && (rest === current || rest.startsWith(`${current}/`))) rest = rest.slice(current.length);
  if (!rest || rest === "/index.html") rest = "/";
  if (!rest.startsWith("/")) rest = `/${rest}`;

  return `${targetBase}${rest}${location.search || ""}${location.hash || ""}`;
}
