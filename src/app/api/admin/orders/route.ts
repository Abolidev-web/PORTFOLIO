import { NextResponse } from "next/server";
import { listOrders } from "@/lib/db/repositories";
import type { OrderStatus } from "@/lib/db/types";
import { errorResponse } from "@/lib/errors";
import { requireCommunityPermission } from "@/lib/community/permissions";

export const runtime = "nodejs";
const statuses = new Set(["new", "reviewing", "quoted", "in_progress", "completed", "cancelled"]);

export async function GET(request: Request) {
  try {
    await requireCommunityPermission("settings");
    const url = new URL(request.url);
    const rawStatus = url.searchParams.get("status") || "all";
    const status = statuses.has(rawStatus) ? (rawStatus as OrderStatus) : "all";
    const query = (url.searchParams.get("q") || "").slice(0, 100);
    return NextResponse.json({ ok: true, orders: listOrders({ status, query }) });
  } catch (error) {
    return errorResponse(error);
  }
}
