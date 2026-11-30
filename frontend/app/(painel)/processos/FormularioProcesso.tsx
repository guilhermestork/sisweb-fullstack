"use client";

import Link from "next/link";
import { useActionState } from "react";
import Alerta from "@/components/Alerta";
import BotaoEnviar from "@/components/BotaoEnviar";
import Campo from "@/components/Campo";
import { ROTULO_STATUS } from "@/lib/formatar";
import type { EstadoFormulario } from "@/lib/formulario";
import { STATUS_PROCESSO, type CampoProcesso, type Referencia } from "@/lib/tipos";

type Estado = EstadoFormulario<CampoProcesso>;

type Props = {
  // criarProcesso, ou atualizarProcesso com o id já preso pelo .bind()
  acao: (estado: Estado, formData: FormData) => Promise<Estado>;
  clientes: Referencia[];
  valoresIniciais?: Partial<Record<CampoProcesso, string>>;
  textoBotao: string;
  voltarPara: string;
};

// O mesmo formulário serve para criar e para editar: só mudam a Server
// Action e os valores iniciais.
export default function FormularioProcesso({
  acao,
  clientes,
  valoresIniciais = {},
  textoBotao,
  voltarPara,
}: Props) {
  const [estado, acaoDoForm] = useActionState(acao, {
    valores: valoresIniciais,
    erros: {},
    erroGeral: null,
  });
  const { valores, erros } = estado;

  return (
    <form action={acaoDoForm} className="flex flex-col gap-5">
      <Campo
        id="numero"
        rotulo="Número do processo"
        placeholder="0000000-00.0000.0.00.0000"
        required
        defaultValue={valores.numero}
        erro={erros.numero}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id="vara" rotulo="Vara" placeholder="Ex.: 2ª Vara Cível" required defaultValue={valores.vara} erro={erros.vara} />
        <Campo id="comarca" rotulo="Comarca" placeholder="Ex.: Florianópolis" required defaultValue={valores.comarca} erro={erros.comarca} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {/* key = valor: depois de uma Server Action, o React reseta o form, e um
            <select> volta à opção que estava marcada quando ele foi criado (o
            React não atualiza o defaultValue de um <select> já na tela). Com a
            key, um valor novo recria o <select> já com a opção certa. */}
        <Campo id="clienteId" rotulo="Cliente" erro={erros.clienteId}>
          {(props) => (
            <select key={valores.clienteId ?? ""} {...props} required defaultValue={valores.clienteId ?? ""}>
              <option value="" disabled>
                Selecione o cliente
              </option>
              {clientes.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.nome}
                </option>
              ))}
            </select>
          )}
        </Campo>

        <Campo id="status" rotulo="Situação" erro={erros.status}>
          {(props) => (
            <select key={valores.status ?? "ativo"} {...props} defaultValue={valores.status ?? "ativo"}>
              {STATUS_PROCESSO.map((status) => (
                <option key={status} value={status}>
                  {ROTULO_STATUS[status]}
                </option>
              ))}
            </select>
          )}
        </Campo>
      </div>

      {estado.erroGeral && <Alerta>{estado.erroGeral}</Alerta>}

      <div className="flex items-center gap-3 pt-2">
        <BotaoEnviar>{textoBotao}</BotaoEnviar>
        <Link href={voltarPara} className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
