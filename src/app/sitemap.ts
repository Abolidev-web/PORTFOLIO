import type { MetadataRoute } from "next";
import { listPosts, listProjects } from "@/lib/db/repositories";
import { siteBaseUrl } from "@/lib/paths";

// Node deployments refresh the sitemap every 5 minutes; static exports prerender it at build time.
export const revalidate = 300;

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteBaseUrl();
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/work`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/resume`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/track`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/search`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
  const projects = listProjects(true).map((project) => ({
    url: `${base}/work/${project.slug}`,
    lastModified: project.updatedAt ? new Date(`${project.updatedAt.replace(" ", "T")}Z`) : now,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));
  const posts = listPosts(true).map((post) => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: post.updatedAt ? new Date(`${post.updatedAt.replace(" ", "T")}Z`) : now,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));
  return [...staticRoutes, ...projects, ...posts];
}
