import { describe, expect, it } from "vitest";
import { getSettings } from "@/lib/db/repositories";
import { getDb } from "@/lib/db/connection";
import { canonicalHref, normalizeBasePath, staticLocaleTarget, withBasePath } from "@/lib/paths";
import { searchStaticIndex, type StaticSearchIndex } from "@/lib/static-search";
import { buildVcard } from "@/lib/vcard";

describe("static GitHub Pages helpers", () => {
  it("normalizes and prefixes sub-path assets without double-prefixing", () => {
    expect(normalizeBasePath("")).toBe("");
    expect(normalizeBasePath("/")).toBe("");
    expect(normalizeBasePath("PORTFOLIO/en/")).toBe("/PORTFOLIO/en");
    expect(withBasePath("/PORTFOLIO", "/images/projects/a.jpg")).toBe("/PORTFOLIO/images/projects/a.jpg");
    expect(withBasePath("/PORTFOLIO", "/PORTFOLIO/images/projects/a.jpg")).toBe("/PORTFOLIO/images/projects/a.jpg");
    expect(withBasePath("/PORTFOLIO/", "/search-index.json")).toBe("/PORTFOLIO/search-index.json");
    expect(withBasePath("/PORTFOLIO", "https://example.com/x.png")).toBe("https://example.com/x.png");
    expect(withBasePath("/PORTFOLIO", "//cdn.example.com/x.png")).toBe("//cdn.example.com/x.png");
    expect(withBasePath("", "/api/search?q=x")).toBe("/api/search?q=x");
  });

  it("maps every route between FA and EN static trees while preserving query and hash", () => {
    expect(staticLocaleTarget("/PORTFOLIO", { pathname: "/PORTFOLIO/" }, "en")).toBe("/PORTFOLIO/en/");
    expect(staticLocaleTarget("/PORTFOLIO/en", { pathname: "/PORTFOLIO/en/" }, "fa")).toBe("/PORTFOLIO/");
    expect(
      staticLocaleTarget("/PORTFOLIO", { pathname: "/PORTFOLIO/work/atelier-personal-concept/" }, "en"),
    ).toBe("/PORTFOLIO/en/work/atelier-personal-concept/");
    expect(
      staticLocaleTarget("/PORTFOLIO/en", { pathname: "/PORTFOLIO/en/search/", search: "?q=next", hash: "#top" }, "fa"),
    ).toBe("/PORTFOLIO/search/?q=next#top");
    expect(staticLocaleTarget("", { pathname: "/" }, "en")).toBe("/en/");
    expect(staticLocaleTarget("/en", { pathname: "/en/work/" }, "fa")).toBe("/work/");
  });

  it("filters the static search index with per-type caps, Persian normalization and 14-result ceiling", () => {
    const index: StaticSearchIndex = {
      version: 1,
      generatedAt: "2026-12-09T00:00:00.000Z",
      entries: [
        {
          type: "service",
          href: "/?service=wordpress-design#order",
          isSample: false,
          fa: { title: "طراحی سایت وردپرس", excerpt: "راه‌اندازی فروشگاه", category: "خدمت", haystack: "طراحی سایت وردپرس\nراه‌اندازی" },
          en: { title: "WordPress Website Design", excerpt: "Store setup", category: "Service", haystack: "WordPress Website Design\nStore setup" },
        },
        {
          type: "post",
          href: "/blog/wordpress-vs-custom-nextjs",
          isSample: true,
          fa: { title: "وردپرس یا Next.js", excerpt: "مقایسه کامل", category: "راهنما", haystack: "وردپرس یا Next.js\nکدنویسی اختصاصی" },
          en: { title: "WordPress vs custom Next.js", excerpt: "Comparison", category: "Guide", haystack: "WordPress vs custom Next.js\nCustom engineering" },
        },
        ...Array.from({ length: 8 }, (_, i): StaticSearchIndex["entries"][number] => ({
          type: "project",
          href: `/work/p-${i}`,
          isSample: true,
          fa: { title: `کانسپت فروشگاهی ${i}`, excerpt: "وردپرس فارسي", category: "ecommerce", haystack: `کانسپت ${i}\nوردپرس فارسي` },
          en: { title: `Commerce concept ${i}`, excerpt: "WordPress build", category: "ecommerce", haystack: `Commerce ${i}\nWordPress build` },
        })),
      ],
    };

    expect(searchStaticIndex(index, "w", "fa")).toEqual([]);
    const faResults = searchStaticIndex(index, "وردپرس", "fa");
    expect(faResults).toHaveLength(7);
    expect(faResults.filter((item) => item.type === "project")).toHaveLength(5);
    expect(faResults[0]?.type).toBe("service");

    // Arabic Yeh in query matches Persian Yeh in content and vice versa.
    expect(searchStaticIndex(index, "فارسی", "fa").length).toBe(5);
    const enResults = searchStaticIndex(index, "WordPress", "en");
    expect(enResults[0]?.title).toBe("WordPress Website Design");
    expect(searchStaticIndex(index, "کدنویسی", "en")[0]?.href).toBe("/blog/wordpress-vs-custom-nextjs");
  });

  it("builds an escaped UTF-8 BOM vCard shared by the API route and static export", () => {
    const settings = { ...getSettings(getDb(":memory:")), ownerNameEn: "SYED; ABOLFAZL, Dev", email: "hi@example.com" };
    const card = buildVcard(settings, "https://abolidev-web.github.io/PORTFOLIO/", new Date("2026-12-09T12:00:00.000Z"));
    expect(card.startsWith("\uFEFFBEGIN:VCARD\r\nVERSION:3.0\r\n")).toBe(true);
    expect(card).toContain("FN:SYED\\; ABOLFAZL\\, Dev\r\n");
    expect(card).toContain("URL:https://abolidev-web.github.io/PORTFOLIO\r\n");
    expect(card).toContain("EMAIL;TYPE=INTERNET,WORK:hi@example.com\r\n");
    expect(card.endsWith("END:VCARD\r\n")).toBe(true);
    expect(canonicalHref("/work")).toBe("/work");
  });
});
