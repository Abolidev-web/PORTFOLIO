import type { Metadata } from "next";
import { OrdersManager } from "@/components/admin/orders-manager";
import { listOrders, listPackages, listServices } from "@/lib/db/repositories";
import type { OrderStatus } from "@/lib/db/types";
import { notificationConfiguration } from "@/lib/notifications/service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "سفارش‌ها" };

const validStatuses = new Set(["all", "new", "reviewing", "quoted", "in_progress", "completed", "cancelled"]);

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string | string[]; status?: string | string[]; q?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawStatus = typeof params.status === "string" ? params.status : "all";
  const status = validStatuses.has(rawStatus) ? rawStatus : "all";
  const query = typeof params.q === "string" ? params.q.slice(0, 100) : "";
  const rawOrder = Number(typeof params.order === "string" ? params.order : 0);
  const initialOrderId = Number.isInteger(rawOrder) && rawOrder > 0 ? rawOrder : undefined;
  const orders = listOrders({ status: status as OrderStatus | "all", query, limit: 250 });

  return (
    <OrdersManager
      key={`${status}:${query}:${initialOrderId || ""}`}
      initialOrders={orders}
      initialOrderId={initialOrderId}
      initialStatus={status}
      initialQuery={query}
      services={listServices(false)}
      packages={listPackages(false)}
      notificationConfig={notificationConfiguration()}
    />
  );
}
