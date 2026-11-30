"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { estadoDeErro } from "@/lib/acoes";
import { chamarApiLogado, ErroApi } from "@/lib/api";
import { lerValores, type EstadoFormulario } from "@/lib/formulario";
import { CAMPOS_CLIENTE, type CampoCliente, type Cliente } from "@/lib/tipos";

type Estado = EstadoFormulario<CampoCliente>;

export async function criarCliente(_estado: Estado, formData: FormData): Promise<Estado> {
  const valores = lerValores(formData, CAMPOS_CLIENTE);
  let criado: Cliente;

  try {
    criado = await chamarApiLogado<Cliente>("/clientes", {
      metodo: "POST",
      corpo: {
        nome: valores.nome,
        // A API aceita o CPF com ou sem pontuação e guarda só os dígitos.
        cpf: valores.cpf,
        // E-mail e telefone são opcionais: vazio vira undefined (some do
        // JSON). Se fosse "", a API tentaria validar "" como e-mail.
        email: valores.email || undefined,
        telefone: valores.telefone || undefined,
      },
    });
  } catch (erro) {
    // 409: CPF já cadastrado. A mensagem vai para o campo.
    if (erro instanceof ErroApi && erro.status === 409) {
      return { valores, erros: { cpf: erro.message }, erroGeral: null };
    }
    return estadoDeErro(erro, valores);
  }

  revalidatePath("/clientes");
  redirect(`/clientes/${criado.id}`);
}
