"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { exchangeCode } from "@/lib/api";
import { loadFacebookSDK, loginWithWhatsApp } from "@/lib/facebook";
import AppShell from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";


const FB_APP_ID = process.env.NEXT_PUBLIC_FB_APP_ID ?? "";
const FB_CONFIG_ID = process.env.NEXT_PUBLIC_FB_CONFIG_ID ?? "";

type Status = "idle" | "loading" | "connecting" | "success" | "error";

interface ConnectResult {
  waba_id: string;
  phone_number_id: string;
}

interface LoginWithWhatsAppResponse {
  authResponse?: {
    code?: string;
  } | null;
  waba_id?: string | null;
  phone_number_id?: string | null;
  business_id?: string | null;
}

export default function ConnectPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConnectResult | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }

    if (!FB_APP_ID || !FB_CONFIG_ID) {
      setError(
        "Configuração incompleta: defina NEXT_PUBLIC_FB_APP_ID e NEXT_PUBLIC_FB_CONFIG_ID no .env.local",
      );
      setStatus("error");
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        setStatus("loading");
        await loadFacebookSDK(FB_APP_ID);
        if (cancelled) return;
        setStatus("idle");
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Falha ao carregar Facebook SDK",
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router]);

  async function handleConnect() {
    setError(null);
    setStatus("connecting");
    try {
      const response = (await loginWithWhatsApp(
        FB_CONFIG_ID,
      )) as LoginWithWhatsAppResponse;

      const code = response.authResponse?.code;
      const waba_id = response.waba_id ?? null;
      const phone_number_id = response.phone_number_id ?? null;
      const business_id = response.business_id ?? null;

      if (!code) throw new Error("Código não recebido do Facebook Login");

      // Trava aqui em vez de mandar null pro back e salvar vazio
      if (!waba_id || !phone_number_id) {
        throw new Error(
          "Embedded Signup não retornou waba_id / phone_number_id. Verifique se o loginWithWhatsApp está repassando o evento WA_EMBEDDED_SIGNUP.",
        );
      }

      console.log("[Connect] login retornou:", {
        code: code.substring(0, 8),
        waba_id,
        phone_number_id,
        business_id,
      });

      const data = await exchangeCode({
        code,
        waba_id,
        phone_number_id,
        business_id,
      });

      const finalWabaId = data.waba_id ?? waba_id;
      const finalPhoneId = data.phone_number_id ?? phone_number_id;

      setResult({
        waba_id: finalWabaId,
        phone_number_id: finalPhoneId,
      });
      localStorage.setItem("waba_id", finalWabaId);
      localStorage.setItem("phone_number_id", finalPhoneId);
      setStatus("success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao conectar";
      setError(msg);
      setStatus("error");
    }
  }

  return (
    <AppShell>
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-2">Conectar WhatsApp</h1>
      <p className="text-gray-600 mb-6">
        Conecte sua conta de negócios do WhatsApp por meio do Facebook Login.
      </p>

      {status === "error" && (
        <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {status === "success" && result && (
        <div className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-700">
          <p className="font-medium">Conectado com sucesso!</p>
          <p className="mt-1">
            <span className="font-medium">WABA ID:</span> {result.waba_id}
          </p>
          <p className="mt-1">
            <span className="font-medium">Phone Number ID:</span>{" "}
            {result.phone_number_id}
          </p>
        </div>
      )}

      <button
        onClick={handleConnect}
        disabled={
          status === "loading" ||
          status === "connecting" ||
          status === "success"
        }
        className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === "loading" && "Carregando SDK..."}
        {status === "connecting" && "Conectando..."}
        {status === "success" && "Conectado"}
        {status === "idle" && "Conectar WhatsApp"}
        {status === "error" && "Tentar novamente"}
      </button>
    </div>
    </AppShell>
  );
}
