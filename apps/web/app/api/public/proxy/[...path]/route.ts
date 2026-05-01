import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
const isProduction = process.env.NODE_ENV === "production";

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

async function proxy(request: NextRequest, pathParts: string[] | undefined) {
  const normalizedPath = normalizeProxyPath(pathParts);
  if (!normalizedPath) {
    return NextResponse.json({ ok: false, message: "Invalid path" }, { status: 400 });
  }

  // Never allow proxying admin routes from the public proxy.
  if (normalizedPath === "admin" || normalizedPath.startsWith("admin/")) {
    return NextResponse.json({ ok: false, message: "Not allowed" }, { status: 403 });
  }

  const apiBase = configuredApiUrl ?? (!isProduction ? "http://localhost:4000/api" : null);
  if (!apiBase) {
    return NextResponse.json(
      { ok: false, message: "NEXT_PUBLIC_API_URL is not configured." },
      { status: 500 }
    );
  }

  const url = `${apiBase}/${normalizedPath}${request.nextUrl.search}`;
  const method = request.method.toUpperCase();

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const accept = request.headers.get("accept");
  if (contentType) headers.set("content-type", contentType);
  if (accept) headers.set("accept", accept);

  const body =
    method === "GET" || method === "HEAD" ? undefined : Buffer.from(await request.arrayBuffer());

  let apiRes: Response;
  try {
    apiRes = await fetch(url, {
      method,
      headers,
      body,
      redirect: "manual",
      cache: "no-store"
    });
  } catch {
    return NextResponse.json({ ok: false, message: "Upstream unavailable" }, { status: 502 });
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
