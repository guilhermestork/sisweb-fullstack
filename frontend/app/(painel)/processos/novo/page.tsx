import type { Metadata } from "next";
import Link from "next/link";
import CabecalhoPagina from "@/components/CabecalhoPagina";
import { listarClientes } from "@/lib/dados";
import { criarProcesso } from "../actions";
import FormularioProcesso from "../FormularioProcesso";

export const metadata: Metadata = {
  title: "Novo processo",
};

export default async function NovoProcesso({ searchParams }: PageProps<"/processos/novo">) {
  // ?cliente=3 (vindo da página do cliente) já deixa o cliente escolhido.
  const [clientes, { cliente }] = await Promise.all([listarClientes(), searchParams]);

  return (
    <>
      <CabecalhoPagina
        titulo="Novo processo"
        descricao="Você será registrado como o advogado responsável."
        voltar={{ href: "/processos", rotulo: "Processos" }}
      />

      <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {clientes.length === 0 ? (
          <p className="text-sm text-slate-600">
            Todo processo pertence a um cliente, e ainda não há nenhum cadastrado.{" "}
            <Link href="/clientes/novo" className="font-semibold text-marca hover:underline">
              Cadastre um cliente primeiro
            </Link>
            .
          </p>
        ) : (
          <FormularioProcesso
            acao={criarProcesso}
            clientes={clientes.map(({ id, nome }) => ({ id, nome }))} // só o que o formulário usa: CPF, e-mail e telefone não vão ao navegador
            valoresIniciais={{ clienteId: typeof cliente === "string" ? cliente : undefined }}
            textoBotao="Cadastrar processo"
            voltarPara="/processos"
          />
        )}
      </div>
    </>
  );
}
