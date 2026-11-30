# 05 — Front-end: App Router, Server e Client Components

O front-end (`frontend/`) é um projeto **Next.js 16** com **App Router**, em **TypeScript** e Tailwind CSS 4. Ele não tem banco nem regra de negócio: tudo o que mostra vem da API da Etapa 1.

## O caminho de uma página: `GET /processos`

```
 navegador          proxy.ts               app/(painel)/processos/page.tsx       lib/dados.ts → lib/api.ts         API
    │  GET /processos  │                              │                                   │                            │
    │ ───────────────▶ │ tem cookie "sessao"? sim ──▶ │ await listarProcessos()  ───────▶ │ lê o cookie (JWT)          │
    │                  │ (não: 307 → /login)          │                                   │ fetch GET /api/processos   │
    │                  │                              │                                   │ Authorization: Bearer ...  │──▶
    │                  │                              │                                   │ ◀── 200 [ ...processos ]   │◀──
    │                  │                              │ <ListaProcessos processos={...}/> │                            │
    │ ◀─────────────── HTML pronto + dados para o Client Component (filtro) ─────────────────────────────────────────── │
```

1. O `proxy.ts` (o antigo `middleware.ts`) roda antes da página e confere se existe o cookie de sessão.
2. `page.tsx` é um **Server Component** `async`: ele faz `await listarProcessos()` direto no corpo, sem `useEffect` nem `fetch` no navegador.
3. `lib/api.ts` pega o JWT do cookie e chama a API com `Authorization: Bearer`.
4. O HTML sai do servidor com a tabela pronta. Só o filtro e a busca (`ListaProcessos.tsx`) viram JavaScript no navegador.

## Estrutura de pastas

```
frontend/
├── app/
│   ├── layout.tsx            layout raiz: <html lang="pt-BR">, fonte, metadados padrão
│   ├── error.tsx             erro inesperado em qualquer lugar (com botão "Tentar novamente")
│   ├── not-found.tsx         URL que não existe
│   ├── robots.ts, sitemap.ts, opengraph-image.png, icon.svg   SEO e ícone (convenções de arquivo)
│   ├── (site)/               grupo das páginas PÚBLICAS (o nome entre parênteses não vai para a URL)
│   │   ├── layout.tsx        cabeçalho com "Entrar" e "Criar conta", rodapé
│   │   ├── page.tsx          /            página inicial (estática)
│   │   ├── login/            /login       page.tsx + FormularioLogin.tsx + actions.ts
│   │   └── cadastro/         /cadastro    page.tsx + FormularioCadastro.tsx + actions.ts
│   └── (painel)/             grupo da área LOGADA
│       ├── layout.tsx        cabeçalho com menu, nome do usuário e "Sair"
│       ├── error.tsx         erro dentro do painel (o menu continua na tela)
│       ├── actions.ts        sair()
│       ├── processos/        lista, novo, [id], [id]/editar + actions.ts
│       └── clientes/         lista, novo, [id] + actions.ts
├── components/               peças usadas em várias páginas (Campo, BotaoEnviar, SeloStatus...)
├── lib/                      código que não é tela (acesso à API, sessão, tipos, formatação)
└── proxy.ts                  filtro de rotas protegidas
```

Convenções do App Router usadas:

| Arquivo | Papel |
|---|---|
| `page.tsx` | A página da rota. Uma pasta só vira URL se tiver `page.tsx` |
| `layout.tsx` | Moldura que envolve as páginas da pasta e das subpastas. Não renderiza de novo ao navegar entre elas |
| `loading.tsx` | Mostrado **na hora** enquanto a página espera a API (esqueleto cinza). Por baixo, é um `<Suspense>` |
| `error.tsx` | Mostrado se a página lançar um erro. Recebe `retry()`, que busca os dados de novo |
| `not-found.tsx` | Mostrado quando a página chama `notFound()` (ex.: `/processos/999`) |
| `[id]` | Segmento dinâmico: `/processos/7` chega como `params.id = "7"` |
| `(site)`, `(painel)` | Route groups: organizam pastas e permitem layouts diferentes sem mudar a URL |
| `actions.ts` com `"use server"` | Server Actions da rota (criar, editar, excluir) |

## Server Components × Client Components

No App Router, **todo componente é Server Component**, a não ser que o arquivo comece com `"use client"`.

| | Server Component | Client Component (`"use client"`) |
|---|---|---|
| Onde roda | Só no servidor | No servidor (HTML inicial) **e** no navegador |
| Pode | `async/await`, ler cookies, chamar a API com o token, usar variáveis de ambiente secretas | `useState`, `useEffect`, `onClick`, `onChange`, hooks do navegador |
| Não pode | Estado, eventos, hooks | Ler o cookie httpOnly, importar `lib/api.ts` (o build falha) |
| JavaScript enviado ao navegador | Nenhum | O código do componente |

Os nossos Client Components, e por que cada um precisa ser:

| Arquivo | Motivo |
|---|---|
| `processos/ListaProcessos.tsx` | `useState` para o filtro por situação e a busca; `onClick`/`onChange` |
| `clientes/ListaClientes.tsx` | `useState` para a busca |
| `Formulario*.tsx` | `useActionState`: guarda o que a Server Action devolveu (erros, valores digitados) |
| `components/BotaoEnviar.tsx` | `useFormStatus`: desabilita o botão e mostra "Salvando..." durante o envio |
| `processos/[id]/BotaoExcluir.tsx` | `onSubmit` com `window.confirm` antes de excluir |
| `(painel)/NavPainel.tsx` | `usePathname` para destacar o item do menu da página atual |
| `error.tsx` | Exigência do Next: error boundaries são Client Components |

