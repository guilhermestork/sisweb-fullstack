import type { Metadata } from "next";
import BotaoLink from "@/components/BotaoLink";
import CabecalhoPagina from "@/components/CabecalhoPagina";
import { listarClientes } from "@/lib/dados";
import ListaClientes from "./ListaClientes";

export const metadata: Metadata = {
  title: "Clientes",
};

// Server Component: GET /clientes (cada cliente vem com a quantidade de
// processos, calculada pela API com _count do Prisma).
export default async function Clientes() {
  const clientes = await listarClientes();

  return (
    <>
      <CabecalhoPagina
        titulo="Clientes"
        descricao="Pessoas atendidas pelo escritório."
        acoes={<BotaoLink href="/clientes/novo">Novo cliente</BotaoLink>}
      />

      {clientes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <p className="font-medium text-slate-700">Nenhum cliente cadastrado ainda.</p>
          <BotaoLink href="/clientes/novo" className="mt-4">
            Cadastrar o primeiro
          </BotaoLink>
        </div>
      ) : (
        <ListaClientes clientes={clientes} />
      )}
    </>
  );
}
