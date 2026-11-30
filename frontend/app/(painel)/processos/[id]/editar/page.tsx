import type { Metadata } from "next";
import CabecalhoPagina from "@/components/CabecalhoPagina";
import { buscarProcesso, listarClientes } from "@/lib/dados";
import { atualizarProcesso } from "../../actions";
import FormularioProcesso from "../../FormularioProcesso";

export async function generateMetadata({ params }: PageProps<"/processos/[id]/editar">): Promise<Metadata> {
  const { id } = await params;
  const processo = await buscarProcesso(id);
  return { title: `Editar processo ${processo.numero}` };
}

export default async function EditarProcesso({ params }: PageProps<"/processos/[id]/editar">) {
  const { id } = await params;
  // As duas chamadas à API saem ao mesmo tempo.
  const [processo, clientes] = await Promise.all([buscarProcesso(id), listarClientes()]);

  return (
    <>
      <CabecalhoPagina
        titulo="Editar processo"
        descricao={processo.numero}
        voltar={{ href: `/processos/${processo.id}`, rotulo: "Voltar ao processo" }}
      />

      <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <FormularioProcesso
          acao={atualizarProcesso.bind(null, processo.id)}
          clientes={clientes.map(({ id, nome }) => ({ id, nome }))} // só o que o formulário usa: CPF, e-mail e telefone não vão ao navegador
          valoresIniciais={{
            numero: processo.numero,
            vara: processo.vara,
            comarca: processo.comarca,
            clienteId: String(processo.clienteId),
            status: processo.status,
          }}
          textoBotao="Salvar alterações"
          voltarPara={`/processos/${processo.id}`}
        />
      </div>
    </>
  );
}
