import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
const isProduction = process.env.NODE_ENV === "production";

const sessionCookiePath = "/";
const tokenCookiePath = "/api/admin";
const cookieMaxAgeSeconds = 60 * 60 * 8;

const baseSessionCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: isProduction,
  path: sessionCookiePath
};

const baseTokenCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: isProduction,
  path: tokenCookiePath
};

const clearSessionCookieOptions = {
  ...baseSessionCookieOptions,
  expires: new Date(0)
};

const clearTokenCookieOptions = {
  ...baseTokenCookieOptions,
  expires: new Date(0)
};

function getSessionRemainingSeconds(request: NextRequest) {
  const raw = request.cookies.get("admin_session")?.value ?? "";
  const expiresAt = Number(raw);
  if (!Number.isFinite(expiresAt)) return 0;
  const remainingMs = expiresAt - Date.now();
  return Math.max(0, Math.ceil(remainingMs / 1000));
}

function buildTokenCookieOptions(request: NextRequest) {
  const maxAge = Math.min(cookieMaxAgeSeconds, getSessionRemainingSeconds(request));
  return { ...baseTokenCookieOptions, maxAge };
}

function normalizeProxyPath(pathParts: string[] | undefined) {
  const joined = (pathParts ?? []).filter(Boolean).join("/");
  return joined.replace(/^\//, "");
}

function copyApiResponseHeaders(apiRes: Response) {
  const headers = new Headers(apiRes.headers);
  headers.delete("set-cookie");
  headers.set("cache-control", "no-store");
  return headers;
}

function unauthorizedResponse() {
  const response = NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  response.cookies.set("admin_session", "", clearSessionCookieOptions);
  response.cookies.set("admin_at", "", clearTokenCookieOptions);
  response.cookies.set("admin_rt", "", clearTokenCookieOptions);
  return response;
}

async function proxy(request: NextRequest, pathParts: string[] | undefined) {
  const normalizedPath = normalizeProxyPath(pathParts);
  if (!normalizedPath || !normalizedPath.startsWith("admin/")) {
    return NextResponse.json({ ok: false, message: "Invalid path" }, { status: 400 });
  }
  if (normalizedPath.startsWith("admin/auth/")) {
    return NextResponse.json({ ok: false, message: "Not allowed" }, { status: 403 });
  }

  const apiBase = configuredApiUrl ?? (!isProduction ? "http://localhost:4000/api" : null);
  if (!apiBase) {
    return NextResponse.json(
      { ok: false, message: "NEXT_PUBLIC_API_URL is not configured." },
      { status: 500 }
    );
  }

  const session = request.cookies.get("admin_session")?.value ?? "";
  const accessToken = request.cookies.get("admin_at")?.value ?? "";
  const refreshToken = request.cookies.get("admin_rt")?.value ?? "";

  const remaining = getSessionRemainingSeconds(request);
  if (!session || remaining === 0 || !accessToken) {
    return unauthorizedResponse();
  }

  const url = `${apiBase}/${normalizedPath}${request.nextUrl.search}`;
  const method = request.method.toUpperCase();

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const accept = request.headers.get("accept");
  if (contentType) headers.set("content-type", contentType);
  if (accept) headers.set("accept", accept);
  headers.set("authorization", `Bearer ${accessToken}`);

  const body =
    method === "GET" || method === "HEAD" ? undefined : Buffer.from(await request.arrayBuffer());

  let apiRes = await fetch(url, {
    method,
    headers,
    body,
    redirect: "manual",
    cache: "no-store"
  });

  if (apiRes.status === 401 && refreshToken) {
    const adminKey = process.env.ADMIN_PORTAL_KEY ?? "";
    const refreshRes = await fetch(`${apiBase}/admin/auth/refresh`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(adminKey ? { "x-admin-portal-key": adminKey } : {})
      },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store"
    });

    if (refreshRes.ok) {
      const data = (await refreshRes.json().catch(() => null)) as
        | { accessToken?: string; refreshToken?: string }
        | null;

      if (data?.accessToken && data?.refreshToken) {
        const retryHeaders = new Headers(headers);
        retryHeaders.set("authorization", `Bearer ${data.accessToken}`);

        apiRes = await fetch(url, {
          method,
          headers: retryHeaders,
          body,
          redirect: "manual",
          cache: "no-store"
        });

        const response = new NextResponse(apiRes.body, {
          status: apiRes.status,
          headers: copyApiResponseHeaders(apiRes)
        });
        const tokenCookieOptions = buildTokenCookieOptions(request);
        response.cookies.set("admin_at", data.accessToken, tokenCookieOptions);
        response.cookies.set("admin_rt", data.refreshToken, tokenCookieOptions);
        return response;
      }
    }

    return unauthorizedResponse();
  }

  return new NextResponse(apiRes.body, {
    status: apiRes.status,
    headers: copyApiResponseHeaders(apiRes)
  });
}

export function GET(request: NextRequest, context: { params: { path?: string[] } }) {
  return proxy(request, context.params.path);
}

export function POST(request: NextRequest, context: { params: { path?: string[] } }) {
  return proxy(request, context.params.path);
}

export function PUT(request: NextRequest, context: { params: { path?: string[] } }) {
  return proxy(request, context.params.path);
}

export function PATCH(request: NextRequest, context: { params: { path?: string[] } }) {
  return proxy(request, context.params.path);
}

export function DELETE(request: NextRequest, context: { params: { path?: string[] } }) {
  return proxy(request, context.params.path);
}
