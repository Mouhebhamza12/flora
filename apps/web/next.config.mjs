import createNextIntlPlugin from "next-intl/plugin";

function toRemotePattern(urlString) {
  if (!urlString) return null;

  try {
    const url = new URL(urlString);
    const pathnameBase = url.pathname.replace(/\/$/, "");
    const pattern = {
      protocol: url.protocol.replace(":", ""),
      hostname: url.hostname,
      pathname: pathnameBase ? `${pathnameBase}/**` : "/**",
    };

    if (url.port) {
      pattern.port = url.port;
    }

    return pattern;
  } catch {
    return null;
  }
}

const apiBase =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api";
const defaultStorageUrl = `${apiBase}/storage`;

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    domains: ["localhost", "127.0.0.1"],
    remotePatterns: [
      toRemotePattern(defaultStorageUrl),
      toRemotePattern("http://localhost:9000/flora-images"),
      toRemotePattern(process.env.NEXT_PUBLIC_STORAGE_PUBLIC_URL),
      toRemotePattern(process.env.NEXT_PUBLIC_S3_PUBLIC_URL),
    ].filter(Boolean),
  },
  async headers() {
    const forceHttps = process.env.FORCE_HTTPS === "true";
    const isProd = process.env.NODE_ENV === "production";

    const cspDirectives = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https: http:",
      "font-src 'self' data:",
      "connect-src 'self' https: http: ws: wss:",
      ...(forceHttps ? ["upgrade-insecure-requests"] : []),
    ];

    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "no-referrer" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), payment=()",
      },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "Cross-Origin-Resource-Policy", value: "same-site" },
      { key: "Content-Security-Policy", value: cspDirectives.join("; ") },
      ...(forceHttps
        ? [
            {
              key: "Strict-Transport-Security",
              value: "max-age=31536000; includeSubDomains",
            },
          ]
        : []),
    ];

    return [
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        source: "/:locale/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
