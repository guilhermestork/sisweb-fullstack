"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { estadoDeErro } from "@/lib/acoes";
import { chamarApiLogado, ErroApi } from "@/lib/api";
import { lerValores, type EstadoFormulario } from "@/lib/formulario";
import { CAMPOS_PROCESSO, type CampoProcesso, type Processo } from "@/lib/tipos";

type Estado = EstadoFormulario<CampoProcesso>;

// FormData só tem texto; a API espera clienteId como número. Campo vazio vira
// undefined (some do JSON), e a API responde "Campo obrigatório".
function montarCorpo(valores: Record<CampoProcesso, string>) {
  return {
    numero: valores.numero,
    vara: valores.vara,
    comarca: valores.comarca,
    clienteId: valores.clienteId ? Number(valores.clienteId) : undefined,
    status: valores.status || undefined,
  };
}

function tratarErro(erro: unknown, valores: Record<CampoProcesso, string>): Estado {
  // 409 de número repetido: a mensagem vai para o campo. A API também
  // responde 409 por violação de relação (ex.: o usuário do token foi
  // excluído); esse continua como erro geral, via estadoDeErro.
  if (erro instanceof ErroApi && erro.status === 409 && !erro.message.includes("relação")) {
    return { valores, erros: { numero: erro.message }, erroGeral: null };
  }
  return estadoDeErro(erro, valores);
}

export async function criarProcesso(_estado: Estado, formData: FormData): Promise<Estado> {
  const valores = lerValores(formData, CAMPOS_PROCESSO);
  let criado: Processo;

  try {
    // O responsável não vai no corpo: a API usa o usuário do token.
    criado = await chamarApiLogado<Processo>("/processos", {
      metodo: "POST",
      corpo: montarCorpo(valores),
    });
  } catch (erro) {
    return tratarErro(erro, valores);
  }

  // Descarta o que o Next guardou da lista, para ela aparecer já com o novo.
  revalidatePath("/processos");
  redirect(`/processos/${criado.id}`);
}

// O id chega "preso" pelo .bind() na página de edição:
// atualizarProcesso.bind(null, processo.id)
export async function atualizarProcesso(
  id: number,
  _estado: Estado,
  formData: FormData,
): Promise<Estado> {
  const valores = lerValores(formData, CAMPOS_PROCESSO);

  try {
    await chamarApiLogado<Processo>(`/processos/${id}`, {
      metodo: "PATCH",
      corpo: montarCorpo(valores),
    });
  } catch (erro) {
    return tratarErro(erro, valores);
  }

  revalidatePath("/processos");
  redirect(`/processos/${id}`);
}

export async function excluirProcesso(id: number) {
  try {
    await chamarApiLogado(`/processos/${id}`, { metodo: "DELETE" });
  } catch (erro) {
    // 404: alguém já excluiu (outra aba, outro usuário). O resultado é o
    // mesmo que o usuário queria, então seguimos para a lista.
    if (!(erro instanceof ErroApi && erro.status === 404)) throw erro;
  }

  revalidatePath("/processos");
  redirect("/processos?excluido=1");
}
