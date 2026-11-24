"use client";

import { useActionState } from "react";
import Alerta from "@/components/Alerta";
import BotaoEnviar from "@/components/BotaoEnviar";
import Campo from "@/components/Campo";
import { ESTADO_INICIAL } from "@/lib/formulario";
import { cadastrar } from "./actions";

export default function FormularioCadastro() {
  const [estado, acao] = useActionState(cadastrar, ESTADO_INICIAL);

  return (
    <form action={acao} className="flex flex-col gap-5">
      <Campo
        id="nome"
        rotulo="Nome"
        autoComplete="name"
        required
        defaultValue={estado.valores.nome}
        erro={estado.erros.nome}
      />
      <Campo
        id="email"
        rotulo="E-mail"
        type="email"
        autoComplete="email"
        required
        defaultValue={estado.valores.email}
        erro={estado.erros.email}
      />
      <Campo
        id="senha"
        rotulo="Senha"
        type="password"
        autoComplete="new-password"
        placeholder="Pelo menos 6 caracteres"
        required
        erro={estado.erros.senha}
      />

      {estado.erroGeral && <Alerta>{estado.erroGeral}</Alerta>}

      <BotaoEnviar textoEnviando="Criando conta...">Criar conta</BotaoEnviar>
    </form>
  );
}
