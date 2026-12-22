"use client";

import { useEffect, useState, useRef } from "react";
import AppShell from "@/components/AppShell";
import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import EmptyState from "@/components/EmptyState";
import LoadingState from "@/components/LoadingState";
import { getConversations, getMessages, sendMessage, Conversation, Message } from "@/lib/api";

function getMessageText(m: Message): string {
  return m.body ?? m.text ?? "";
}

function getLeadName(c: Conversation): string {
  return c.contactName || c.waId;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function InboxPage() {
  const [phoneNumberId, setPhoneNumberId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState("");
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPhoneNumberId(localStorage.getItem("phone_number_id"));
  }, []);

  const loadConversations = async () => {
    if (!phoneNumberId) {
      setLoadingConvs(false);
      return;
    }
    try {
      const list = await getConversations(phoneNumberId);
      setConversations(list);
      setError(null);
    } catch (err) {
      // 404 -> empty state
      const msg = err instanceof Error ? err.message : "Erro";
      if (msg.includes("404")) {
        setConversations([]);
        setError("Conversas ainda não disponíveis");
      } else {
        setError(msg);
      }
    } finally {
      setLoadingConvs(false);
    }
  };

  const loadMessages = async (id: string) => {
    setLoadingMsgs(true);
    try {
      const list = await getMessages(id);
      setMessages(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
    } finally {
      setLoadingMsgs(false);
    }
  };

  useEffect(() => {
    if (!phoneNumberId) return;
    loadConversations();
    const t = setInterval(loadConversations, 3000);
    return () => clearInterval(t);
  }, [phoneNumberId]);

  useEffect(() => {
    if (!selectedId) return;
    loadMessages(selectedId);
    const t = setInterval(() => loadMessages(selectedId), 3000);
    return () => clearInterval(t);
  }, [selectedId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const selectedConv = conversations.find((c) => c.id === selectedId);

  const filtered = conversations.filter((c) =>
    (c.contactName || c.waId).toLowerCase().includes(search.toLowerCase()),
  );

  const sorted = [...filtered].sort((a, b) => {
    const da = a.lastMessageAt || a.updatedAt || "";
    const db = b.lastMessageAt || b.updatedAt || "";
    return db.localeCompare(da);
  });

  async function handleSend() {
    if (!input.trim() || !selectedConv || !phoneNumberId) return;
    setSending(true);
    try {
      await sendMessage(phoneNumberId, {
        to: selectedConv.waId,
        message_type: "text",
        message_body: input.trim(),
      });
      setInput("");
      await loadMessages(selectedConv.id);
      await loadConversations();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar");
    } finally {
      setSending(false);
    }
  }

  return (
    <AppShell>
      <PageHeader title="Inbox" description="Envie e receba mensagens" />
      <Card className="h-[calc(100vh-180px)] overflow-hidden flex">
        {/* left */}
        <div
          className={`w-80 border-r border-blue-100 flex flex-col ${
            mobileShowChat ? "hidden md:flex" : "flex"
          }`}
        >
          <div className="p-3 border-b border-blue-100">
            <h2 className="font-semibold mb-2">Conversas</h2>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar..."
              className="w-full rounded-xl border border-blue-100 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex-1 overflow-y-auto">
            {loadingConvs ? (
              <div className="p-3"><LoadingState /></div>
            ) : sorted.length === 0 ? (
              <EmptyState
                title="Nenhuma conversa ainda"
                description="Envie um template e aguarde a resposta."
              />
            ) : (
              sorted.map((c) => {
                const name = getLeadName(c);
                const last = c.messages?.[0];
                const preview = last ? getMessageText(last as unknown as Message) : "";
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedId(c.id);
                      setMobileShowChat(true);
                    }}
                    className={`w-full text-left p-3 flex gap-3 items-center border-b border-blue-50 ${
                      selectedId === c.id ? "bg-blue-50" : "hover:bg-blue-50/50"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">
                      {initials(name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between">
                        <span className="font-medium text-sm truncate">{name}</span>
                        <span className="text-xs text-[var(--muted)]">
                          {c.lastMessageAt
                            ? new Date(c.lastMessageAt).toLocaleTimeString("pt-BR", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--muted)] truncate">{preview}</div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
        {/* right */}
        <div
          className={`flex-1 flex flex-col ${mobileShowChat ? "flex" : "hidden md:flex"}`}
        >
          {!selectedConv ? (
            <div className="flex-1 flex items-center justify-center text-[var(--muted)]">
              Selecione uma conversa para ver as mensagens
            </div>
          ) : (
            <>
              <div className="p-3 border-b border-blue-100 flex items-center gap-3">
                {mobileShowChat && (
                  <button
                    onClick={() => setMobileShowChat(false)}
                    className="md:hidden text-sm"
                  >
                    ← Conversas
                  </button>
                )}
                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">
                  {initials(getLeadName(selectedConv))}
                </div>
                <div>
                  <div className="font-semibold text-sm">{getLeadName(selectedConv)}</div>
                  <div className="text-xs text-[var(--muted)]">{selectedConv.waId}</div>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-[var(--bg)]">
                {loadingMsgs && messages.length === 0 ? (
                  <LoadingState />
                ) : (
                  messages.map((m) => {
                    const isIn = m.direction === "INBOUND";
                    const text = getMessageText(m);
                    const display =
                      text ||
                      (m.type === "template"
                        ? `[template: ${(m as unknown as { templateName?: string }).templateName ?? ""}]`
                        : `[${m.type}]`);
                    return (
                      <div
                        key={m.id}
                        className={`flex ${isIn ? "justify-start" : "justify-end"}`}
                      >
                        <div
                          className={`max-w-[70%] rounded-2xl px-3 py-2 text-sm ${
                            isIn
                              ? "bg-white border border-blue-100"
                              : "bg-blue-100 text-[var(--ink)]"
                          }`}
                        >
                          <div>{display}</div>
                          <div className="text-[10px] text-[var(--muted)] mt-1 flex gap-2">
                            {new Date(m.createdAt).toLocaleTimeString("pt-BR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            {!isIn && m.status && <span>{m.status}</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>
              <div className="p-3 border-t border-blue-100 flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Digite uma mensagem..."
                  className="flex-1 rounded-xl border border-blue-100 px-3 py-2 text-sm"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || sending}
                  className="px-4 py-2 rounded-xl bg-[var(--blue-600)] text-white text-sm disabled:opacity-50"
                >
                  Enviar
                </button>
              </div>
            </>
          )}
        </div>
      </Card>
      {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
    </AppShell>
  );
}
