import type { Metadata } from "next";
import Image from "next/image";
import BotaoLink from "@/components/BotaoLink";
// Import estático: o Next lê a largura e a altura do arquivo no build (o
// layout não "pula" enquanto a imagem carrega) e gera o placeholder borrado.
import previaProcessos from "@/public/previa-processos.png";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const RECURSOS = [
  {
    titulo: "Clientes",
    descricao:
      "Cadastro com CPF e contato, e a lista de todos os processos de cada cliente num só lugar.",
  },
  {
    titulo: "Processos",
    descricao:
      "Número, vara, comarca e situação (ativo, arquivado ou encerrado) de cada processo judicial.",
  },
  {
    titulo: "Responsáveis",
    descricao:
      "Todo processo tem um advogado responsável: quem o cadastrou. Só quem entra com login vê os dados.",
  },
];

// Página pública e estática: não depende de quem está logado, então o Next
// gera o HTML uma vez no build. É a página que os buscadores indexam.
export default function Inicio() {
  return (
    <>
      <section className="bg-linear-to-b from-marca-clara to-transparent">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <p className="text-sm font-semibold uppercase tracking-wider text-destaque">
            Para escritórios de advocacia
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight text-marca-escura sm:text-5xl">
            Os processos do escritório, organizados num só lugar
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-600">
            Cadastre clientes, acompanhe a situação de cada processo judicial e saiba quem é o
            advogado responsável. Os dados só aparecem para quem entra com login.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <BotaoLink href="/login" className="px-6 py-3 text-base">
              Entrar no sistema
            </BotaoLink>
            <BotaoLink href="/cadastro" variante="secundario" className="px-6 py-3 text-base">
              Criar uma conta
            </BotaoLink>
          </div>
        </div>
      </section>

      <section aria-label="Prévia do sistema" className="mx-auto max-w-6xl px-6">
        {/* O PNG original tem 2400 px de largura (~270 KB). O next/image serve
            uma versão em WebP/AVIF do tamanho que cada tela precisa (sizes),
            com lazy loading, porque a imagem fica abaixo da dobra. */}
        <Image
          src={previaProcessos}
          alt="Tela de processos do sistema: lista com número, cliente, vara, responsável e situação, filtros por situação e busca"
          sizes="(min-width: 1152px) 1104px, calc(100vw - 48px)"
          placeholder="blur"
          className="rounded-xl border border-slate-200 shadow-xl shadow-marca/10"
        />
      </section>

      <section aria-labelledby="recursos" className="mx-auto max-w-6xl px-6 py-16">
        <h2 id="recursos" className="text-2xl font-bold text-marca-escura">
          O que dá para fazer
        </h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-3">
          {RECURSOS.map((recurso) => (
            <li
              key={recurso.titulo}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="font-semibold text-marca">{recurso.titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{recurso.descricao}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
