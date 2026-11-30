# Documentação de estudo

Esta pasta explica **como o projeto funciona e por quê**. Ela foi escrita para nós dois estudarmos antes das apresentações: o professor pode perguntar a qualquer um sobre qualquer parte do código.

Leia na ordem. Cada documento é escrito no momento em que a parte correspondente é construída.

| # | Documento | Assunto |
|---|---|---|
| 00 | [Visão geral](00-visao-geral.md) | O que estamos construindo, o que o professor exige e como o projeto se organiza |
| 01 | [Inicialização e banco](01-inicializacao-e-banco.md) | Como a API liga, o caminho de uma requisição, o tratamento de erros, o Express 5 e o Prisma |
| 02 | [Camadas e CRUD](02-camadas-e-crud.md) | Rotas → controllers → services seguindo um `POST /processos`, validação com Zod e endpoints de Clientes e Processos |
| 03 | [Autenticação](03-autenticacao.md) | Cadastro e login, hash de senha com bcrypt, JWT e o middleware de rota protegida |
| 05 | [Front-end: App Router](05-front-end-app-router.md) | Estrutura de pastas, Server × Client Components, `lib/api.ts`, `next/image`, `next/link` e SEO |
| 06 | [Autenticação no front-end](06-autenticacao-no-front.md) | Cookie httpOnly com o JWT, `proxy.ts`, `chamarApiLogado`, sair e cuidados de segurança |
| 07 | [Formulários e Server Actions](07-formularios-e-server-actions.md) | `useActionState`, erros da API nos campos, `.bind()` do id, `revalidatePath` e `redirect` |
| 08 | [Deploy](08-deploy.md) | Neon, Render e Vercel, variáveis de ambiente em produção e limitações do plano gratuito |

## Como usar estes documentos para estudar

1. Leia o documento com o código aberto ao lado. Os nomes de arquivo citados existem no repositório.
2. No fim de cada documento há uma seção **"Perguntas prováveis na arguição"**. Tente responder em voz alta, sem olhar, antes de conferir a resposta.
3. Rode a API e repita a requisição citada no texto. Ver a resposta de verdade fixa melhor do que só ler.
