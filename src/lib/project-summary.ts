import type { Project } from "./db/types";

// Only serialize fields used by the interactive card list; case-study prose stays on its own page.
export function projectSummary({ id, slug, category, title, summary, imageUrl, year, tags, stack, isFeatured, isSample }: Project) {
  return { id, slug, category, title, summary, imageUrl, year, tags, stack, isFeatured, isSample };
}

export type ProjectSummary = ReturnType<typeof projectSummary>;

export const aurvanaDemo = { slug: "aurvana-commerce-concept", href: "/demo/aurvana" };

export function projectDemoHref({ slug, isSample }: Pick<Project, "slug" | "isSample">) {
  return isSample && slug === aurvanaDemo.slug ? aurvanaDemo.href : null;
}
