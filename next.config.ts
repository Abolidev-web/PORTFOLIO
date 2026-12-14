import type { NextConfig } from "next";

const isStaticExport = process.env.STATIC_EXPORT === "true";
const rawBasePath = isStaticExport ? (process.env.NEXT_PUBLIC_BASE_PATH || "").trim() : "";
const basePath = rawBasePath === "/" ? "" : rawBasePath.replace(/\/+$/, "");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
      ...(process.env.NODE_ENV === "production" ? ["upgrade-insecure-requests"] : []),
    ].join("; "),
  },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  serverExternalPackages: ["better-sqlite3"],
  ...(isStaticExport
    ? {
        output: "export" as const,
        basePath,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {
        experimental: {
          serverActions: {
            bodySizeLimit: "9mb",
          },
          agentUpgrade: false,
        },
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: securityHeaders,
            },
            ...[
              "/api/orders/:path*",
              "/api/admin/:path*",
              "/api/auth/:path*",
              "/api/health",
              "/api/vcard",
            ].map((source) => ({
              source,
              headers: [{ key: "Cache-Control", value: "no-store" }],
            })),
          ];
        },
      }),
};

export default nextConfig;
