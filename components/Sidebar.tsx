"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";


const items = [
  { href: "/connect", label: "Conectar" },
  { href: "/test-send", label: "Test Send" },
  { href: "/templates", label: "Templates" },
  { href: "/inbox", label: "Inbox" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [connected, setConnected] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setConnected(!!localStorage.getItem("phone_number_id"));
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {
      // ignore
    } finally {
      localStorage.removeItem("waba_id");
      localStorage.removeItem("phone_number_id");
      localStorage.removeItem("selected_template");
      try {
        await logout();
      } catch {
        // ignore
      }
      router.push("/login");
      router.refresh();
      setLoggingOut(false);
    }
  }

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-[#04122e] text-white min-h-screen">
      <div className="p-5 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2e7cf6] to-[#155eef] flex items-center justify-center font-bold text-white">
          M
        </div>
        <div>
          <div className="font-semibold">
            Max <span className="text-[#5ea2ff]">CRM</span>
          </div>
          <div className="text-xs text-blue-200/70">Gestão inteligente</div>
        </div>
      </div>
      <div className="px-5 text-[11px] uppercase tracking-wider text-blue-200/50 mb-2">
        MENU PRINCIPAL
      </div>
      <nav className="flex-1 px-3 space-y-1">
        {items.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-4 py-2.5 text-sm rounded-xl transition-colors ${
                active
                  ? "bg-gradient-to-r from-[#155eef] to-[#2e7cf6] text-white font-medium"
                  : "text-blue-100/80 hover:bg-white/5 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto p-4 space-y-2">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-sm mb-2">WhatsApp Business API</div>
          <div className="flex items-center gap-2 text-sm">
            <span
              className={`w-2 h-2 rounded-full ${
                connected ? "bg-[#16a34a]" : "bg-gray-400"
              }`}
            />
            {connected ? "Número conectado" : "Não conectado"}
          </div>
        </div>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full rounded-xl px-4 py-2.5 text-left text-sm text-blue-100/80 hover:bg-white/5 hover:text-white transition-colors disabled:opacity-50"
        >
          {loggingOut ? "Saindo..." : "Sair"}
        </button>
      </div>
    </aside>
  );
}
