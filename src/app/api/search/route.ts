import { NextResponse } from "next/server";
import { searchSite } from "@/lib/db/repositories";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") || "").trim().slice(0, 80);
  const locale = url.searchParams.get("locale") === "en" ? "en" : "fa";
  return NextResponse.json(
    { ok: true, query, results: searchSite(query, locale) },
    { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=60" } },
  );
}
