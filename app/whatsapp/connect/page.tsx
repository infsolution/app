"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export default function WhatsappConnectPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [wabaId, setWabaId] = useState<string | null | undefined>(undefined);
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    setWabaId(localStorage.getItem("waba_id"));
  }, [user, authLoading, router]);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!wabaId || pin.length !== 6) return;

    setLoading(true);
    setError(null);
    try {
      // lib/api prefixa "/api"; "/proxy/..." cai no BFF genérico
      // (app/api/proxy/[...path]), que repassa cookie httpOnly -> backend /v1/...
      await api.post(`/proxy/v1/waba/${encodeURIComponent(wabaId)}/register`, {
        pin,
      });
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Falha ao registrar número",
      );
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || wabaId === undefined) {
    return (
      <div className="max-w-xl">
        <p className="text-gray-600">Carregando...</p>
      </div>
    );
  }

  if (!user) return null;

  if (!wabaId) {
    return (
      <div className="max-w-xl">
        <h1 className="text-2xl font-bold mb-2">
          Conecte seu WhatsApp primeiro
        </h1>
        <p className="text-gray-600 mb-6">
          Para registrar o número, você precisa concluir a conexão do WhatsApp
          antes.
        </p>
        <Link
          href="/connect"
          className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Ir para conectar WhatsApp
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-2">Falta só registrar seu número</h1>
      <p className="text-gray-600 mb-2">
        A Meta está aguardando a Cls Dev conectar seu número. Digite o PIN de 6
        dígitos de verificação em duas etapas do seu WhatsApp.
      </p>
      <p className="text-sm text-gray-500 mb-6">
        {
          "Se você não lembra o PIN, altere em WhatsApp Manager > número > Verificação em duas etapas. Não tente várias vezes seguidas, a Meta bloqueia."
        }
      </p>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success ? (
        <div className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-700">
          <p>
            Número registrado com sucesso! Agora você já pode enviar mensagens
            de modelo.
          </p>
          <Link
            href="/test-send"
            className="mt-3 inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Ir para enviar mensagem
          </Link>
        </div>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label
              htmlFor="pin"
              className="block text-sm font-medium text-gray-700"
            >
              PIN de verificação em duas etapas
            </label>
            <input
              id="pin"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              value={pin}
              onChange={(e) =>
                setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={pin.length !== 6 || loading}
            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Registrando..." : "Registrar número"}
          </button>
        </form>
      )}
    </div>
  );
}
