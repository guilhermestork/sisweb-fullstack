// Sessão = o JWT emitido pela API, guardado num cookie httpOnly.
//
// httpOnly: o JavaScript do navegador não consegue ler o cookie, então um
// script malicioso injetado na página não rouba o token. O navegador só o
// envia de volta ao nosso servidor Next, que o repassa à API no cabeçalho
// Authorization.
import "server-only";
import { cookies } from "next/headers";
import { COOKIE_SESSAO } from "@/lib/cookie-sessao";

// O JWT tem três partes separadas por ponto; a do meio é um JSON em base64url
// com o campo "exp" (expiração, em segundos). Aqui só LEMOS a data para o
// cookie vencer junto com o token. Quem confere a assinatura é a API.
function expiracaoDoToken(token: string): Date | undefined {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    return typeof payload.exp === "number" ? new Date(payload.exp * 1000) : undefined;
  } catch {
    return undefined;
  }
}

// Só pode ser chamada em Server Action ou Route Handler (regra do Next:
// cookies não podem ser gravados durante a renderização de uma página).
export async function salvarSessao(token: string) {
  const loja = await cookies();
  loja.set(COOKIE_SESSAO, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // só por HTTPS em produção
    sameSite: "lax", // não vai junto em requisições disparadas por outros sites
    path: "/",
    expires: expiracaoDoToken(token),
  });
}

export async function lerToken(): Promise<string | undefined> {
  const loja = await cookies();
  return loja.get(COOKIE_SESSAO)?.value;
}

export async function apagarSessao() {
  const loja = await cookies();
  loja.delete(COOKIE_SESSAO);
}

// Para onde mandar o usuário depois do login. Só aceita caminhos do próprio
// site ("/processos/3"). Sem isso, um link como /login?de=https://golpe.com
// seria um open redirect.
//
// Em vez de conferir o texto com uma regex, deixamos o próprio parser de URL
// interpretar o destino, do jeito que o navegador fará: "//golpe.com",
// "/\golpe.com" e "/<tab>/golpe.com" (o parser descarta tabs) apontam para
// outra origem e são recusados.
const ORIGEM_INTERNA = "http://interno.invalid";

export function destinoSeguro(destino: unknown): string {
  if (typeof destino !== "string" || !destino.startsWith("/")) return "/processos";
  try {
    const url = new URL(destino, ORIGEM_INTERNA);
    if (url.origin === ORIGEM_INTERNA) return url.pathname + url.search + url.hash;
  } catch {
    // destino malformado: cai no padrão
  }
  return "/processos";
}
