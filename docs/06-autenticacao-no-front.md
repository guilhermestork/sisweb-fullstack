# 06 — Autenticação no front-end

A API (Etapa 1) já sabe emitir e conferir JWT ([doc 03](03-autenticacao.md)). O front-end precisa resolver três coisas:

1. **Onde guardar o token** depois do login.
2. **Como mandá-lo** em cada chamada à API.
3. **Como impedir** que alguém sem login veja as páginas do painel.

## Visão geral

```
 Login          FormularioLogin ──▶ Server Action entrar() ──▶ POST /api/auth/login ──▶ { token }
                                    salvarSessao(token): cookie "sessao" httpOnly
                                    redirect("/processos")

 Navegação      GET /processos ──▶ proxy.ts: tem cookie? ── não ──▶ 307 /login?de=/processos
                                        │ sim
                                        ▼
                                   page.tsx ──▶ chamarApiLogado ──▶ GET /api/processos (Bearer token)
                                                     │ API respondeu 401? ──▶ redirect("/login?sessao=expirada")

 Sair           botão "Sair" ──▶ Server Action sair(): apaga o cookie ──▶ redirect("/login")
```

## 1. Onde guardar o token: cookie httpOnly

O login é a Server Action `entrar` (`app/(site)/login/actions.ts`). Ela roda **no servidor do Next**, chama a API e, se der certo, grava o token com `salvarSessao` (`lib/sessao.ts`):

```ts
loja.set("sessao", token, {
  httpOnly: true,                                    // o JavaScript da página não lê o cookie
  secure: process.env.NODE_ENV === "production",     // em produção, só vai por HTTPS
  sameSite: "lax",                                   // não vai junto em requisições disparadas por outros sites
  path: "/",
  expires: expiracaoDoToken(token),                  // vence junto com o JWT (1 dia)
});
```

**Por que não `localStorage`?** Qualquer script rodando na página consegue ler o `localStorage`. Se um dia entrar um script malicioso (uma biblioteca comprometida, por exemplo), ele leva o token. Com `httpOnly`, o navegador guarda o cookie e o envia ao nosso servidor, mas `document.cookie` não o enxerga.

`expiracaoDoToken` lê o campo `exp` de dentro do JWT, sem conferir a assinatura (quem confere é a API), só para o cookie vencer na mesma hora que o token.

> Regra do Next: cookies só podem ser gravados ou apagados em **Server Actions** ou **Route Handlers**, nunca durante a renderização de uma página. Por isso login e logout são Server Actions.

## 2. Como mandar o token: `chamarApiLogado`

O navegador nunca fala com a API. Quem fala é o servidor do Next, que lê o cookie e repassa o token:

```ts
// lib/api.ts
export async function chamarApiLogado<T>(caminho, opcoes = {}) {
  const token = await lerToken();
  if (!token) redirect("/login");

  try {
    return await chamarApi<T>(caminho, { ...opcoes, token });   // Authorization: Bearer <token>
  } catch (erro) {
    if (erro instanceof ErroApi && erro.status === 401) redirect("/login?sessao=expirada");
    throw erro;
  }
}
```

Toda página e toda Server Action do painel usa essa função (diretamente ou via `lib/dados.ts`). Então **toda chamada confere a sessão**:

| Situação | Resultado |
|---|---|
| Sem cookie | Vai para `/login` |
| Token vencido, ou `JWT_SECRET` da API trocado | A API responde 401 → `/login?sessao=expirada`, com o aviso "Sua sessão expirou" |
| Usuário excluído do banco, mas com cookie válido | `/auth/me` responde 404 → mesmo tratamento de sessão expirada (`lib/dados.ts`) |

## 3. Como proteger as rotas: duas camadas

### Camada 1: `proxy.ts` (filtro rápido)

No Next 16, o antigo `middleware.ts` virou `proxy.ts`. Ele roda **antes** de a página renderizar, só nas rotas do `matcher`:

```ts
export const config = { matcher: ["/processos/:path*", "/clientes/:path*"] };
```

Se não houver cookie, ele redireciona para `/login?de=/processos/7`, lembrando a página que a pessoa queria abrir. Ele **não chama a API**: só confere se o cookie existe. O proxy roda em toda navegação, inclusive nos pré-carregamentos dos `<Link>`, e uma chamada à API em cada um deixaria tudo lento.

O proxy só redireciona navegações (`GET`). Server Actions chegam como `POST` para a própria página, e o cliente do Next não sabe tratar um 307 como resposta delas. Elas passam direto, e a própria action confere a sessão via `chamarApiLogado`. É o que a documentação do Next recomenda: verificar a autenticação dentro de cada Server Action, e não confiar só no proxy.

### Camada 2: perto dos dados

