# 07 — Formulários e Server Actions

Criar, editar e excluir dados pela interface é feito com **Server Actions**: funções marcadas com `"use server"` que rodam no servidor do Next e são chamadas direto pelo `<form action={...}>`. Não escrevemos `fetch` no navegador nem Route Handlers para isso.

## O caminho de um "Cadastrar processo"

```
 FormularioProcesso (Client)            criarProcesso (Server Action)                  API
 <form action={acaoDoForm}>
   usuário clica "Cadastrar" ──FormData──▶ lerValores(formData)
   BotaoEnviar: "Salvando..."             montarCorpo: clienteId "3" → 3
                                          chamarApiLogado("/processos", POST) ──────▶ Zod valida
                                                                                      service grava
                                          ◀──────────────────────────── 201 { id: 8, ... }
                                          revalidatePath("/processos")
   ◀───────────────────────────────────── redirect("/processos/8")

 se a API responder erro:                 return { valores, erros, erroGeral }
   useActionState recebe o estado ◀────── (o formulário mostra cada erro no campo)
```

## As peças

### `actions.ts` com `"use server"`

Cada rota tem o seu: `processos/actions.ts` (criar, atualizar, excluir), `clientes/actions.ts` (criar), `login/actions.ts`, `cadastro/actions.ts`, `(painel)/actions.ts` (sair).

```ts
export async function criarProcesso(_estado: Estado, formData: FormData): Promise<Estado> {
  const valores = lerValores(formData, CAMPOS_PROCESSO);
  let criado: Processo;
  try {
    criado = await chamarApiLogado<Processo>("/processos", { metodo: "POST", corpo: montarCorpo(valores) });
  } catch (erro) {
    return tratarErro(erro, valores);      // volta para o formulário com os erros
  }
  revalidatePath("/processos");            // descarta a lista que o Next tinha guardado
  redirect(`/processos/${criado.id}`);     // fora do try: redirect funciona lançando exceção
}
```

- **O responsável não vai no corpo.** A API usa o usuário do token (decisão de segurança da Etapa 1). O front nem tem esse campo.
- **`FormData` só tem texto.** `montarCorpo` converte `clienteId` para número, e campo vazio vira `undefined` (some do JSON), para a API responder "Campo obrigatório".
- **Validação acontece na API (Zod)**, a mesma da Etapa 1, numa fonte só. No navegador, só o básico do HTML (`required`, `type="email"`).

### `useActionState` no Client Component

```tsx
const [estado, acaoDoForm] = useActionState(acao, { valores: valoresIniciais, erros: {}, erroGeral: null });

<form action={acaoDoForm}>
  <Campo id="numero" defaultValue={estado.valores.numero} erro={estado.erros.numero} />
```

`useActionState` guarda o que a action **devolveu** da última vez. Toda action de formulário devolve sempre o mesmo formato (`lib/formulario.ts`):

| Campo | Para quê |
|---|---|
| `valores` | O que foi digitado, para não apagar tudo depois de um erro |
| `erros` | `{ campo: mensagem }`, mostrado embaixo de cada campo |
| `erroGeral` | Erro que não é de um campo: senha errada, API fora do ar, cliente inexistente |

### Como os erros da API viram erros nos campos

A API responde `400 { erro, detalhes: [{ campo, mensagem }] }`. Os nomes dos campos do formulário são os mesmos do corpo enviado, então `errosPorCampo` só transforma a lista em objeto:

```
[{ campo: "numero", mensagem: "Informe o número do processo" }]  →  { numero: "Informe o número do processo" }
```

`estadoDeErro` (`lib/acoes.ts`) decide o que fazer com cada tipo de erro:

| Resposta da API | Onde aparece |
|---|---|
| 400 com `detalhes` (Zod) | Embaixo de cada campo |
| 409 (número de processo ou CPF repetido) | Embaixo do campo `numero` ou `cpf` (tratado na própria action) |
| Outros 4xx (401 senha errada, 400 cliente inexistente) | `erroGeral`, com a mensagem da API |
| 5xx ou API fora do ar | `erroGeral` genérico; o detalhe técnico vai só para o log do servidor |

### `BotaoEnviar` e `useFormStatus`

