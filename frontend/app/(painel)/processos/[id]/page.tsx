import type { Metadata } from "next";
import Link from "next/link";
import BotaoLink from "@/components/BotaoLink";
import CabecalhoPagina from "@/components/CabecalhoPagina";
import SeloStatus from "@/components/SeloStatus";
import { buscarProcesso } from "@/lib/dados";
import { formatarData } from "@/lib/formatar";
import { excluirProcesso } from "../actions";
import BotaoExcluir from "./BotaoExcluir";

// Título da aba com o número do processo. buscarProcesso usa cache() do
// React, então esta chamada e a da página viram uma requisição só à API.
export async function generateMetadata({ params }: PageProps<"/processos/[id]">): Promise<Metadata> {
  const { id } = await params;
  const processo = await buscarProcesso(id);
  return { title: `Processo ${processo.numero}` };
}

export default async function DetalheProcesso({ params }: PageProps<"/processos/[id]">) {
  const { id } = await params;
  const processo = await buscarProcesso(id);

  const dados = [
    { rotulo: "Vara", valor: processo.vara },
    { rotulo: "Comarca", valor: processo.comarca },
    {
      rotulo: "Cliente",
      valor: (
        <Link href={`/clientes/${processo.cliente.id}`} className="font-medium text-marca hover:underline">
          {processo.cliente.nome}
        </Link>
      ),
    },
    { rotulo: "Responsável", valor: processo.usuarioResponsavel.nome },
    { rotulo: "Cadastrado em", valor: formatarData(processo.criadoEm) },
    { rotulo: "Última alteração", valor: formatarData(processo.atualizadoEm) },
  ];

  return (
    <>
      <CabecalhoPagina
        titulo={processo.numero}
        descricao={<SeloStatus status={processo.status} />}
        voltar={{ href: "/processos", rotulo: "Processos" }}
        acoes={
          <>
            <BotaoLink href={`/processos/${processo.id}/editar`} variante="secundario">
              Editar
            </BotaoLink>
            <BotaoExcluir acao={excluirProcesso.bind(null, processo.id)} numero={processo.numero} />
          </>
        }
      />

      <dl className="grid max-w-3xl gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 shadow-sm sm:grid-cols-2">
        {dados.map(({ rotulo, valor }) => (
          <div key={rotulo} className="bg-white px-5 py-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{rotulo}</dt>
            <dd className="mt-1 text-sm text-slate-800">{valor}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
