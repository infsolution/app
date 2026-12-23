import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f4f8ff] text-[#0b1b33]">
      <header className="border-b border-blue-100 bg-white/80 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2e7cf6] to-[#155eef] flex items-center justify-center font-bold text-white">
              M
            </div>
            <span className="text-lg font-semibold">Max CRM</span>
          </div>
          <nav className="flex gap-6 items-center">
            <Link href="/privacy" className="text-sm text-[#5b6b82] hover:text-[#155eef] transition-colors">
              Privacidade
            </Link>
            <Link href="/terms" className="text-sm text-[#5b6b82] hover:text-[#155eef] transition-colors">
              Termos
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl bg-[#155eef] px-5 py-2 text-sm font-medium text-white hover:bg-[#1149c4] transition-colors"
            >
              Entrar
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-4 py-20 md:py-28 text-center">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#0b1b33] mb-6 leading-tight">
          Plataforma de atendimento e mensagens via{" "}
          <span className="text-[#155eef]">WhatsApp Business API</span> para empresas
        </h1>
        <p className="text-lg md:text-xl text-[#5b6b82] max-w-2xl mx-auto mb-10 leading-relaxed">
          Conecte seu WhatsApp Business, crie templates aprovados, envie mensagens em escala e
          atenda clientes em uma única plataforma. Tudo com a confiabilidade da API oficial da Meta.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-xl bg-[#155eef] px-8 py-3 text-lg font-medium text-white hover:bg-[#1149c4] transition-colors shadow-lg shadow-blue-500/20"
          >
            Começar agora
          </Link>
          <Link
            href="/privacy"
            className="inline-flex items-center justify-center rounded-xl border border-blue-200 bg-white px-8 py-3 text-lg font-medium text-[#155eef] hover:bg-blue-50 transition-colors"
          >
            Ver política de privacidade
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16 border-t border-blue-100">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-blue-100">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2e7cf6] to-[#155eef] flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#0b1b33] mb-2">Conexão Oficial</h3>
            <p className="text-[#5b6b82]">Integração direta com a WhatsApp Business API via Meta Embedded Signup.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-blue-100">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2e7cf6] to-[#155eef] flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#0b1b33] mb-2">Templates Aprovados</h3>
            <p className="text-[#5b6b82]">Crie, gerencie e envie templates de mensagem conforme diretrizes da Meta.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-blue-100">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2e7cf6] to-[#155eef] flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#0b1b33] mb-2">Mensagens em Escala</h3>
            <p className="text-[#5b6b82]">Envie e receba mensagens, monitore status de entrega e gerencie conversas.</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-blue-100 bg-white py-8">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-[#5b6b82]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2e7cf6] to-[#155eef] flex items-center justify-center font-bold text-white text-sm">
                M
              </div>
              <span className="font-semibold">Max CRM</span>
            </div>
            <nav className="flex gap-6">
              <Link href="/privacy" className="hover:text-[#155eef] transition-colors">Privacidade</Link>
              <Link href="/terms" className="hover:text-[#155eef] transition-colors">Termos</Link>
              <Link href="/data-deletion" className="hover:text-[#155eef] transition-colors">Exclusão de dados</Link>
            </nav>
            <p className="text-xs">© 2024 Max CRM. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}