import { listOrders } from "@/lib/db/repositories";
import { requireCommunityPermission } from "@/lib/community/permissions";

export const runtime = "nodejs";

function csvCell(value: unknown) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  const admin = await requireCommunityPermission("settings").catch(() => null);
  if (!admin) return new Response("Unauthorized", { status: 401 });
  const rows = listOrders({ limit: 500 });
  const header = [
    "tracking_code",
    "created_at",
    "status",
    "customer_name",
    "email",
    "phone",
    "company",
    "project_type",
    "package",
    "budget",
    "timeline",
    "email_status",
    "sms_status",
    "description",
  ];
  const lines = rows.map((order) =>
    [
      order.trackingCode,
      order.createdAt,
      order.status,
      order.customerName,
      order.email,
      order.phone,
      order.company,
      order.projectType,
      order.packageSlug,
      order.budget,
      order.timeline,
      order.emailStatus,
      order.smsStatus,
      order.description,
    ].map(csvCell).join(","),
  );
  return new Response(`\uFEFF${header.map(csvCell).join(",")}\r\n${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="syed-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
