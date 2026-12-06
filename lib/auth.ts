export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
  [key: string]: unknown;
}

export interface LoginInput {
  email: string;
  password: string;
  name?: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name?: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/auth${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers as Record<string, string>),
    },
    ...init,
  });

  const text = await res.text();
  let data: unknown = text ? JSON.parse(text) : {};

  if (!res.ok) {
    const err = data as { message?: string; error?: string } | undefined;
    const message =
      err?.message || err?.error || `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}

export async function login(input: LoginInput): Promise<AuthUser> {
  const data = await request<{ user?: AuthUser }>("/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return (
    data.user ?? {
      id: "",
      email: input.email,
      name: input.name ?? null,
    }
  );
}

export async function register(input: RegisterInput): Promise<AuthUser> {
  const data = await request<{ user?: AuthUser }>("/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return (
    data.user ?? {
      id: "",
      email: input.email,
      name: input.name ?? null,
    }
  );
}

export async function logout(): Promise<void> {
  await request("/logout", { method: "POST" });
}

export async function me(): Promise<{ user: AuthUser } | null> {
  const res = await fetch("/api/auth/me");

  if (res.status === 401) {
    return null;
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let data: unknown = text ? JSON.parse(text) : {};
    const err = data as { message?: string } | undefined;
    throw new Error(err?.message || `Request failed with status ${res.status}`);
  }

  const user = (await res.json()) as AuthUser;
  return { user };
}
