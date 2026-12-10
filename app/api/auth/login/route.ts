import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:3000";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/" as const,
  maxAge: 60 * 60 * 24 * 7, // 7 dias
};

function setTokenCookie(token: string) {
  cookies().set("access_token", token, cookieOptions);
}

function clearTokenCookie() {
  cookies().set("access_token", "", { ...cookieOptions, maxAge: 0 });
}

async function forward(path: string, init: RequestInit) {
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}/v1${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(init.headers as Record<string, string>),
      },
      ...init,
    });
  } catch {
    return {
      res: null,
      data: { message: "Serviço de autenticação indisponível" },
      status: 502,
    };
  }
  const text = await res.text();
  let data: unknown = text ? JSON.parse(text) : {};
  return { res, data, status: res.status };
}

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

  const { res, data, status } = await forward("/auth/login", {
    method: "POST",
    body: JSON.stringify(body),
  });

  if (!res) {
    return NextResponse.json(data as { message?: string }, { status });
  }

  if (!res.ok) {
    const err = data as { message?: string; error?: string };
    return NextResponse.json(
      { message: err.message || err.error || "Erro ao fazer login" },
      { status },
    );
  }

  const token =
    (data as { accessToken?: string; access_token?: string })?.accessToken ??
    (data as { access_token?: string })?.access_token;
  const user = (data as { user?: unknown })?.user;
  if (!token) {
    return NextResponse.json(
      { message: "Token não recebido do backend" },
      { status: 500 },
    );
  }

  setTokenCookie(token);
  return NextResponse.json({ user });
}
