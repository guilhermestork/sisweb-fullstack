import type { Metadata } from "next";
import Logo from "@/components/Logo";
import { buscarUsuarioLogado } from "@/lib/dados";
import { sair } from "./actions";
import NavPainel from "./NavPainel";

// Páginas com dados do escritório não devem aparecer em buscadores.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Layout do painel (área logada). Ele busca o usuário só para mostrar o nome.
// A proteção NÃO depende deste layout: o guia do Next avisa que layouts não
// renderizam de novo a cada navegação. Cada página busca os próprios dados
// por lib/dados.ts, que confere a sessão em toda chamada.
export default async function PainelLayout({ children }: LayoutProps<"/">) {
  const usuario = await buscarUsuarioLogado();

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <nav
          aria-label="Principal"
          className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3"
        >
          <div className="flex items-center gap-6">
            <Logo href="/processos" />
            <NavPainel />
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-600">
              Olá, <strong className="font-semibold text-slate-800">{usuario.nome}</strong>
            </span>
            <form action={sair}>
              <button
                type="submit"
                className="rounded-lg px-3 py-2 font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                Sair
              </button>
            </form>
          </div>
        </nav>
      </header>

      <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        {children}
      </main>
    </>
  );
}
