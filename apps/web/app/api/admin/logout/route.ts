import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const sessionCookiePath = "/";
const tokenCookiePath = "/api/admin";

const clearSessionCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  expires: new Date(0),
  path: sessionCookiePath
};

const clearTokenCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  expires: new Date(0),
  path: tokenCookiePath
};

export async function POST(request: NextRequest) {
  const apiBase =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api";
  const accessToken = request.cookies.get("admin_at")?.value ?? "";

  if (apiBase && accessToken) {
    await fetch(`${apiBase}/admin/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` }
    }).catch(() => null);
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("admin_session", "", clearSessionCookieOptions);
  response.cookies.set("admin_access", "", clearSessionCookieOptions);
  response.cookies.set("admin_at", "", clearTokenCookieOptions);
  response.cookies.set("admin_rt", "", clearTokenCookieOptions);
  return response;
}
