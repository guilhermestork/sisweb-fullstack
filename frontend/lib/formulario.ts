// Estado dos formulários com useActionState. Toda Server Action de formulário
// devolve sempre este mesmo formato, então o componente nunca precisa adivinhar
// o que veio. Não tem nada de servidor: o Client Component também importa.
import type { DetalheErro } from "@/lib/tipos";

export type EstadoFormulario<Campo extends string = string> = {
  valores: Partial<Record<Campo, string>>; // o que foi digitado, para não apagar após um erro
  erros: Partial<Record<Campo, string>>; // mensagem de erro de cada campo
  erroGeral: string | null; // erro que não é de um campo (ex.: senha errada, API fora do ar)
};

export const ESTADO_INICIAL: EstadoFormulario = { valores: {}, erros: {}, erroGeral: null };

// Tira os espaços das pontas de todos os campos, MENOS da senha: a API guarda a
// senha exatamente como foi digitada, então " abc " e "abc" são diferentes.
export function lerValores<Campo extends string>(
  formData: FormData,
  campos: readonly Campo[],
): Record<Campo, string> {
  const valores = {} as Record<Campo, string>;
  for (const campo of campos) {
    const valor = formData.get(campo);
    const texto = typeof valor === "string" ? valor : "";
    valores[campo] = campo === "senha" ? texto : texto.trim();
  }
  return valores;
}

// detalhes da API ([{ campo, mensagem }]) → { campo: mensagem }.
// Se o mesmo campo tiver mais de um erro, fica o primeiro. Os nomes dos campos
// do formulário são os mesmos do corpo enviado à API, então batem com "campo".
export function errosPorCampo<Campo extends string>(
  detalhes: DetalheErro[],
): Partial<Record<Campo, string>> {
  const erros: Partial<Record<string, string>> = {};
  for (const { campo, mensagem } of detalhes) {
    erros[campo] ??= mensagem;
  }
  return erros;
}
