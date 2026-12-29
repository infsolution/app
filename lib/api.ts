// lib/api.ts

interface ApiError {
  error?: string;
  message?: string;
  [key: string]: unknown;
}

let refreshPromise: Promise<boolean> | null = null;
function doRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch("/api/proxy/v1/auth/refresh", {
      method: "POST",
      credentials: "include",
    })
      .then((r) => r.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

async function request<T>(path: string, init?: RequestInit, retried = false): Promise<T> {
  const url = `/api${path}`;
  const response = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers as Record<string, string>),
    },
  });

  const text = await response.text();
  let data: unknown = text ? JSON.parse(text) : {};

  if (response.status === 409) {
    const err = (data as ApiError) ?? {};
    if (err.code === "WHATSAPP_RECONNECT_REQUIRED") {
      throw new Error(err.message || "Reconexão do WhatsApp necessária");
    }
  }

  if (response.status === 401 && !retried && !path.includes("/auth/login") && !path.includes("/auth/refresh")) {
    const ok = await doRefresh();
    if (ok) return request<T>(path, init, true);
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Sessão expirada");
  }

  if (!response.ok) {
    const err = (data as ApiError) ?? {};
    const message =
      err.message ||
      err.error ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, init?: RequestInit) =>
    request<T>(path, { ...init, method: "GET" }),
  post: <T>(path: string, body?: unknown, init?: RequestInit) =>
    request<T>(path, {
      ...init,
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown, init?: RequestInit) =>
    request<T>(path, {
      ...init,
      method: "PATCH",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string, init?: RequestInit) =>
    request<T>(path, { ...init, method: "DELETE" }),
};

export interface AuthExchangeResponse {
  waba_id: string;
  phone_number_id: string;
  access_token?: string;
}

export interface ExchangeCodePayload {
  code: string;
  waba_id?: string | null;
  phone_number_id?: string | null;
  business_id?: string | null;
}

export async function exchangeCode(
  payload: ExchangeCodePayload,
): Promise<AuthExchangeResponse> {
  try {
    return await api.post<AuthExchangeResponse>("/proxy/v1/auth/exchange-code", payload);
  } catch (err) {
    if (err instanceof Error && err.message.includes("401")) {
      throw new Error("Sessão expirada. Faça login novamente.");
    }
    throw err;
  }
}

export interface SendMessagePayload {
  to: string;
  message_type: "template" | "text";
  template_name?: string;
  language?: string;
  message_body?: string;
}

export interface SendMessageResponse {
  messaging_product: string;
  contacts: Array<{ input: string; wa_id: string }>;
  messages: Array<{ id: string }>;
}

export function sendMessage(
  phoneNumberId: string,
  payload: SendMessagePayload,
): Promise<SendMessageResponse> {
  // Traduz o formato do front para o formato que o backend espera (formato Meta)
  const body =
    payload.message_type === "template"
      ? {
          messaging_product: "whatsapp",
          to: payload.to,
          type: "template",
          template: {
            name: payload.template_name,
            language: { code: payload.language ?? "pt_BR" },
          },
        }
      : {
          messaging_product: "whatsapp",
          to: payload.to,
          type: "text",
          text: { body: payload.message_body ?? "" },
        };

  return api.post<SendMessageResponse>(
    `/proxy/v1/waba/${phoneNumberId}/messages`,
    body,
  );
}

export interface Template {
  id: string;
  name: string;
  category: "MARKETING" | "UTILITY" | "AUTHENTICATION";
  language: string;
  status: "APPROVED" | "PENDING" | "REJECTED";
  components?: unknown[];
}

export function getTemplates(wabaId: string): Promise<Template[]> {
  return api.get<Template[]>(`/proxy/v1/waba/${wabaId}/templates`);
}

export interface CreateTemplateData {
  name: string;
  category: "MARKETING" | "UTILITY" | "AUTHENTICATION";
  language: string;
  components: unknown[];
}

export function createTemplate(
  wabaId: string,
  data: CreateTemplateData,
): Promise<Template> {
  return api.post<Template>(`/proxy/v1/waba/${wabaId}/templates`, data);
}

export interface Conversation {
  id: string;
  waId: string;
  contactName?: string | null;
  updatedAt?: string;
  lastMessageAt?: string;
  messages?: { body?: string | null; text?: string | null; type?: string; createdAt?: string }[];
}

export interface Message {
  id: string;
  direction: "INBOUND" | "OUTBOUND";
  type: string;
  body?: string | null;
  text?: string | null;
  status?: string | null;
  createdAt: string;
}

function normalizeList<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  const r = res as { data?: unknown };
  if (Array.isArray(r?.data)) return r.data as T[];
  if (Array.isArray((r?.data as { data?: unknown })?.data))
    return (r.data as { data: T[] }).data;
  return [];
}

export function getConversations(phoneNumberId: string): Promise<Conversation[]> {
  return api
    .get<unknown>(`/proxy/v1/conversations?phoneNumberId=${encodeURIComponent(phoneNumberId)}`)
    .then((res) => normalizeList<Conversation>(res));
}

export function getMessages(conversationId: string): Promise<Message[]> {
  return api
    .get<unknown>(`/proxy/v1/conversations/${encodeURIComponent(conversationId)}/messages`)
    .then((res) => normalizeList<Message>(res));
}
