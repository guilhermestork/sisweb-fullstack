# Gestão Jurídica — Desenvolvimento de Sistemas Web

Sistema de gestão para escritório de advocacia, desenvolvido como projeto full-stack da disciplina de Desenvolvimento de Sistemas Web. Advogados e funcionários cadastram **clientes** e os **processos judiciais** de cada um; cada processo tem um advogado responsável. Só usuários logados acessam os dados.

**Integrantes:** Guilherme Pereira Teixeira · Arthur Nunes Barbosa

O domínio (usuários, clientes e processos) vem do nosso trabalho anterior de Banco de Dados ([streamlit-postgres-crud](https://github.com/guilhermestork/streamlit-postgres-crud)). Aqui ele foi reconstruído em duas partes:

| Etapa | Parte | O que é |
|---|---|---|
| 1 | API (`backend/`) | API REST em Node.js e Express, em camadas, com PostgreSQL, validação e autenticação JWT |
| 2 | Front-end (`frontend/`) | Site em Next.js (App Router) que consome a API: login, processos e clientes |

## Links do deploy

| Parte | URL | Hospedagem |
|---|---|---|
| Front-end | https://sisweb-fullstack.vercel.app | Vercel |
| API | https://juridico-api-7cac.onrender.com/api/health | Render (plano gratuito) |
| Banco | PostgreSQL gerenciado | Neon |

Para testar sem criar conta: `demo@escritorio.com` / `demo1234` (dados fictícios).

> O plano gratuito do Render desliga a API depois de uns 15 minutos sem uso. O primeiro acesso depois disso pode levar cerca de 1 minuto: se a página demorar, é a API acordando.

## Arquitetura

```
Navegador                    Vercel                        Render                 Neon
┌─────────┐                  ┌─────────────────────┐       ┌────────────────┐     ┌────────────┐
│ usuário │ ───────────────▶ │ Next.js (frontend/) │ ────▶ │ API (backend/) │ ──▶ │ PostgreSQL │
│         │ ◀─────────────── │ Server Components e │ ◀──── │ Express 5      │ ◀── │            │
└─────────┘                  │ Server Actions      │       │ Prisma         │     └────────────┘
                             └─────────────────────┘       └────────────────┘
```

- O **navegador nunca fala com a API**. Quem chama a API é o servidor do Next, nas páginas (Server Components) e nos formulários (Server Actions).
- No login, a API devolve um JWT, que o Next guarda num **cookie httpOnly**: o JavaScript da página não consegue lê-lo. A cada requisição, o Next lê o cookie e repassa o token no cabeçalho `Authorization: Bearer`.
- A **API é a única que conhece o banco**. Ela valida os dados (Zod), confere o token e aplica as regras de negócio.

### Entidades

| Entidade | O que representa | Relações |
|---|---|---|
| **Usuário** | Advogado ou funcionário que usa o sistema | Responsável por vários processos |
| **Cliente** | Pessoa atendida pelo escritório | Tem vários processos |
| **Processo** (principal, CRUD completo) | Processo judicial: número, vara, comarca, situação | Pertence a um cliente e tem um usuário responsável |

## Stack

| Parte | Tecnologias |
|---|---|
| API (`backend/`) | Node.js, Express 5, Prisma 5, PostgreSQL, Zod, bcryptjs, jsonwebtoken |
| Front-end (`frontend/`) | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Cliente de demonstração (`demo/`) | Python, Streamlit, requests (usado na apresentação da Etapa 1) |
| Infraestrutura | Docker Compose (Postgres local), Render, Neon, Vercel |

## Estrutura do repositório

```
backend/
├── prisma/              schema.prisma, migrations e seed.js (dados de demonstração)
└── src/
    ├── routes/          URLs e middlewares de cada rota
    ├── controllers/     traduzem HTTP ⇄ chamadas aos services
    ├── services/        regras de negócio e acesso ao banco (Prisma)
    ├── validators/      schemas Zod de validação de entrada
    ├── middlewares/     auth (JWT), validate, notFound, errorHandler
    ├── config/          conexão do Prisma
    └── utils/           AppError
frontend/
├── app/
│   ├── (site)/          páginas públicas: início, login, cadastro (+ Server Actions)
│   ├── (painel)/        área logada: processos e clientes (+ Server Actions)
│   ├── layout.tsx       metadados de SEO, fonte e estrutura comum
│   └── robots.ts, sitemap.ts, opengraph-image.png, not-found.tsx, error.tsx
├── components/          componentes reutilizados (campos, botões, selo de situação...)
├── lib/
│   ├── api.ts           única porta para a API (server-only)
│   ├── dados.ts         funções de leitura usadas pelas páginas
│   ├── sessao.ts        cookie httpOnly com o JWT
│   └── tipos.ts         formato dos dados da API
├── e2e/                 testes de ponta a ponta (Playwright)
└── proxy.ts             manda para o login quem tenta abrir o painel sem sessão
demo/                    cliente Streamlit, coleção de requisições e roteiro em curl
docs/                    documentação de estudo
```

## Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/), para o PostgreSQL local
- Node.js 20 ou superior
- Python 3.10 ou superior (só para o cliente de demonstração)

## Instalação e execução local

### 1. Banco de dados

Na raiz do repositório:

```bash
docker compose up -d
```

### 2. API (porta 3000)

```bash
cd backend
cp .env.example .env        # depois, troque o JWT_SECRET por um valor aleatório
npm install                 # instala as dependências e gera o Prisma Client
npm run prisma:deploy       # cria as tabelas no banco
npm run db:seed             # opcional: usuário, clientes e processos de demonstração
npm run dev                 # API em http://localhost:3000/api
```

Para testar: `curl http://localhost:3000/api/health` deve responder `{"status":"ok"}`.

### 3. Front-end (porta 3001)

Em outro terminal:

```bash
cd frontend
cp .env.example .env.local  # já aponta para a API local
npm install
npm run dev                 # site em http://localhost:3001
```

O front roda na porta 3001 porque a API já ocupa a 3000.

### 4. Cliente de demonstração da Etapa 1 (opcional)

```bash
python3 -m venv demo/.venv
source demo/.venv/bin/activate          # Windows: demo\.venv\Scripts\activate
pip install -r demo/requirements.txt
streamlit run demo/app.py               # abre em http://localhost:8501
```

Também é possível importar `demo/colecao-api.postman_collection.json` no Insomnia, Thunder Client ou Postman, ou rodar `./demo/roteiro-curl.sh`.

## Variáveis de ambiente

### API: `backend/.env` (modelo em [`backend/.env.example`](backend/.env.example))

| Variável | Para que serve | Exemplo |
|---|---|---|
| `PORT` | Porta em que a API escuta (no Render, definida automaticamente) | `3000` |
| `DATABASE_URL` | String de conexão do PostgreSQL usada pelo Prisma | `postgresql://postgres:postgres@localhost:5432/juridico` |
| `JWT_SECRET` | Segredo que assina os tokens JWT. Use um valor longo e aleatório | `openssl rand -hex 32` |
| `JWT_EXPIRES_IN` | Validade do token | `1d` |
| `FRONTEND_URL` | Origens que o CORS aceita, separadas por vírgula. Vazia, aceita qualquer origem (desenvolvimento) | `https://seu-front.vercel.app` |

### Front-end: `frontend/.env.local` (modelo em [`frontend/.env.example`](frontend/.env.example))

| Variável | Para que serve | Exemplo |
|---|---|---|
| `API_URL` | Endereço da API. Só existe no servidor do Next (sem `NEXT_PUBLIC_`), então o navegador nunca o recebe | `http://localhost:3000/api` |
| `SITE_URL` | URL pública do site, para metadados, sitemap e robots. Na Vercel pode ficar vazia: usa a URL de produção do projeto | `http://localhost:3001` |

Nenhum `.env` é versionado (`.gitignore`); só os `.env.example`.

## Front-end: páginas e funcionalidades

| Rota | Acesso | O que tem | Como foi feito |
|---|---|---|---|
| `/` | público | Apresentação do sistema | Página estática, `next/image` com placeholder borrado, metadados de SEO e Open Graph |
| `/login`, `/cadastro` | público | Entrar e criar conta | Server Actions com `useActionState`; os erros de validação da API aparecem embaixo de cada campo |
| `/processos` | 🔒 | Lista com filtro por situação e busca | Server Component busca `GET /processos`; Client Component filtra no navegador |
| `/processos/novo`, `/processos/[id]/editar` | 🔒 | Criar e editar processo | Server Actions (`POST` e `PATCH`) |
| `/processos/[id]` | 🔒 | Detalhe, editar e excluir | `generateMetadata` (número do processo na aba); exclusão com confirmação (`DELETE`) |
| `/clientes`, `/clientes/[id]`, `/clientes/novo` | 🔒 | Lista com busca, detalhe com os processos do cliente, cadastro | Server Components e Server Action (`POST`) |

**Rota protegida:** quem abre uma página 🔒 sem estar logado é mandado para `/login` e, depois de entrar, volta para a página que queria. A proteção tem duas camadas:

1. `proxy.ts` (o antigo `middleware.ts` do Next): redireciona na hora quem não tem o cookie de sessão.
2. `lib/api.ts`: toda leitura e toda Server Action do painel confere a sessão. Se a API recusar o token (vencido, por exemplo), o usuário volta ao login com o aviso "Sua sessão expirou".

## Scripts

### API (dentro de `backend/`)

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia a API e reinicia sozinha a cada alteração (`node --watch`) |
| `npm start` | Inicia a API (produção) |
| `npm run prisma:deploy` | Aplica as migrations pendentes no banco |
| `npm run prisma:migrate` | Cria e aplica uma migration nova após mudar o `schema.prisma` |
| `npm run db:reset` | **Apaga todos os dados** e recria as tabelas |
| `npm run db:seed` | Cadastra dados de demonstração (usuário, clientes e processos). Pode rodar mais de uma vez |

### Front-end (dentro de `frontend/`)

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento em http://localhost:3001 |
| `npm run build` | Build de produção (também confere os tipos do TypeScript) |
| `npm start` | Serve o build de produção na porta 3001 |
| `npm run lint` | ESLint com as regras do Next |
| `npm run test:e2e` | Testes de ponta a ponta com Playwright (ver abaixo) |

## Testes automatizados

`frontend/e2e/` tem 15 testes de ponta a ponta com [Playwright](https://playwright.dev): eles abrem o Google Chrome e usam o sistema como um usuário, contra o front e a API de verdade, sem nada simulado.

| Arquivo | O que testa |
|---|---|
| `autenticacao.spec.ts` | Rota protegida redireciona e volta à página pedida, senha errada, cookie httpOnly invisível ao JavaScript, sair, token recusado (sessão expirada), bloqueio de open redirect, erros de validação e e-mail repetido no cadastro |
| `processos.spec.ts` | Lista vinda da API, filtro e busca, CRUD completo (criar com erro e acerto, ver, editar, excluir com confirmação), erros do Zod em cada campo, página de não encontrado |
| `clientes.spec.ts` | Lista e busca por CPF, cadastro com CPF repetido e com sucesso, novo processo a partir do cliente |

Para rodar, com o Postgres, a API (com `npm run db:seed`) e o front no ar:

```bash
cd frontend
npm run test:e2e
```

Os testes usam o Chrome instalado na máquina. Eles criam dados (os processos são excluídos no fim, os clientes ficam), então rode contra o ambiente local, não contra produção.

## Deploy

| Parte | Serviço | Configuração |
|---|---|---|
| Banco | Neon | Projeto PostgreSQL; a string de conexão **direta** (sem pooling) vai para o `DATABASE_URL` da API |
| API | Render (Web Service) | Root directory `backend`, build `npm install && npm run prisma:deploy`, start `npm start`, health check `/api/health`. Variáveis: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL` |
| Front-end | Vercel | Root directory `frontend`, framework Next.js. Variável: `API_URL` |

Cada push na `main` publica de novo a API e o front. Os dados de demonstração foram cadastrados uma vez em produção com `DATABASE_URL='...' npm run db:seed`.

## Endpoints da API

Base: `http://localhost:3000/api` (local) ou `https://juridico-api-7cac.onrender.com/api` (produção). As rotas marcadas com 🔒 exigem o cabeçalho `Authorization: Bearer <token>`, com o token obtido no login.

### Autenticação

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| `GET` | `/health` | — | `200 { status: "ok" }` |
| `POST` | `/auth/register` | `{ nome, email, senha }` | `201` usuário criado (sem a senha) |
| `POST` | `/auth/login` | `{ email, senha }` | `200 { token, usuario }` |
| `GET` | `/auth/me` 🔒 | — | `200` usuário logado |

### Clientes

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| `GET` | `/clientes` 🔒 | — | `200` lista, com a quantidade de processos de cada um |
| `GET` | `/clientes/:id` 🔒 | — | `200` cliente com seus processos |
| `POST` | `/clientes` 🔒 | `{ nome, cpf, email?, telefone? }` | `201` cliente criado |

### Processos (CRUD completo)

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| `GET` | `/processos` 🔒 | — | `200` lista, com cliente e responsável |
| `GET` | `/processos/:id` 🔒 | — | `200` processo |
| `POST` | `/processos` 🔒 | `{ numero, vara, comarca, clienteId, status? }` | `201` processo criado. O responsável é o usuário logado |
| `PATCH` | `/processos/:id` 🔒 | qualquer subconjunto dos campos acima | `200` processo atualizado |
| `DELETE` | `/processos/:id` 🔒 | — | `204` sem corpo |

`status` aceita `ativo` (padrão), `arquivado` ou `encerrado`.

### Formato dos erros

Todas as respostas de erro seguem o mesmo formato, e o front-end usa os `detalhes` para mostrar cada mensagem embaixo do campo certo:

```json
{ "erro": "Dados inválidos", "detalhes": [{ "campo": "cpf", "mensagem": "O CPF deve ter 11 dígitos" }] }
```

| Status | Quando |
|---|---|
| `400` | Dados inválidos (validação), JSON malformado, id inválido, cliente inexistente |
| `401` | Token ausente, inválido ou expirado; e-mail ou senha incorretos |
| `404` | Recurso ou rota não encontrados |
| `409` | E-mail, CPF ou número de processo já cadastrados |
| `500` | Erro inesperado no servidor |

## Documentação

A pasta [`docs/`](docs/README.md) explica a arquitetura, o fluxo de uma requisição, a autenticação e as decisões de design do projeto.
