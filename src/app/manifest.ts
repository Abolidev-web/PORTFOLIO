import type { MetadataRoute } from "next";
import { assetPath, BASE_PATH } from "@/lib/paths";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const root = `${BASE_PATH}/`;
  return {
    name: "SYED ABOLFAZL — Web Designer & Developer",
    short_name: "SYED",
    description: "Portfolio, services and project requests — سید ابوالفضل، طراح و توسعه‌دهنده وب",
    start_url: root,
    scope: root,
    display: "standalone",
    background_color: "#080B12",
    theme_color: "#176BFF",
    lang: "fa",
    dir: "rtl",
    icons: [{ src: assetPath("/icon.svg"), sizes: "any", type: "image/svg+xml" }],
  };
}
