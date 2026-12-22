"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/connect", label: "Conectar" },
  { href: "/test-send", label: "Test Send" },
  { href: "/templates", label: "Templates" },
  { href: "/inbox", label: "Inbox" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [phoneId, setPhoneId] = useState<string | null>(null);

  useEffect(() => {
    setPhoneId(localStorage.getItem("phone_number_id"));
  }, []);

  return (
    <aside className="hidden md:flex md:flex-col w-64 bg-gradient-to-b from-[var(--navy-950)] to-[var(--navy-900)] text-white">
      <div className="p-5 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--blue-600)] to-[var(--blue-500)] flex items-center justify-center font-bold">
          M
        </div>
        <div>
          <div className="font-semibold">
            Max <span className="text-[var(--blue-400)]">CRM</span>
          </div>
          <div className="text-xs text-blue-200/70">Gestão inteligente</div>
        </div>
      </div>
      <div className="px-5 text-xs uppercase tracking-wider text-blue-200/60 mb-2">
        Menu Principal
      </div>
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-3 py-2 rounded-xl text-sm transition-colors ${
                active
                  ? "bg-gradient-to-r from-[var(--blue-600)] to-[var(--blue-500)] text-white"
                  : "text-blue-100/80 hover:bg-white/5"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 space-y-2">
        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="text-xs text-blue-200/70 mb-1">WhatsApp Business API</div>
          <div className="flex items-center gap-2 text-sm">
            <span
              className={`w-2 h-2 rounded-full ${
                phoneId ? "bg-[var(--green)]" : "bg-gray-400"
              }`}
            />
            {phoneId ? "Número conectado" : "Não conectado"}
          </div>
        </div>
        {user?.email && (
          <div className="text-xs text-blue-200/70 truncate">{user.email}</div>
        )}
      </div>
    </aside>
  );
}
