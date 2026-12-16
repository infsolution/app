import { cookies } from "next/headers";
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
  const targetUrl = `${BACKEND_URL}/${path}`;

  // Next 15: cookies() é Promise
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  // Lê o body de forma simples. GET/HEAD não tem body.
  let body: ArrayBuffer | undefined;
  if (req.method !== "GET" && req.method !== "HEAD") {
    const buf = await req.arrayBuffer().catch(() => null);
    if (buf && buf.byteLength > 0) body = buf;
  }

  const upstreamHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // Repassa só o que o backend precisa. NÃO repassa cookie, host,
  // connection, content-length, transfer-encoding, accept-encoding.
  const contentType = req.headers.get("content-type");
  if (contentType) upstreamHeaders["Content-Type"] = contentType;

  if (token) {
    upstreamHeaders["Authorization"] = `Bearer ${token}`;
  }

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
      responseHeaders[key] = value;
    }

    const responseBody = await upstreamRes.arrayBuffer();

    return new NextResponse(responseBody, {
      status: upstreamRes.status,
      headers: responseHeaders,
    });
  } catch (e) {
    console.error("[proxy] erro ao chamar backend:", targetUrl, e);
    return NextResponse.json(
      { message: "Backend indisponível" },
      { status: 502 },
    );
  }
}
