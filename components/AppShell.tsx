"use client";

import Sidebar from "@/components/Sidebar";
import Link from "next/link";
import { ReactNode } from "react";

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="md:hidden flex gap-2 overflow-x-auto px-4 py-3 bg-[var(--navy-950)] text-white">
        {[
          { href: "/connect", label: "Conectar" },
          { href: "/test-send", label: "Test Send" },
          { href: "/templates", label: "Templates" },
          { href: "/inbox", label: "Inbox" },
        ].map((i) => (
          <Link key={i.href} href={i.href} className="px-3 py-1 rounded-lg bg-white/10 text-sm whitespace-nowrap">
            {i.label}
          </Link>
        ))}
      </div>
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <header className="sticky top-0 z-10 backdrop-blur bg-white/70 border-b border-blue-100">
            <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
              <span className="font-semibold text-[var(--ink)]">Max CRM</span>
            </div>
          </header>
          <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">{children}</main>
          <footer className="border-t border-blue-100 py-4 text-center text-xs text-[var(--muted)]">
            <Link href="/privacy" className="hover:underline mx-2">Privacidade</Link>
            <Link href="/terms" className="hover:underline mx-2">Termos</Link>
            <Link href="/data-deletion" className="hover:underline mx-2">Exclusão de dados</Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