É o `chamarApiLogado` acima. O guia de autenticação do Next avisa que **layouts não servem para proteger páginas**: eles não renderizam de novo quando o usuário navega entre páginas do mesmo layout. Por isso o `(painel)/layout.tsx` só busca o nome do usuário para mostrar; quem protege é cada busca de dados.

Mesmo que alguém dê um jeito de passar pelo proxy, nenhuma página do painel consegue dados sem um token que a API aceite.

## Cadastro

`cadastrar` (`app/(site)/cadastro/actions.ts`) chama `POST /auth/register` e, em seguida, `POST /auth/login`, para a pessoa já entrar logada. Se a API responder 409, a mensagem "E-mail já cadastrado" aparece embaixo do campo de e-mail.

## Sair

`sair()` apaga o cookie e redireciona para `/login`. A API não guarda sessões (o JWT é *stateless*), então não há nada a avisar a ela: sem o cookie, o navegador não tem mais o token.

## Cuidados de segurança

| Risco | Como tratamos |
|---|---|
| Roubo do token por script na página | Cookie `httpOnly` |
| Token trafegando sem criptografia | `secure` em produção (só HTTPS) |
| Outro site disparando ações em nome do usuário (CSRF) | `sameSite: "lax"`; além disso, o Next só aceita Server Actions vindas da mesma origem |
| **Open redirect**: `/login?de=https://golpe.com` mandaria a vítima para outro site depois do login | `destinoSeguro` interpreta o destino com o parser de URL e só aceita caminhos do próprio site. Isso pega até truques como `/%09/golpe.com` (o navegador descarta o tab e vira `//golpe.com`) |
| Senha devolvida ao formulário após erro | A action devolve só o e-mail; o campo de senha volta vazio |
| Endereço da API exposto | `API_URL` sem `NEXT_PUBLIC_` e `lib/api.ts` com `server-only` |

### `redirect()` dentro de `try/catch`

`redirect()` e `notFound()` funcionam **lançando uma exceção** especial do Next. Se estiverem dentro de um `try`, o `catch` os captura. Por isso:

- Nas actions de login e cadastro, o `redirect` fica **depois** do `try/catch`.
- Quando a sessão expira no meio de uma action, o `redirect` vem de dentro do `chamarApiLogado`, ou seja, de dentro do `try`. O `estadoDeErro` (`lib/acoes.ts`) começa com `unstable_rethrow(erro)`, que relança essas exceções internas do Next. Sem isso, o usuário veria "servidor fora do ar" em vez de ir para o login.

## Perguntas prováveis na arguição

<details>
<summary>Mostre a rota protegida e o que acontece sem login.</summary>

Abrir `/processos` numa janela anônima. O `proxy.ts` vê que não existe o cookie `sessao` e responde com redirecionamento para `/login?de=%2Fprocessos`. Depois do login, a action `entrar` lê o `de` e volta para `/processos`.
</details>

<details>
<summary>Onde fica o JWT no navegador? O JavaScript consegue lê-lo?</summary>

Num cookie chamado `sessao`, com `httpOnly`. O JavaScript não consegue: `document.cookie` não o mostra (dá para conferir no console). Ele aparece em DevTools → Application → Cookies, marcado como HttpOnly.
</details>

<details>
<summary>Se o proxy já protege, por que conferir de novo em chamarApiLogado?</summary>

Porque o proxy só sabe se o cookie **existe**, não se o token é válido (isso só a API sabe). Além disso, a documentação do Next recomenda não depender só do proxy: um `matcher` mal configurado deixaria uma rota descoberta. Com a checagem em toda busca de dados, nenhuma página do painel funciona sem um token que a API aceite.
</details>

<details>
<summary>Por que a proteção não está no layout do painel?</summary>

Layouts não renderizam de novo ao navegar entre as páginas que eles envolvem. Uma checagem no layout rodaria uma vez e não na troca de página. O guia do Next recomenda checar perto dos dados, que é o que `chamarApiLogado` faz.
</details>

<details>
<summary>O que acontece quando o token vence?</summary>

O cookie vence junto (usamos o `exp` do JWT como `expires`), então o proxy manda para o login. Se o token for recusado por outro motivo (por exemplo, o `JWT_SECRET` foi trocado no Render), a API responde 401, e `chamarApiLogado` redireciona para `/login?sessao=expirada`, que mostra "Sua sessão expirou".
</details>

<details>
<summary>O que é um open redirect e como vocês evitaram?</summary>

É quando o site aceita um endereço externo como destino de um redirecionamento. Alguém poderia mandar o link `nosso-site/login?de=https://site-falso.com`; a vítima faz login no site verdadeiro e cai no falso, que pode pedir a senha de novo. `destinoSeguro` (`lib/sessao.ts`) só aceita caminhos que, interpretados pelo parser de URL, continuam na nossa origem; qualquer outro vira `/processos`.
</details>
