import { expect, test } from "@playwright/test";
import { ENVIAR, cpfNovo, entrarNoPainel, formatarCpf, numeroDeProcessoNovo } from "./apoio";

test.beforeEach(async ({ page }) => {
  await entrarNoPainel(page);
});

test.describe("Clientes", () => {
  test("lista vem da API, e a busca aceita CPF com ou sem pontuação", async ({ page }) => {
    await page.getByRole("link", { name: "Clientes", exact: true }).click();
    const linhas = page.locator("tbody tr");
    await expect(linhas.first()).toBeVisible();
    await expect(page.getByText("529.982.247-25")).toBeVisible(); // seed, exibido formatado

    for (const busca of ["52998224725", "529.982.247-25"]) {
      await page.fill("input[type=search]", busca);
      await expect(linhas).toHaveCount(1);
      await expect(linhas.first()).toContainText("Ana Beatriz Souza");
    }
  });

  test("cadastrar cliente e abrir um processo para ele", async ({ page }) => {
    const cpf = cpfNovo();
    const nome = `Cliente Teste ${cpf.slice(-4)}`;
    const numero = numeroDeProcessoNovo();

    await page.goto("/clientes/novo");

    // CPF repetido: a mensagem da API (409) vai para o campo
    await page.fill("#nome", nome);
    await page.fill("#cpf", "529.982.247-25");
    await page.click(ENVIAR);
    await expect(page.locator("#cpf-erro")).toHaveText("Já existe um cliente com esse CPF");

    // sucesso, sem e-mail e telefone (opcionais)
    await page.fill("#cpf", formatarCpf(cpf));
    await page.click(ENVIAR);
    await expect(page).toHaveURL(/\/clientes\/\d+$/);
    await expect(page.getByRole("heading", { name: nome })).toBeVisible();
    await expect(page.getByText(formatarCpf(cpf))).toBeVisible();
    await expect(page.getByText("Nenhum processo para este cliente")).toBeVisible();

    // atalho: o formulário de processo já vem com o cliente escolhido
    await page.getByRole("link", { name: "Novo processo para este cliente" }).click();
    await expect(page.locator("#clienteId option:checked")).toHaveText(nome);
    await page.fill("#numero", numero);
    await page.fill("#vara", "1ª Vara Cível");
    await page.fill("#comarca", "Florianópolis");
    await page.click(ENVIAR);
    await expect(page.getByRole("heading", { name: numero })).toBeVisible();

    // do processo de volta ao cliente, que agora lista o processo
    await page.getByRole("link", { name: nome }).click();
    await expect(page.getByRole("link", { name: numero })).toBeVisible();

    // limpeza: exclui o processo criado
    await page.getByRole("link", { name: numero }).click();
    page.once("dialog", (dialogo) => dialogo.accept());
    await page.getByRole("button", { name: "Excluir" }).click();
    await expect(page).toHaveURL(/\/processos\?excluido=1$/);
  });

  test("id inexistente mostra a página de não encontrado", async ({ page }) => {
    await page.goto("/clientes/999999");
    await expect(page.getByText("Cliente não encontrado")).toBeVisible();
  });
});
