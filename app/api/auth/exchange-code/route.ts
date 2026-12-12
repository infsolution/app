import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:3000";

async function forward(path: string, init: RequestInit) {
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}/v1${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers as Record<string, string>),
      },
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
  const token = cookies().get("access_token")?.value;
  if (!token) {
    return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
  }

  let body: {
    code: string;
    waba_id?: string | null;
    phone_number_id?: string | null;
    business_id?: string | null;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { message: "Corpo da requisição inválido" },
      { status: 400 },
    );
  }

  const { res, data, status } = await forward("/auth/exchange-code", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res) {
    return NextResponse.json(data as { message?: string }, { status });
  }

  if (res.status === 401) {
    return NextResponse.json(
      { message: "Sessão expirada. Faça login novamente." },
      { status: 401 },
    );
  }

  if (!res.ok) {
    const err = data as { message?: string } | undefined;
    return NextResponse.json(
      { message: err?.message || "Erro ao conectar WhatsApp" },
      { status: res.status },
    );
  }

  return NextResponse.json(data);
}
