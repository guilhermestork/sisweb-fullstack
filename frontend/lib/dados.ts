// Camada de acesso a dados (DAL): as funções que as páginas do painel usam
// para ler da API. Todas passam por chamarApiLogado, então nenhuma página
// consegue buscar dados sem uma sessão válida.
import "server-only";
import { cache } from "react";
import { chamarApiLogado } from "@/lib/api";
import type { Processo, Usuario } from "@/lib/tipos";

// cache() do React: se o layout e a página pedirem o usuário na mesma
// renderização, a API é chamada uma vez só.
export const buscarUsuarioLogado = cache(() => chamarApiLogado<Usuario>("/auth/me"));

export function listarProcessos() {
  return chamarApiLogado<Processo[]>("/processos");
}