`useFormStatus()` lê o estado do `<form>` em volta. Enquanto a action roda, o botão fica desabilitado (evita cadastro duplicado por clique duplo) e mostra "Salvando...".

### Editar: `.bind()` para passar o id

A action de atualizar precisa do id, mas o formulário só envia `FormData`. Na página de edição (Server Component):

```tsx
<FormularioProcesso acao={atualizarProcesso.bind(null, processo.id)} ... />
```

`.bind(null, 7)` cria uma nova função com o primeiro argumento já preenchido. A action recebe `(id, estadoAnterior, formData)`. O mesmo vale para excluir: `excluirProcesso.bind(null, processo.id)`.

O **mesmo** `FormularioProcesso` serve para criar e editar: mudam só a action e os valores iniciais.

### Excluir com confirmação

`BotaoExcluir` é um `<form>` de um botão só. O `onSubmit` chama `window.confirm(...)`; se o usuário cancelar, `preventDefault()` impede o envio. Confirmando, a action chama `DELETE /processos/:id` e redireciona para `/processos?excluido=1`, que mostra "Processo excluído.". Se o processo já tiver sido excluído (por outra aba, por exemplo), a API responde 404, e tratamos como sucesso: o resultado é o que o usuário queria.

### `revalidatePath` + `redirect`

Depois de gravar, `revalidatePath("/processos")` avisa o Next de que qualquer versão guardada da lista está velha. Em seguida, `redirect` leva o usuário para a página do processo, já com os dados novos.

## Um bug que encontramos: o `<select>` perdia a escolha

Sintoma: o cliente escolhido voltava para "Selecione o cliente" depois de qualquer erro da API (por exemplo, número repetido).

Causa: depois que uma Server Action termina, o React **reseta o formulário**, e cada campo volta ao seu valor padrão. Num `<input>`, o React atualiza o `defaultValue` com o que a action devolveu. Num `<select>`, não: ele volta para a opção que estava marcada quando o `<select>` foi criado.

Correção (`FormularioProcesso.tsx`): `key={valores.clienteId}`. Quando o valor muda, o React cria um `<select>` novo, já com a opção certa.

## Perguntas prováveis na arguição

<details>
<summary>O que é uma Server Action e onde ela roda?</summary>

É uma função `async` num arquivo com `"use server"`. Ela roda só no servidor do Next. O `<form action={acao}>` a chama com um POST que o próprio Next monta; nós não escrevemos `fetch` nem rota de API no front. Por rodar no servidor, ela consegue ler o cookie com o token e chamar a nossa API.
</details>

<details>
<summary>Onde a validação acontece?</summary>

Na API, com os schemas Zod da Etapa 1. O front repassa os erros: o `estadoDeErro` transforma os `detalhes` da resposta 400 em mensagens embaixo de cada campo. No navegador, há só o básico do HTML (`required`, `type="email"`), que melhora a experiência mas pode ser burlado; quem decide é a API.
</details>

<details>
<summary>Como o formulário sabe qual erro mostrar em qual campo?</summary>

A action devolve `{ valores, erros, erroGeral }`, e o `useActionState` entrega esse objeto ao componente. Cada `<Campo>` recebe `erro={estado.erros.nomeDoCampo}`. Os nomes dos campos do formulário são iguais aos do corpo que a API valida, então o `campo` que vem nos `detalhes` da API bate direto.
</details>

<details>
<summary>Por que o redirect fica fora do try/catch?</summary>

`redirect()` funciona lançando uma exceção especial que o Next intercepta. Dentro do `try`, o `catch` a capturaria como se fosse erro, e o redirecionamento não aconteceria.
</details>

<details>
<summary>Como a action de editar sabe qual processo atualizar?</summary>

Pelo `.bind(null, processo.id)` na página de edição: ele cria uma versão da action com o id já preenchido como primeiro argumento. O id vai para o navegador junto com a referência da action e volta quando o formulário é enviado. Como ele passa pelo navegador, poderia ser trocado por alguém mal-intencionado; quem garante que a operação é permitida é a API, que confere o token em toda chamada.
</details>

<details>
<summary>O que o revalidatePath faz?</summary>

Avisa o Next de que a página `/processos` mudou, descartando qualquer versão que ele tenha guardado (no servidor ou na navegação do navegador). Assim, ao voltar para a lista, o processo novo já aparece.
</details>
