"use server";

import { redirect } from "next/navigation";
import { estadoDeErro } from "@/lib/acoes";
import { chamarApi, ErroApi } from "@/lib/api";
import { lerValores, type EstadoFormulario } from "@/lib/formulario";
import { salvarSessao } from "@/lib/sessao";
import type { Usuario } from "@/lib/tipos";

type CampoCadastro = "nome" | "email" | "senha";

export async function cadastrar(
  _estadoAnterior: EstadoFormulario<CampoCadastro>,
  formData: FormData,
): Promise<EstadoFormulario<CampoCadastro>> {
  const { nome, email, senha } = lerValores(formData, ["nome", "email", "senha"] as const);

  try {
    // 1) Cria o usuário (a API valida com Zod e guarda o hash bcrypt da senha).
    await chamarApi<Usuario>("/auth/register", { metodo: "POST", corpo: { nome, email, senha } });
    // 2) Já faz o login, para a pessoa não ter de digitar tudo de novo.
    const { token } = await chamarApi<{ token: string }>("/auth/login", {
      metodo: "POST",
      corpo: { email, senha },
    });
    await salvarSessao(token);
  } catch (erro) {
    // 409: a API avisa que o e-mail já existe; a mensagem vai para o campo.
    if (erro instanceof ErroApi && erro.status === 409) {
      return { valores: { nome, email }, erros: { email: erro.message }, erroGeral: null };
    }
    return estadoDeErro(erro, { nome, email });
  }

  redirect("/processos");
}
