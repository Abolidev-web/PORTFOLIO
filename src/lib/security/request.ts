import { AppError } from "@/lib/errors";

export function assertSameOrigin(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") {
    throw new AppError(403, "Cross-site request blocked.", "CSRF_BLOCKED");
  }

  const origin = request.headers.get("origin");
  if (!origin) return;

  let originHost: string;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    throw new AppError(403, "Invalid request origin.", "CSRF_BLOCKED");
  }

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim().toLowerCase();
  const requestHost = request.headers.get("host")?.trim().toLowerCase();
  const allowed = new Set([forwardedHost, requestHost].filter(Boolean));

  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      allowed.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase());
    } catch {
      // Ignore malformed optional env at request check; deployment checks surface it separately.
    }
  }

  if (!allowed.has(originHost)) {
    throw new AppError(403, "Request origin is not allowed.", "CSRF_BLOCKED");
  }
}
