import BotaoLink from "@/components/BotaoLink";
import Logo from "@/components/Logo";

// Layout das páginas públicas: início, login e cadastro.
// O grupo (site) não aparece na URL; ele só separa este layout do painel.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <nav
          aria-label="Principal"
          className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4"
        >
          <Logo />
          <div className="flex items-center gap-2">
            <BotaoLink href="/login" variante="discreto">
              Entrar
            </BotaoLink>
            <BotaoLink href="/cadastro">Criar conta</BotaoLink>
          </div>
        </nav>
      </header>

      <main id="conteudo" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <p className="mx-auto max-w-6xl px-6 py-6 text-sm text-slate-500">
          Projeto acadêmico de Desenvolvimento de Sistemas Web · Guilherme Pereira Teixeira e
          Arthur Nunes Barbosa
        </p>
      </footer>
    </>
  );
}
