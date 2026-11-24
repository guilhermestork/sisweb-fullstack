import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSAO } from "@/lib/cookie-sessao";

// Roda ANTES de a rota renderizar (no Next 16, o antigo middleware.ts virou
// proxy.ts). É uma checagem otimista: só olha se o cookie de sessão existe,
// sem chamar a API, porque o proxy roda em toda navegação, inclusive nos
// prefetches dos <Link>.
//
// A checagem de verdade (o token é válido?) acontece em chamarApiLogado, em
// lib/api.ts, quando a página pede dados à API.
export default function proxy(request: NextRequest) {
  if (request.cookies.has(COOKIE_SESSAO)) {
    return NextResponse.next();
  }

  // Sem sessão: vai para o login, lembrando a página que a pessoa queria abrir.
  const login = new URL("/login", request.url);
  login.searchParams.set("de", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(login);
}

// Só as áreas do painel. Página inicial, login, cadastro e arquivos estáticos
// nem passam pelo proxy.
export const config = {
  matcher: ["/processos/:path*", "/clientes/:path*"],
};
