"use client";

import Sidebar from "@/components/Sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

const items = [
  { href: "/connect", label: "Conectar" },
  { href: "/test-send", label: "Test Send" },
  { href: "/templates", label: "Templates" },
  { href: "/inbox", label: "Inbox" },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-screen bg-[#f4f8ff] text-[#0b1b33]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-blue-100 bg-white/80 backdrop-blur">
          <div className="h-16 px-6 flex items-center justify-between">
            <span className="text-sm text-[#5b6b82] md:block hidden">
              WhatsApp Business Platform
            </span>
            <span className="text-sm font-bold md:hidden">Max CRM</span>
            <Link
              href="/templates"
              className="bg-[#155eef] hover:bg-[#0f4fd0] text-white text-sm font-medium px-4 py-2 rounded-xl"
            >
              + Novo Template
            </Link>
          </div>
          <nav className="md:hidden flex gap-2 overflow-x-auto px-6 pb-2">
            {items.map((i) => (
              <Link
                key={i.href}
                href={i.href}
                className={`px-3 py-1 rounded-lg text-sm whitespace-nowrap ${
                  pathname.startsWith(i.href)
                    ? "bg-[#155eef] text-white"
                    : "bg-blue-50 text-[#0b1b33]"
                }`}
              >
                {i.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
        <footer className="px-6 py-4 flex gap-4 text-xs text-[#5b6b82]">
          <Link href="/privacy">Privacidade</Link>
          <Link href="/terms">Termos</Link>
          <Link href="/data-deletion">Exclusão de dados</Link>
        </footer>
      </div>
    </div>
  );
}
