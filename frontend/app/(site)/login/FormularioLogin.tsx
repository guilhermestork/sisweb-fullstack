"use client";

import { useActionState } from "react";
import Alerta from "@/components/Alerta";
import BotaoEnviar from "@/components/BotaoEnviar";
import Campo from "@/components/Campo";
import { ESTADO_INICIAL } from "@/lib/formulario";
import { entrar } from "./actions";

// Client Component porque usa useActionState: ele guarda o estado que a
// Server Action devolve (erros, valores digitados) entre um envio e outro.
export default function FormularioLogin({ de }: { de?: string }) {
  const [estado, acao] = useActionState(entrar, ESTADO_INICIAL);

  return (
    <form action={acao} className="flex flex-col gap-5">
      {/* Página que o usuário tentou abrir antes de ser mandado ao login. */}
      <input type="hidden" name="de" value={de ?? ""} />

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
        autoComplete="current-password"
        required
        erro={estado.erros.senha}
      />

      {estado.erroGeral && <Alerta>{estado.erroGeral}</Alerta>}

      <BotaoEnviar textoEnviando="Entrando...">Entrar</BotaoEnviar>
    </form>
  );
}
