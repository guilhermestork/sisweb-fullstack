"use client";

import type { FormEvent } from "react";
import BotaoEnviar from "@/components/BotaoEnviar";

// Formulário de um botão só: a exclusão é uma Server Action (excluirProcesso
// com o id preso pelo .bind()). Client Component por causa do onSubmit, que
// pede confirmação antes de enviar.
export default function BotaoExcluir({ acao, numero }: { acao: () => Promise<void>; numero: string }) {
  function confirmar(evento: FormEvent<HTMLFormElement>) {
    if (!window.confirm(`Excluir o processo ${numero}? Essa ação não pode ser desfeita.`)) {
      evento.preventDefault();
    }
  }

  return (
    <form action={acao} onSubmit={confirmar}>
      <BotaoEnviar variante="perigo" textoEnviando="Excluindo...">
        Excluir
      </BotaoEnviar>
    </form>
  );
}
