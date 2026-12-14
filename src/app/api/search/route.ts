import { NextResponse } from "next/server";
import { searchCommunity } from "@/lib/community/repository";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") || "").trim().slice(0, 100);
  return NextResponse.json(
    { ok: true, query, results: searchCommunity(query) },
    { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=60" } },
  );
}
