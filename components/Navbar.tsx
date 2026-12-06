"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const authLinks = (
    <div className="flex gap-4 items-center">
      {loading ? (
        <span className="text-sm text-gray-500">Entrando...</span>
      ) : user ? (
        <>
          <span className="text-sm text-gray-600">{user.email}</span>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-600 hover:text-gray-900 underline"
          >
            Sair
          </button>
        </>
      ) : (
        <>
          <Link
            href="/login"
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Entrar
          </Link>
          <Link
            href="/register"
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Criar conta
          </Link>
        </>
      )}
    </div>
  );

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-gray-900">
          WhatsApp Tech Provider
        </Link>
        <div className="flex gap-6 text-sm">
          <Link href="/connect" className="text-gray-600 hover:text-gray-900">
            Conectar
          </Link>
          <Link href="/test-send" className="text-gray-600 hover:text-gray-900">
            Test Send
          </Link>
          <Link href="/templates" className="text-gray-600 hover:text-gray-900">
            Templates
          </Link>
        </div>
        {authLinks}
      </div>
    </nav>
  );
}
