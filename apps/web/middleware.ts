import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { locales } from "./i18n";

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false
});

const accessPath = "/admin/access";
const loginPath = "/admin/login";

function getLocaleFromPathname(pathname: string) {
  const segment = pathname.split("/")[1] ?? "";
  return locales.includes(segment) ? segment : null;
}

function stripLocalePrefix(locale: string | null, pathname: string) {
  if (!locale) return pathname;
  const prefix = `/${locale}`;
  if (pathname === prefix) return "/";
  if (pathname.startsWith(`${prefix}/`)) return pathname.slice(prefix.length) || "/";
  return pathname;
}

function withLocalePrefix(locale: string | null, pathname: string) {
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (!locale) return cleanPath;
  return cleanPath === "/" ? `/${locale}` : `/${locale}${cleanPath}`;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const locale = getLocaleFromPathname(pathname);
  const rawPath = stripLocalePrefix(locale, pathname);

  // 1. Skip API and static files immediately
  // (Usually handled by matcher, but good as a safety check if matcher is broad)
  if (pathname.startsWith("/api") || pathname.startsWith("/_next")) {
    return NextResponse.next();
  }

  const isAdminPath = rawPath === "/admin" || rawPath.startsWith("/admin/");
  if (isAdminPath) {
    // Check strict paths (access/login) which are public
    const isAccess = rawPath === accessPath || rawPath.startsWith(`${accessPath}/`);
    const isLogin = rawPath === loginPath || rawPath.startsWith(`${loginPath}/`);

    if (!isAccess) {
      const hasAccess = request.cookies.get("admin_access")?.value;
      if (!hasAccess) {
        return NextResponse.redirect(
          new URL(withLocalePrefix(locale, "/access-denied"), request.url)
        );
      }
    }

    if (!isAccess && !isLogin) {
      const hasSession = request.cookies.get("admin_session")?.value;
      if (!hasSession) {
        return NextResponse.redirect(
          new URL(withLocalePrefix(locale, loginPath), request.url)
        );
      }
    }
  }

  // 3. Run i18n Middleware (handles routing/redirects)
  return intlMiddleware(request);
}

export const config = {
  // Match all pathnames except for
  // - /api (API routes)
  // - /_next (Next.js internals)
  // - /_vercel (Vercel internals)
  // - /media (static files)
  // - .*\\..* (files with extensions, e.g. favicon.ico)
  matcher: ["/((?!api|_next|_vercel|media|.*\\..*).*)"]
};
