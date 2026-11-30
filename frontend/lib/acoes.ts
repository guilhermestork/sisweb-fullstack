// Apoio às Server Actions: transforma um erro da chamada à API no estado que o
// formulário sabe mostrar.
import "server-only";
import { unstable_rethrow } from "next/navigation";
import { ErroApi } from "@/lib/api";
import { errosPorCampo, type EstadoFormulario } from "@/lib/formulario";

export const AVISO_API_FORA =
  "Não foi possível falar com o servidor agora. Se ele estava parado, pode levar alguns segundos para voltar: tente de novo.";

export function estadoDeErro<Campo extends string>(
  erro: unknown,
  valores: Partial<Record<Campo, string>>,
): EstadoFormulario<Campo> {
  // redirect() e notFound() funcionam lançando uma exceção interna do Next.
  // Se a sessão expirou, chamarApiLogado lança um redirect para o login, e o
  // catch da Server Action o captura junto com os erros da API. Aqui ele é
  // lançado de novo, para o redirect acontecer em vez de virar mensagem.
  unstable_rethrow(erro);

  // 400 com detalhes: erro de validação do Zod na API, campo a campo.
  if (erro instanceof ErroApi && erro.detalhes.length > 0) {
    return { valores, erros: errosPorCampo(erro.detalhes), erroGeral: null };
  }

  // Outros 4xx (401 senha errada, 409 duplicado, 404...): a mensagem da API
  // já está em português e serve para o usuário.
  if (erro instanceof ErroApi && erro.status < 500) {
    return { valores, erros: {}, erroGeral: erro.message };
  }

  // 5xx ou falha de rede: o detalhe técnico vai para o log do servidor, não
  // para a tela.
  console.error("[api]", erro);
  return { valores, erros: {}, erroGeral: AVISO_API_FORA };
}
