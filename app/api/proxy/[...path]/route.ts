import { NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL ?? "https://api.clsdev.shop";

type RouteParams = {
  params: Promise<{ path: string[] }>;
};

export async function GET(req: Request, ctx: RouteParams) {
  return handleProxy(req, ctx);
}

export async function POST(req: Request, ctx: RouteParams) {
  return handleProxy(req, ctx);
}

export async function PUT(req: Request, ctx: RouteParams) {
  return handleProxy(req, ctx);
}

export async function PATCH(req: Request, ctx: RouteParams) {
  return handleProxy(req, ctx);
}

export async function DELETE(req: Request, ctx: RouteParams) {
  return handleProxy(req, ctx);
}

async function handleProxy(req: Request, ctx: RouteParams) {
  const { path: pathParts } = await ctx.params;
  const path = pathParts.join("/");
  const { search } = new URL(req.url);
  const targetUrl = `${BACKEND_URL}/${path}${search}`;

  let body: ArrayBuffer | undefined;
  if (req.method !== "GET" && req.method !== "HEAD") {
    const buf = await req.arrayBuffer().catch(() => null);
    if (buf && buf.byteLength > 0) body = buf;
  }

  const upstreamHeaders: Record<string, string> = {};
  const contentType = req.headers.get("content-type");
  if (contentType) upstreamHeaders["Content-Type"] = contentType;
  const cookie = req.headers.get("cookie");
  if (cookie) upstreamHeaders["Cookie"] = cookie;

  try {
    const upstreamRes = await fetch(targetUrl, {
      method: req.method,
      headers: upstreamHeaders,
      body: body ? (body as BodyInit) : undefined,
      redirect: "manual",
    });

    const responseHeaders: Record<string, string> = {};
    for (const [key, value] of upstreamRes.headers.entries()) {
      if (
        key === "connection" ||
        key === "transfer-encoding" ||
        key === "content-encoding" ||
        key === "content-length"
      ) {
        continue;
      }
      if (key === "set-cookie") continue;
      responseHeaders[key] = value;
    }

    const setCookies = (upstreamRes.headers as any).getSetCookie?.() ?? [];
    const res = new NextResponse(await upstreamRes.arrayBuffer(), {
      status: upstreamRes.status,
      headers: responseHeaders,
    });
    for (const c of setCookies) {
      res.headers.append("set-cookie", c);
    }
    if (setCookies.length === 0) {
      const sc = upstreamRes.headers.get("set-cookie");
      if (sc) res.headers.append("set-cookie", sc);
    }
    return res;
  } catch (e) {
    console.error("[proxy] erro ao chamar backend:", targetUrl, e);
    return NextResponse.json(
      { message: "Backend indisponível" },
      { status: 502 },
    );
  }
}
