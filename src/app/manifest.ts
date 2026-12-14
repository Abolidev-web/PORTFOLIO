import type { MetadataRoute } from "next";
import { assetPath } from "@/lib/paths";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "حسینیه حضرت موسی بن جعفر (ع) روستای سیوجان",
    short_name: "حسینیه سیوجان",
    description: "پایگاه رسمی اطلاع‌رسانی هیئت و مؤسسه حضرت موسی بن جعفر (ع).",
    start_url: assetPath("/"),
    scope: assetPath("/"),
    display: "standalone",
    background_color: "#FAF8F1",
    theme_color: "#0B261E",
    lang: "fa-IR",
    dir: "rtl",
    icons: [{ src: assetPath("/icon.svg"), sizes: "any", type: "image/svg+xml" }],
  };
}
