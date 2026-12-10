import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND_URL =
  process.env.BACKEND_URL ?? "https://api.clsdev.shop";

async function readBody(req: Request): Promise<Uint8Array | null> {
  if (req.method === "GET" || req.method === "HEAD") {
    return null;
  }
  const contentLength = req.headers.get("content-length");
  if (contentLength === "0") {
    return null;
  }
  const chunks: Uint8Array[] = [];
  const reader = req.body?.getReader();
  if (!reader) return null;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }
  return chunks.length > 0 ? concatChunks(chunks) : null;
}

function concatChunks(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((a, b) => a + b.length, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}

export async function GET(
  req: Request,
  { params }: { params: { path: string[] } },
) {
  return handleProxy(req, params);
}

export async function POST(
  req: Request,
  { params }: { params: { path: string[] } },
) {
  return handleProxy(req, params);
}

export async function PUT(
  req: Request,
  { params }: { params: { path: string[] } },
) {
  return handleProxy(req, params);
}

export async function PATCH(
  req: Request,
  { params }: { params: { path: string[] } },
) {
  return handleProxy(req, params);
}

export async function DELETE(
  req: Request,
  { params }: { params: { path: string[] } },
) {
  return handleProxy(req, params);
}

async function handleProxy(
  req: Request,
  params: { path: string[] },
): Promise<NextResponse> {
  const path = params.path.join("/");
  const targetUrl = `${BACKEND_URL}/${path}`;

  const cookieStore = cookies();
  const token = cookieStore.get("access_token")?.value;

  const body = await readBody(req);

  const upstreamHeaders: Record<string, string> = {};
  for (const [key, value] of req.headers.entries()) {
    if (key === "host" || key === "connection") continue;
    upstreamHeaders[key] = value;
  }
  if (token) {
    upstreamHeaders["Authorization"] = `Bearer ${token}`;
  }
  if (body) {
    upstreamHeaders["Content-Length"] = String(body.length);
  }

  try {
    const upstreamRes = await fetch(targetUrl, {
      method: req.method,
      headers: upstreamHeaders,
      body: body ? body as BodyInit : undefined,
      redirect: "manual",
    });

    const responseHeaders: Record<string, string> = {};
    for (const [key, value] of upstreamRes.headers.entries()) {
      if (key === "connection" || key === "transfer-encoding") continue;
      responseHeaders[key] = value;
    }

    const responseBody = await upstreamRes.arrayBuffer();

    return new NextResponse(responseBody, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      { message: "Backend indisponível" },
      { status: 502 },
    );
  }
}
