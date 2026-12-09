import type { MetadataRoute } from "next";
import { assetPath, IS_STATIC_EXPORT, siteBaseUrl } from "@/lib/paths";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const base = siteBaseUrl();
  let origin = base;
  try {
    origin = new URL(base).origin;
  } catch {
    // Keep configured value if a non-URL local override was supplied.
  }
  const privatePaths = ["/admin", "/api/admin", "/api/auth", "/api/health"];
  if (IS_STATIC_EXPORT) privatePaths.push("/api");
  return {
    rules: [
      {
        userAgent: "*",
        allow: assetPath("/"),
        disallow: privatePaths.map((item) => assetPath(item)),
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: origin,
  };
}
