import type { Metadata } from "next";
import Link from "next/link";
import BotaoLink from "@/components/BotaoLink";
import CabecalhoPagina from "@/components/CabecalhoPagina";
import SeloStatus from "@/components/SeloStatus";
import { buscarCliente } from "@/lib/dados";
import { formatarCpf, formatarData } from "@/lib/formatar";

export async function generateMetadata({ params }: PageProps<"/clientes/[id]">): Promise<Metadata> {
  const { id } = await params;
  const cliente = await buscarCliente(id);
  return { title: cliente.nome };
}

// GET /clientes/:id já traz o cliente com a lista resumida dos processos dele
// (include do Prisma na API): uma chamada só para a página inteira.
export default async function DetalheCliente({ params }: PageProps<"/clientes/[id]">) {
  const { id } = await params;
  const cliente = await buscarCliente(id);

  const dados = [
    { rotulo: "CPF", valor: formatarCpf(cliente.cpf) },
    { rotulo: "E-mail", valor: cliente.email ?? "—" },
    { rotulo: "Telefone", valor: cliente.telefone ?? "—" },
    { rotulo: "Cliente desde", valor: formatarData(cliente.criadoEm) },
  ];

  return (
    <>
      <CabecalhoPagina
        titulo={cliente.nome}
        voltar={{ href: "/clientes", rotulo: "Clientes" }}
        acoes={<BotaoLink href={`/processos/novo?cliente=${cliente.id}`}>Novo processo para este cliente</BotaoLink>}
      />

      <dl className="grid max-w-3xl gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 shadow-sm sm:grid-cols-2">
        {dados.map(({ rotulo, valor }) => (
          <div key={rotulo} className="bg-white px-5 py-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{rotulo}</dt>
            <dd className="mt-1 text-sm text-slate-800">{valor}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="processos-do-cliente" className="mt-10 max-w-3xl">
        <h2 id="processos-do-cliente" className="text-lg font-semibold text-marca-escura">
          Processos ({cliente.processos.length})
        </h2>
        {cliente.processos.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center text-sm text-slate-500">
            Nenhum processo para este cliente.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {cliente.processos.map((processo) => (
              <li key={processo.id} className="flex items-center justify-between px-5 py-3">
                <Link href={`/processos/${processo.id}`} className="text-sm font-medium text-marca hover:underline">
                  {processo.numero}
                </Link>
                <SeloStatus status={processo.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
