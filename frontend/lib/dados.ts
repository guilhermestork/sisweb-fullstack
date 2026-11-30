// Camada de acesso a dados (DAL): as funções que as páginas do painel usam
// para ler da API. Todas passam por chamarApiLogado, então nenhuma página
// consegue buscar dados sem uma sessão válida.
import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { chamarApiLogado, ErroApi } from "@/lib/api";
import type { ClienteComProcessos, ClienteNaLista, Processo, Usuario } from "@/lib/tipos";

// cache() do React: se o layout e a página (ou generateMetadata e a página)
// pedirem o mesmo dado na mesma renderização, a API é chamada uma vez só.
export const buscarUsuarioLogado = cache(() => chamarApiLogado<Usuario>("/auth/me"));

// Busca por id: 404 (não existe) e 400 (id que nem é número, ex. /processos/abc)
// viram a página "não encontrado" do Next. Qualquer outro erro sobe para o
// error.tsx.
async function buscarPorId<T>(caminho: string): Promise<T> {
  try {
    return await chamarApiLogado<T>(caminho);
  } catch (erro) {
    if (erro instanceof ErroApi && (erro.status === 404 || erro.status === 400)) notFound();
    throw erro;
  }
}

export function listarProcessos() {
  return chamarApiLogado<Processo[]>("/processos");
}

export const buscarProcesso = cache((id: string) =>
  buscarPorId<Processo>(`/processos/${encodeURIComponent(id)}`),
);

export function listarClientes() {
  return chamarApiLogado<ClienteNaLista[]>("/clientes");
}

export const buscarCliente = cache((id: string) =>
  buscarPorId<ClienteComProcessos>(`/clientes/${encodeURIComponent(id)}`),
);
