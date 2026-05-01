import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cookieMaxAge = 60 * 60 * 8;
const sessionCookiePath = "/";
const tokenCookiePath = "/api/admin";

const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: cookieMaxAge,
  path: sessionCookiePath
};

const tokenCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: cookieMaxAge,
  path: tokenCookiePath
};

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const apiBase =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api";
  const adminKey = process.env.ADMIN_PORTAL_KEY ?? "";

  if (!apiBase) {
    return NextResponse.json({ ok: false, message: "API not configured" }, { status: 500 });
  }

  const res = await fetch(`${apiBase}/admin/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-portal-key": adminKey
    },
    body: JSON.stringify(body ?? {})
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json(data, { status: res.status });
  }

  if (data?.setupRequired) {
    return NextResponse.json(data);
  }

  if (!data?.accessToken || !data?.refreshToken) {
    return NextResponse.json(
      { ok: false, message: "Invalid login response" },
      { status: 502 }
    );
  }

  const response = NextResponse.json({ ok: true });
  const sessionExpiresAt = Date.now() + cookieMaxAge * 1000;
  response.cookies.set("admin_session", String(sessionExpiresAt), sessionCookieOptions);
  response.cookies.set("admin_at", data.accessToken, tokenCookieOptions);
  response.cookies.set("admin_rt", data.refreshToken, tokenCookieOptions);
  return response;
}
