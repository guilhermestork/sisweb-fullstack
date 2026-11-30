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

  // Só navegações (GET) são redirecionadas. Server Actions chegam como POST
  // para a própria página, e o cliente do Next não sabe lidar com um 307
  // como resposta delas: quem saiu em outra aba e clicou em "Salvar" veria
  // uma tela de erro. Elas seguem adiante, e a própria action confere a
  // sessão (chamarApiLogado manda para o login, do jeito que o Next entende),
  // como a documentação do proxy recomenda.
  if (request.method !== "GET" && request.method !== "HEAD") {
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
