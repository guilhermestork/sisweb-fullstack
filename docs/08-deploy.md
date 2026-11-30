# 08 — Deploy: Neon, Render e Vercel

O sistema publicado tem três partes, cada uma num serviço gratuito:

| Parte | Serviço | Por quê |
|---|---|---|
| Banco PostgreSQL | **Neon** | Postgres gerenciado com plano gratuito que não expira |
| API (`backend/`) | **Render** (Web Service) | Roda um processo Node.js contínuo (`npm start`), como na nossa máquina |
| Front-end (`frontend/`) | **Vercel** | Empresa que mantém o Next.js; detecta o projeto sozinha e publica a cada push |

Os três ficam na costa leste dos EUA, para as chamadas Vercel → Render → Neon serem rápidas.

## O que muda da máquina local para produção

**O código não muda. Mudam as variáveis de ambiente**, definidas no painel de cada serviço:

| Variável | Local | Produção |
|---|---|---|
| `DATABASE_URL` (API) | Postgres do Docker | String de conexão do Neon (com `sslmode=require`) |
| `JWT_SECRET` (API) | Valor de desenvolvimento | Outro valor, longo e aleatório, só no painel do Render |
| `PORT` (API) | 3000 | Definida pelo próprio Render |
| `FRONTEND_URL` (API) | vazia (CORS aceita qualquer origem) | URL da Vercel: o CORS só aceita o nosso front |
| `API_URL` (front) | `http://localhost:3000/api` | URL do Render + `/api` |

Esse é o motivo de nada disso estar escrito no código: o mesmo código roda nos dois lugares.

## Como cada serviço publica

- **Render:** a cada push na `main`, roda o build `npm install && npm run prisma:deploy` (instala, gera o Prisma Client e aplica as migrations no Neon) e depois `npm start`. O health check `/api/health` diz ao Render se a API subiu.
- **Vercel:** a cada push na `main`, roda `next build` na pasta `frontend/` e publica. As páginas estáticas (início, cadastro) são geradas no build; as do painel, a cada acesso.
- **Dados de demonstração:** rodamos o seed uma vez contra o Neon, da nossa máquina: `DATABASE_URL='...' npm run db:seed`.

## Limitações do plano gratuito

- O Render **desliga a API** depois de uns 15 minutos sem uso. A primeira requisição depois disso leva cerca de 1 minuto. No front, o `loading.tsx` mostra o esqueleto enquanto isso, e o `error.tsx` tem "Tentar novamente".
- O Neon suspende o banco quando ninguém usa, mas volta em menos de 1 segundo.

## CORS em produção

O front chama a API **pelo servidor da Vercel**, não pelo navegador. CORS é uma regra que o **navegador** aplica, então ele nem entra em jogo nesse caminho. Mesmo assim, `FRONTEND_URL` restringe a API: se algum outro site tentar chamá-la pelo navegador de um visitante, o navegador bloqueia.

## Perguntas prováveis na arguição

<details>
<summary>O que vocês precisaram mudar no código para publicar?</summary>

Quase nada, porque tudo o que muda entre ambientes já vinha de variáveis de ambiente desde a Etapa 1. Acrescentamos `FRONTEND_URL` para restringir o CORS, o `engines.node` no `package.json` da API (para o Render escolher a versão do Node) e, no front, a leitura de `API_URL` e da URL pública do site.
</details>

<details>
<summary>Onde está o JWT_SECRET de produção?</summary>

Só no painel do Render, como variável de ambiente. Ele não está no código, no `.env.example` nem no Git. Se fosse trocado, todos os tokens emitidos antes passariam a ser recusados, e os usuários teriam de entrar de novo (o front mostra "Sua sessão expirou").
</details>

<details>
<summary>Por que a primeira página demorou para abrir?</summary>

O plano gratuito do Render desliga a API depois de um tempo sem uso, e ela leva perto de 1 minuto para voltar. É uma limitação do plano, não do código; num plano pago, a API fica sempre ligada.
</details>
