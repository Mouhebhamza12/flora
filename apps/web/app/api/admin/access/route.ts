import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createHash, timingSafeEqual } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cookieMaxAge = 60 * 60 * 8;
const cookiePath = "/";
const accessCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: cookieMaxAge,
  path: cookiePath
};

const accessAttempts = new Map<string, { count: number; resetAt: number }>();
const ACCESS_LIMIT = 10;
const ACCESS_WINDOW_MS = 60_000;

function safeEquals(a: string, b: string) {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

function getClientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const first = forwarded.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const now = Date.now();
  const attempt = accessAttempts.get(clientIp);
  if (!attempt || attempt.resetAt <= now) {
    accessAttempts.set(clientIp, { count: 1, resetAt: now + ACCESS_WINDOW_MS });
  } else {
    attempt.count += 1;
    if (attempt.count > ACCESS_LIMIT) {
      return NextResponse.json({ ok: false, message: "Too many attempts" }, { status: 429 });
    }
  }

  const body = await request.json().catch(() => null);
  const provided = typeof body?.key === "string" ? body.key : "";
  const expected = process.env.ADMIN_PORTAL_KEY ?? "";

  if (!expected || !provided || !safeEquals(provided, expected)) {
    return NextResponse.json({ ok: false, message: "Access denied" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("admin_access", "1", accessCookieOptions);
  return response;
}