**Regra que seguimos:** o Server Component busca os dados e passa por *props* só o que o Client Component precisa. Exemplo: o formulário de processo recebe só `{ id, nome }` de cada cliente; CPF, e-mail e telefone não vão para o navegador.

## `lib/api.ts`: a única porta para a API

```ts
import "server-only";
```

Essa linha faz o **build falhar** se algum Client Component importar `lib/api.ts`, mesmo indiretamente. É a garantia de que o endereço da API e o token nunca vão parar no JavaScript do navegador.

- `chamarApi(caminho, { metodo, corpo, token })` faz o `fetch` com `cache: "no-store"` (dados de cada usuário logado não podem ficar em cache) e transforma resposta de erro em `ErroApi { status, message, detalhes }`.
- `chamarApiLogado(...)` faz o mesmo, mas antes lê o token do cookie. Ver o [doc 06](06-autenticacao-no-front.md).
- `lib/dados.ts` tem as funções que as páginas usam (`listarProcessos`, `buscarProcesso`...). Busca por id que dá 404 (ou 400, como `/processos/abc`) chama `notFound()`.

A variável `API_URL` **não** tem o prefixo `NEXT_PUBLIC_`. No Next, só variáveis com esse prefixo entram no JavaScript do navegador.

### `cache()` do React

`buscarProcesso` é usada duas vezes em `/processos/[id]`: em `generateMetadata` (título da aba) e na página. Ela está envolvida em `cache()` do React, então na mesma renderização a API é chamada **uma vez só**.

### Por que `cacheComponents: false`

O Next 16 cria projetos com o modelo novo de cache (Cache Components). Desligamos, como nas atividades da disciplina, para usar o modelo visto em aula: páginas que leem cookies são dinâmicas (renderizadas a cada requisição), e o `fetch` não guarda cache por padrão. No build aparece:

```
○ /                (Static)   página inicial, gerada uma vez no build
ƒ /processos       (Dynamic)  renderizada a cada acesso, com os dados do usuário logado
```

## Otimizações e SEO

| O quê | Onde |
|---|---|
| `next/link` | Todos os links internos. Navegação sem recarregar a página, e o Next pré-carrega a rota quando o link aparece na tela |
| `next/image` (logo) | `components/Logo.tsx`, com `preload` (no Next 16, substitui o antigo `priority`). SVG é servido como está |
| `next/image` (prévia) | Página inicial: print da tela de processos, **import estático** (largura e altura lidas no build, o layout não "pula"), `placeholder="blur"` e `sizes`. O PNG de 270 KB é entregue como WebP de ~38 KB, no tamanho da tela |
| `next/font` | Fonte Inter baixada no build e servida pelo próprio site |
| `metadata` | Layout raiz: `title.template` ("%s · Gestão Jurídica"), descrição, Open Graph em pt_BR. Cada página define o próprio `title` |
| `generateMetadata` | `/processos/[id]` e `/clientes/[id]`: título com o número do processo ou o nome do cliente |
| `robots.ts`, `sitemap.ts` | Só as páginas públicas são indexáveis; o painel tem `noindex` |
| `opengraph-image.png` | Imagem que aparece quando o link é compartilhado |

## Perguntas prováveis na arguição

<details>
<summary>Onde está a página que usa Server Component para buscar dados da API?</summary>

`app/(painel)/processos/page.tsx`. É uma função `async` que faz `await listarProcessos()`. Isso roda no servidor do Next, que chama `GET /api/processos` com o token do cookie e devolve o HTML já com a tabela. O mesmo vale para `/processos/[id]`, `/clientes` e `/clientes/[id]`.
</details>

<details>
<summary>E o Client Component com interatividade?</summary>

`ListaProcessos.tsx`: tem `"use client"`, guarda o filtro e o texto da busca em `useState` e filtra a lista no navegador a cada clique ou tecla, sem chamar a API de novo. Os dados chegam por props do Server Component.
</details>

<details>
<summary>Por que não buscar os dados com useEffect no navegador?</summary>

Três motivos. (1) O token está num cookie httpOnly, que o JavaScript do navegador não consegue ler; quem tem acesso a ele é o servidor. (2) O HTML já chega com os dados, sem a tela "piscar" vazia. (3) O endereço da API e a lógica de acesso não vão para o navegador.
</details>

<details>
<summary>O que acontece se um Client Component importar lib/api.ts?</summary>

O build falha, por causa do `import "server-only"` no topo do arquivo. É uma trava para ninguém expor a API ou o token por engano.
</details>

<details>
<summary>Para que servem os parênteses em (site) e (painel)?</summary>

São route groups. O nome não aparece na URL (`app/(painel)/processos/page.tsx` é `/processos`). Servem para dar layouts diferentes à área pública (cabeçalho com "Entrar") e à área logada (menu, nome do usuário, "Sair").
</details>

<details>
<summary>O que o loading.tsx faz?</summary>

É mostrado imediatamente enquanto o Server Component da página espera a API. Por baixo, o Next envolve a página num `<Suspense>` com o `loading.tsx` como fallback. Em produção é útil: o Render gratuito pode levar alguns segundos para responder.
</details>

<details>
<summary>Como o next/image otimiza a imagem da página inicial?</summary>

O arquivo original é um PNG de 2400 px (~270 KB). O `next/image` gera versões menores em WebP/AVIF conforme o `sizes` e a tela do visitante (para 1200 px, ~38 KB), carrega só quando a imagem vai aparecer (lazy loading), reserva o espaço dela antes de carregar (width e height vêm do import estático) e mostra uma versão borrada enquanto isso (`placeholder="blur"`).
</details>
