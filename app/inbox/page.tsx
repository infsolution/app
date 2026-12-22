"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import EmptyState from "@/components/EmptyState";
import LoadingState from "@/components/LoadingState";
import { getConversations, getMessages, sendMessage, type Conversation, type Message } from "@/lib/api";

const POLL_INTERVAL = 3000;

function leadName(c: Conversation): string {
  return c.contactName?.trim() || c.waId || "Desconhecido";
}

function messageText(m: Message): string {
  if (m.body?.trim()) return m.body.trim();
  if (m.text?.trim()) return m.text.trim();
  if (m.type === "template") return "[template]";
  return `[${m.type}]`;
}

function lastPreview(c: Conversation): string {
  const last = c.messages?.[0];
  if (!last) return "Sem mensagens ainda";
  if (last.body?.trim()) return last.body.trim();
  if (last.text?.trim()) return last.text.trim();
  if (last.type === "template") return "[template]";
  return `[${last.type}]`;
}

function formatTime(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function formatListTime(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const today = new Date();
  const sameDay = date.toDateString() === today.toDateString();
  if (sameDay) return formatTime(iso);
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function statusLabel(status?: string | null): string {
  const s = (status || "").toLowerCase();
  const map: Record<string, string> = {
    accepted: "aceito",
    sent: "enviado",
    delivered: "entregue",
    read: "lido",
    failed: "falhou",
  };
  return map[s] || status || "";
}

export default function InboxPage() {
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);
  const nearBottomRef = useRef(true);
  const prevCountRef = useRef(0);
  const prevSelectedRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string | null>(null);

  selectedIdRef.current = selectedId;

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("phone_number_id");
      if (stored) setPhoneNumberId(stored);
    }
  }, []);

  const loadConversations = useCallback(async () => {
    if (!phoneNumberId) {
      setConversations([]);
      setLoadingConversations(false);
      return;
    }
    try {
      const data = await getConversations(phoneNumberId);
      setConversations(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao carregar conversas");
    } finally {
      setLoadingConversations(false);
    }
  }, [phoneNumberId]);

  useEffect(() => {
    loadConversations();
    const interval = setInterval(loadConversations, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [loadConversations]);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      setLoadingMessages(false);
      return;
    }
    let cancelled = false;
    const load = async () => {
      try {
        const data = await getMessages(selectedId);
        if (cancelled) return;
        setMessages(data);
        setError(null);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Falha ao carregar mensagens");
      } finally {
        if (!cancelled) setLoadingMessages(false);
      }
    };
    setLoadingMessages(true);
    setMessages([]);
    void load();
    const interval = setInterval(() => void load(), POLL_INTERVAL);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [selectedId]);

  useEffect(() => {
    if (!selectedId) return;

    if (selectedId !== prevSelectedRef.current) {
      prevSelectedRef.current = selectedId;
      prevCountRef.current = messages.length;
      shouldAutoScrollRef.current = true;
      nearBottomRef.current = true;
    }

    const isNewMessage = messages.length > prevCountRef.current;
    prevCountRef.current = messages.length;

    if (shouldAutoScrollRef.current || nearBottomRef.current || isNewMessage) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      shouldAutoScrollRef.current = false;
    }
  }, [messages, selectedId]);

  const handleScroll = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    nearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
  }, []);

  function selectConversation(id: string) {
    if (id === selectedId) return;
    setSelectedId(id);
    setMessages([]);
    setError(null);
    shouldAutoScrollRef.current = true;
    nearBottomRef.current = true;
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || !selectedId || !phoneNumberId || sending) return;

    const conversation = conversations.find((c) => c.id === selectedId);
    const to = conversation?.waId;
    if (!to) {
      setError("Não foi possível obter o número do lead.");
      return;
    }

    setSending(true);
    setError(null);

    try {
      await sendMessage(phoneNumberId, {
        to,
        message_type: "text",
        message_body: body,
      });

      setText("");

      const targetId = selectedId;
      const [updatedMessages, updatedConversations] = await Promise.all([
        getMessages(targetId),
        getConversations(phoneNumberId),
      ]);

      if (selectedIdRef.current === targetId) {
        setMessages(updatedMessages);
        shouldAutoScrollRef.current = true;
      }
      setConversations(updatedConversations);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao enviar mensagem");
    } finally {
      setSending(false);
    }
  }

  const filteredConversations = conversations.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const name = leadName(c).toLowerCase();
    const num = c.waId.toLowerCase();
    return name.includes(q) || num.includes(q);
  });

  const selected = conversations.find((c) => c.id === selectedId) ?? null;

  if (!phoneNumberId) {
    return (
      <AppShell>
        <Card className="h-[calc(100vh-180px)] flex items-center justify-center">
          <div className="text-center px-6">
            <h2 className="text-lg font-semibold text-[#0b1b33] mb-2">Conecte um número</h2>
            <p className="text-sm text-[#5b6b82] mb-4">
              Nenhum número de WhatsApp conectado. Vá em Conectar para vincular sua conta.
            </p>
            <Link
              href="/connect"
              className="inline-flex items-center justify-center rounded-xl bg-[#155eef] px-4 py-2 text-sm font-medium text-white hover:bg-[#1149c4] transition-colors"
            >
              Conectar WhatsApp
            </Link>
          </div>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Card className="h-[calc(100vh-180px)] overflow-hidden flex flex-col">
        {error && (
          <div className="border-b border-blue-100 px-4 py-2 bg-red-50 text-red-700 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 font-medium">
              ×
            </button>
          </div>
        )}

        <div className="flex-1 flex min-h-0 overflow-hidden">
          <aside className={`${selectedId ? "hidden md:flex" : "flex"} w-80 shrink-0 border-r border-blue-100 flex flex-col`}>
            <div className="border-b border-blue-100 p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-[#0b1b33]">Conversas</h2>
                <span className="text-xs text-[#5b6b82] bg-blue-50 px-2 py-0.5 rounded-full">
                  {conversations.length}
                </span>
              </div>
              <input
                type="search"
                placeholder="Buscar por nome ou número"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-blue-100 bg-[#f4f8ff] px-3 py-2 text-sm text-[#0b1b33] placeholder-[#5b6b82] focus:outline-none focus:ring-1 focus:ring-[#155eef]"
              />
            </div>

            <div className="flex-1 overflow-y-auto">
              {loadingConversations && conversations.length === 0 ? (
                <div className="p-4 space-y-3">
                  <LoadingState />
                  <LoadingState />
                  <LoadingState />
                </div>
              ) : filteredConversations.length === 0 ? (
                <EmptyState
                  title="Nenhuma conversa encontrada"
                  description={search ? "Tente alterar a busca." : "Envie um template e aguarde a resposta."}
                />
              ) : (
                <div className="divide-y divide-blue-50">
                  {filteredConversations.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => selectConversation(c.id)}
                      className={`w-full px-4 py-3 text-left transition-colors flex items-start gap-3 ${
                        selectedId === c.id
                          ? "bg-blue-50"
                          : "hover:bg-blue-50/60"
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-sm font-semibold text-[#155eef]">
                        {initials(leadName(c))}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-medium text-[#0b1b33]">
                            {leadName(c)}
                          </span>
                          <span className="shrink-0 text-xs text-[#5b6b82] whitespace-nowrap">
                            {formatListTime(c.lastMessageAt)}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-xs text-[#5b6b82]">
                          {lastPreview(c)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>

          <section className={`${selectedId ? "flex" : "hidden md:flex"} flex-1 flex-col min-w-0`}>
            {!selectedId ? (
              <div className="flex-1 flex items-center justify-center bg-[#f4f8ff] text-[#5b6b82] text-sm">
                Selecione uma conversa para ver as mensagens
              </div>
            ) : (
              <>
                <header className="flex items-center gap-3 border-b border-blue-100 px-4 py-3 bg-white">
                  <button
                    className="md:hidden p-1 rounded-lg text-[#5b6b82] hover:bg-blue-50 hover:text-[#155eef] transition-colors"
                    onClick={() => setSelectedId(null)}
                  >
                    ← Conversas
                  </button>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-sm font-semibold text-[#155eef]">
                    {selected ? initials(leadName(selected)) : "?"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[#0b1b33]">
                      {selected ? leadName(selected) : "Carregando..."}
                    </div>
                    <div className="truncate text-xs text-[#5b6b82]">
                      {selected?.waId ?? ""}
                    </div>
                  </div>
                </header>

                <div
                  ref={messagesContainerRef}
                  onScroll={handleScroll}
                  className="flex-1 overflow-y-auto bg-[#f4f8ff] p-4"
                >
                  <div className="mx-auto flex max-w-3xl flex-col gap-3">
                    {loadingMessages && messages.length === 0 ? (
                      <div className="flex items-center justify-center h-32">
                        <LoadingState />
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="flex items-center justify-center h-32 text-sm text-[#5b6b82]">
                        Nenhuma mensagem ainda.
                      </div>
                    ) : (
                      messages.map((m) => (
                        <div
                          key={m.id}
                          className={`flex gap-2 max-w-[80%] ${
                            m.direction === "OUTBOUND" ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                              m.direction === "OUTBOUND"
                                ? "bg-[#dbeafe] text-[#0b1b33] rounded-br-md"
                                : "bg-white border border-blue-100 text-[#0b1b33] rounded-bl-md"
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{messageText(m)}</p>
                            <div className="mt-1 flex items-center justify-end gap-1.5 text-[11px] text-[#5b6b82]">
                              <span>{formatTime(m.createdAt)}</span>
                              {m.direction === "OUTBOUND" && m.status && (
                                <span>· {statusLabel(m.status)}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </div>

                <footer className="border-t border-blue-100 bg-white p-3">
                  <form onSubmit={handleSend} className="flex items-end gap-2">
                    <input
                      type="text"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Escreva uma mensagem..."
                      disabled={sending || !selectedId}
                      className="min-w-0 flex-1 rounded-xl border border-blue-100 bg-[#f4f8ff] px-3 py-2.5 text-sm text-[#0b1b33] placeholder-[#5b6b82] focus:outline-none focus:ring-1 focus:ring-[#155eef] disabled:opacity-50"
                    />
                    <button
                      type="submit"
                      disabled={!text.trim() || sending || !selectedId}
                      className="shrink-0 rounded-xl bg-[#155eef] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1149c4] disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                    >
                      {sending ? "Enviando..." : "Enviar"}
                    </button>
                  </form>
                </footer>
              </>
            )}
          </section>
        </div>
      </Card>
    </AppShell>
  );
}