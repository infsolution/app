// app/api/auth/login/route.ts
import { NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL ?? "https://api.clsdev.shop";

export async function POST(req: Request) {
  let body: { email: string; password: string; name?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { message: "Corpo da requisição inválido" },
      { status: 400 },
    );
  }

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(`${BACKEND_URL}/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      redirect: "manual",
    });
  } catch {
    return NextResponse.json(
      { message: "Serviço de autenticação indisponível" },
      { status: 502 },
    );
  }

  const text = await upstreamRes.text();
  const data = text ? JSON.parse(text) : {};

  if (!upstreamRes.ok) {
    return NextResponse.json(
      { message: data.message || data.error || "Erro ao fazer login" },
      { status: upstreamRes.status },
    );
  }

  // Token NÃO vem no body: vem em Set-Cookie httpOnly do backend.
  // Só repassar, sem ler, sem salvar em localStorage.
  const setCookies =
    (
      upstreamRes.headers as Headers & { getSetCookie?: () => string[] }
    ).getSetCookie?.() ?? [];

  if (setCookies.length === 0) {
    return NextResponse.json(
      { message: "Backend não enviou cookie de sessão" },
      { status: 500 },
    );
  }

  const res = NextResponse.json({ user: data.user });
  for (const c of setCookies) {
    res.headers.append("set-cookie", c);
  }
  return res;
}
