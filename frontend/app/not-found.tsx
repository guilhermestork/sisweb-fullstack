import type { Metadata } from "next";
import BotaoLink from "@/components/BotaoLink";

export const metadata: Metadata = {
  title: "Página não encontrada",
};

export default function NaoEncontrada() {
  return (
    <main id="conteudo" className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-sm font-semibold text-destaque">Erro 404</p>
      <h1 className="mt-2 text-3xl font-bold text-marca-escura">Página não encontrada</h1>
      <p className="mt-4 text-slate-600">O endereço pode ter sido digitado errado, ou o registro foi removido.</p>
      <BotaoLink href="/" className="mt-8">
        Voltar ao início
      </BotaoLink>
    </main>
  );
}
