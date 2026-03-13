export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-zinc-900 mb-2">
          Plataforma da Agência Digital
        </h1>
        <p className="text-sm text-zinc-500 mb-6">
          Centralize projetos, clientes, equipe e financeiro em um só lugar.
        </p>
        <div className="space-y-3">
          <a
            href="/login"
            className="flex w-full items-center justify-center rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Acessar painel
          </a>
          <p className="text-xs text-zinc-500">
            MVP: login, dashboard, projetos, briefing, arquivos, comentários e
            financeiro básico.
          </p>
        </div>
      </div>
    </div>
  );
}
