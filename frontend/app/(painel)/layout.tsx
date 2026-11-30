import type { Metadata } from "next";
import { Suspense } from "react";
import Logo from "@/components/Logo";
import { buscarUsuarioLogado } from "@/lib/dados";
import { sair } from "./actions";
import NavPainel from "./NavPainel";

// Páginas com dados do escritório não devem aparecer em buscadores.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Nome do usuário logado. Fica num componente próprio, dentro de <Suspense>,
// para o layout não esperar a API: o cabeçalho e o loading.tsx da página
// aparecem na hora, e o nome entra quando o /auth/me responder.
async function UsuarioLogado() {
  const usuario = await buscarUsuarioLogado();
  return <strong className="font-semibold text-slate-800">{usuario.nome}</strong>;
}

// Layout do painel (área logada). Ele busca o usuário só para mostrar o nome.
// A proteção NÃO depende deste layout: o guia do Next avisa que layouts não
// renderizam de novo a cada navegação. Cada página busca os próprios dados
// por lib/dados.ts, que confere a sessão em toda chamada.
export default function PainelLayout({ children }: LayoutProps<"/">) {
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
              Olá,{" "}
              <Suspense fallback={<span className="inline-block h-3 w-24 animate-pulse rounded bg-slate-200" />}>
                <UsuarioLogado />
              </Suspense>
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
