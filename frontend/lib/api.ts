// Único ponto de contato entre o front e a API do grupo (backend/).
//
// "server-only" faz o build falhar se algum Client Component importar este
// arquivo, mesmo que indiretamente. Assim, o endereço da API e o token do
// usuário nunca vão parar no JavaScript enviado ao navegador.
import "server-only";
import { redirect } from "next/navigation";
import { lerToken } from "@/lib/sessao";
import type { DetalheErro } from "@/lib/tipos";

// Resposta não-ok da API vira esta exceção. Quem chamou decide o que fazer:
// uma Server Action mostra os erros de cada campo no formulário; uma página
// deixa o error.tsx da rota cuidar.
export class ErroApi extends Error {
  constructor(
    public readonly status: number,
    mensagem: string,
    public readonly detalhes: DetalheErro[] = [],
  ) {
    super(mensagem);
    this.name = "ErroApi";
  }
}

// Lida a cada chamada, e não no topo do módulo: se a variável faltar, o erro
// aparece claro na hora do uso, e não como um fetch para "undefined/...".
function urlDaApi(): string {
  const url = process.env.API_URL;
  if (!url) {
    throw new Error(
      "Variável de ambiente API_URL ausente. Defina em .env.local (veja .env.example) e reinicie o Next.",
    );
  }
  // Todas as rotas da API ficam sob /api. Aceita a variável com ou sem esse
  // final, para um esquecimento no painel da Vercel não quebrar o login.
  const semBarra = url.replace(/\/+$/, "");
  return semBarra.endsWith("/api") ? semBarra : `${semBarra}/api`;
}

type Opcoes = {
  metodo?: "GET" | "POST" | "PATCH" | "DELETE";
  corpo?: unknown;
  token?: string;
};

export async function chamarApi<T>(
  caminho: string,
  { metodo = "GET", corpo, token }: Opcoes = {},
): Promise<T> {
  const cabecalhos: Record<string, string> = {};
  if (corpo !== undefined) cabecalhos["Content-Type"] = "application/json";
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  const resposta = await fetch(`${urlDaApi()}${caminho}`, {
    method: metodo,
    headers: cabecalhos,
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
    // Dados de cada usuário logado: nunca guardar em cache.
    cache: "no-store",
  });

  // 204 (DELETE) não tem corpo.
  if (resposta.status === 204) return undefined as T;

  // Um erro de proxy (ex.: 502 enquanto o Render acorda) pode vir em HTML.
  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    throw new ErroApi(
      resposta.status,
      dados?.erro ?? `A API respondeu ${resposta.status}`,
      dados?.detalhes ?? [],
    );
  }

  return dados as T;
}

// Chamada em nome do usuário logado. É aqui, perto dos dados, que a sessão é
// conferida de verdade (o proxy.ts só faz um filtro rápido pela existência do
// cookie). Toda página e toda Server Action do painel passa por esta função:
// - sem cookie: vai para o login;
// - token recusado pela API (vencido ou JWT_SECRET trocado): também.
export async function chamarApiLogado<T>(
  caminho: string,
  opcoes: Omit<Opcoes, "token"> = {},
): Promise<T> {
  const token = await lerToken();
  if (!token) redirect("/login");

  try {
    return await chamarApi<T>(caminho, { ...opcoes, token });
  } catch (erro) {
    if (erro instanceof ErroApi && erro.status === 401) {
      redirect("/login?sessao=expirada");
    }
    throw erro;
  }
}
