"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { login as loginApi, register as registerApi, logout as logoutApi, me as meApi, type AuthUser } from "@/lib/auth";

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (input: { email: string; password: string; name?: string }) => Promise<AuthUser>;
  register: (input: { email: string; password: string; name?: string }) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refetch: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return ctx;
}

const PUBLIC_PATHS = ["/", "/login", "/register", "/privacy", "/terms", "/data-deletion"];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(path + "/"));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  const refetch = async () => {
    try {
      const data = await meApi();
      setUser(data?.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isPublicPath(pathname)) {
      setUser(null);
      setLoading(false);
      return;
    }
    refetch();
  }, [pathname]);

  const handleLogin = async (input: { email: string; password: string; name?: string }) => {
    const u = await loginApi(input);
    setUser(u);
    return u;
  };

  const handleRegister = async (input: { email: string; password: string; name?: string }) => {
    const u = await registerApi(input);
    setUser(u);
    return u;
  };

  const handleLogout = async () => {
    await logoutApi();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login: handleLogin, register: handleRegister, logout: handleLogout, refetch }}>
      {children}
    </AuthContext.Provider>
  );
}