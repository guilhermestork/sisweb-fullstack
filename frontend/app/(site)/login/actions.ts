"use server";

import { redirect } from "next/navigation";
import { estadoDeErro } from "@/lib/acoes";
import { chamarApi } from "@/lib/api";
import { lerValores, type EstadoFormulario } from "@/lib/formulario";
import { destinoSeguro, salvarSessao } from "@/lib/sessao";
import type { Usuario } from "@/lib/tipos";

type CampoLogin = "email" | "senha";

export async function entrar(
  _estadoAnterior: EstadoFormulario<CampoLogin>,
  formData: FormData,
): Promise<EstadoFormulario<CampoLogin>> {
  const { email, senha } = lerValores(formData, ["email", "senha"] as const);

  try {
    // A API confere a senha com bcrypt e devolve o JWT assinado.
    const { token } = await chamarApi<{ token: string; usuario: Usuario }>("/auth/login", {
      metodo: "POST",
      corpo: { email, senha },
    });
    await salvarSessao(token);
  } catch (erro) {
    // A senha nunca volta para o formulário.
    return estadoDeErro(erro, { email });
  }

  // Fora do try: o redirect funciona lançando uma exceção especial, que o
  // catch acima engoliria.
  redirect(destinoSeguro(formData.get("de")));
}
