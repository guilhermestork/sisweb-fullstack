import type { Metadata } from "next";
import Alerta from "@/components/Alerta";
import BotaoLink from "@/components/BotaoLink";
import CabecalhoPagina from "@/components/CabecalhoPagina";
import { listarProcessos } from "@/lib/dados";
import ListaProcessos from "./ListaProcessos";

export const metadata: Metadata = {
  title: "Processos",
};

// Server Component: busca os processos na API do grupo (GET /processos) no
// servidor, com o token do cookie, e entrega o HTML pronto. A parte
// interativa (filtro e busca) fica no Client Component ListaProcessos.
export default async function Processos({ searchParams }: PageProps<"/processos">) {
  const [processos, { excluido }] = await Promise.all([listarProcessos(), searchParams]);

  return (
    <>
      <CabecalhoPagina
        titulo="Processos"
        descricao="Todos os processos do escritório, com cliente, responsável e situação."
        acoes={<BotaoLink href="/processos/novo">Novo processo</BotaoLink>}
      />

      {excluido && (
        <div className="mb-6">
          <Alerta tipo="sucesso">Processo excluído.</Alerta>
        </div>
      )}

      {processos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <p className="font-medium text-slate-700">Nenhum processo cadastrado ainda.</p>
          <BotaoLink href="/processos/novo" className="mt-4">
            Cadastrar o primeiro
          </BotaoLink>
        </div>
      ) : (
        <ListaProcessos processos={processos} />
      )}
    </>
  );
}
