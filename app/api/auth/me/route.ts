import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:3000";

async function forward(path: string, init: RequestInit) {
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}/v1${path}`, {
      headers: {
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

export async function GET() {
  const token = cookies().get("access_token")?.value;
  if (!token) {
    return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
  }

  const { res, data, status } = await forward("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res) {
    return NextResponse.json(data as { message?: string }, { status });
  }

  if (!res.ok) {
    return NextResponse.json({ message: "Sessão inválida" }, { status: res.status });
  }

  return NextResponse.json(data);
}
