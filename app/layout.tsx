import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://app.clsdev.shop"),
  title: {
    default: "Max CRM | WhatsApp Business API para empresas",
    template: "%s | Max CRM",
  },
  description:
    "Conecte seu WhatsApp Business, crie templates aprovados, envie mensagens e atenda clientes em uma única plataforma.",
  keywords: [
    "WhatsApp Business API",
    "CRM WhatsApp",
    "templates WhatsApp",
    "atendimento WhatsApp",
  ],
  openGraph: {
    title: "Max CRM | WhatsApp Business API para empresas",
    description:
      "Conecte seu WhatsApp Business, crie templates aprovados, envie mensagens e atenda clientes em uma única plataforma.",
    url: "https://app.clsdev.shop",
    siteName: "Max CRM",
    locale: "pt_BR",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={inter.className}>
      <body className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
