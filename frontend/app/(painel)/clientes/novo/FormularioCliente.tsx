"use client";

import Link from "next/link";
import { useActionState } from "react";
import Alerta from "@/components/Alerta";
import BotaoEnviar from "@/components/BotaoEnviar";
import Campo from "@/components/Campo";
import { ESTADO_INICIAL } from "@/lib/formulario";
import { criarCliente } from "../actions";

export default function FormularioCliente() {
  const [estado, acao] = useActionState(criarCliente, ESTADO_INICIAL);
  const { valores, erros } = estado;

  return (
    <form action={acao} className="flex flex-col gap-5">
      <Campo id="nome" rotulo="Nome completo" autoComplete="off" required defaultValue={valores.nome} erro={erros.nome} />
      <Campo
        id="cpf"
        rotulo="CPF"
        inputMode="numeric"
        placeholder="000.000.000-00"
        required
        defaultValue={valores.cpf}
        erro={erros.cpf}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id="email" rotulo="E-mail" type="email" opcional autoComplete="off" defaultValue={valores.email} erro={erros.email} />
        <Campo
          id="telefone"
          rotulo="Telefone"
          type="tel"
          opcional
          placeholder="(48) 99999-9999"
          defaultValue={valores.telefone}
          erro={erros.telefone}
        />
      </div>

      {estado.erroGeral && <Alerta>{estado.erroGeral}</Alerta>}

      <div className="flex items-center gap-3 pt-2">
        <BotaoEnviar>Cadastrar cliente</BotaoEnviar>
        <Link href="/clientes" className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
