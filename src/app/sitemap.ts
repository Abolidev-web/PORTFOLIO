import type { MetadataRoute } from "next";
import { listAnnouncements, listEvents } from "@/lib/community/repository";
import { siteBaseUrl } from "@/lib/paths";

export const revalidate = 300;

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteBaseUrl();
  const now = new Date();
  const announcements = listAnnouncements(true, 100);
  const events = listEvents(true, 100);
  const latestDate = (values: string[]) => {
    const latest = values.filter(Boolean).sort().at(-1);
    return latest ? new Date(latest.includes("T") ? latest : `${latest.replace(" ", "T")}Z`) : now;
  };
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/history`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${base}/announcements`, lastModified: latestDate(announcements.map((item) => item.updatedAt)), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/events`, lastModified: latestDate(events.map((item) => item.updatedAt)), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/calendar`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/gallery`, lastModified: now, changeFrequency: "monthly", priority: 0.65 },
    { url: `${base}/archive`, lastModified: now, changeFrequency: "monthly", priority: 0.65 },
    { url: `${base}/culture`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/staff`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/donations`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/live`, lastModified: now, changeFrequency: "weekly", priority: 0.4 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
