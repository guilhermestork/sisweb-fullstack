import { expect, test } from "@playwright/test";
import { DEMO, ENVIAR, entrarNoPainel, numeroDeProcessoNovo } from "./apoio";

test.beforeEach(async ({ page }) => {
  await entrarNoPainel(page);
});

test.describe("Processos", () => {
  test("lista vem da API, e filtro e busca funcionam no navegador", async ({ page }) => {
    const linhas = page.locator("tbody tr");
    await expect(linhas.first()).toBeVisible();
    expect(await linhas.count()).toBeGreaterThanOrEqual(6); // seed

    await page.getByRole("button", { name: /^Arquivado/ }).click();
    for (const linha of await linhas.all()) await expect(linha).toContainText("Arquivado");

    await page.getByRole("button", { name: /^Todos/ }).click();
    await page.fill("input[type=search]", "joao"); // sem acento
    for (const linha of await linhas.all()) await expect(linha).toContainText("João");

    await page.fill("input[type=search]", "nada-com-isso-123");
    await expect(page.getByText("Nenhum processo encontrado")).toBeVisible();
  });

  test("criar, ver, editar e excluir um processo", async ({ page }) => {
    const numero = numeroDeProcessoNovo();

    // criar: primeiro um erro de validação da API...
    await page.getByRole("link", { name: "Novo processo" }).click();
    await page.fill("#numero", "5012345-67.2026.8.24.0023"); // já existe no seed
    await page.fill("#vara", "1ª Vara Cível");
    await page.fill("#comarca", "Florianópolis");
    await page.selectOption("#clienteId", { label: "Fernanda Rocha" });
    await page.click(ENVIAR);
    await expect(page.locator("#numero-erro")).toHaveText("Já existe um processo com esse número");
    // ...sem perder o que foi digitado, inclusive o <select>
    await expect(page.locator("#vara")).toHaveValue("1ª Vara Cível");
    await expect(page.locator("#clienteId option:checked")).toHaveText("Fernanda Rocha");

    // ...e depois com sucesso
    await page.fill("#numero", numero);
    await page.click(ENVIAR);
    await expect(page).toHaveURL(/\/processos\/\d+$/);
    await expect(page.getByRole("heading", { name: numero })).toBeVisible();
    await expect(page).toHaveTitle(`Processo ${numero} · Gestão Jurídica`);
    await expect(page.getByText(DEMO.nome, { exact: true }).last()).toBeVisible(); // responsável = quem está logado

    // editar
    await page.getByRole("link", { name: "Editar" }).click();
    await expect(page.locator("#numero")).toHaveValue(numero);
    await page.fill("#vara", "3ª Vara Cível");
    await page.selectOption("#status", "encerrado");
    await page.click(ENVIAR);
    await expect(page.getByText("3ª Vara Cível")).toBeVisible();
    await expect(page.getByText("Encerrado", { exact: true })).toBeVisible();
    const detalhe = page.url();

    // excluir: cancelar a confirmação não exclui
    page.once("dialog", (dialogo) => dialogo.dismiss());
    await page.getByRole("button", { name: "Excluir" }).click();
    await expect(page).toHaveURL(detalhe);

    // excluir: confirmando, some da lista
    page.once("dialog", (dialogo) => dialogo.accept());
    await page.getByRole("button", { name: "Excluir" }).click();
    await expect(page).toHaveURL(/\/processos\?excluido=1$/);
    await expect(page.getByText("Processo excluído.")).toBeVisible();
    await expect(page.getByText(numero)).toHaveCount(0);

    // o endereço antigo agora é "não encontrado"
    await page.goto(detalhe);
    await expect(page.getByText("Processo não encontrado")).toBeVisible();
  });

  test("envio vazio mostra os erros do Zod da API em cada campo", async ({ page }) => {
    await page.goto("/processos/novo");
    // tira o "required" do HTML para o envio chegar até a API
    await page.evaluate(() => document.querySelectorAll("[required]").forEach((e) => e.removeAttribute("required")));
    await page.click(ENVIAR);
    await expect(page.locator("#numero-erro")).toHaveText("Informe o número do processo");
    await expect(page.locator("#vara-erro")).toHaveText("Informe a vara");
    await expect(page.locator("#clienteId-erro")).toHaveText("Campo obrigatório");
  });

  test("id inexistente ou inválido mostra a página de não encontrado", async ({ page }) => {
    for (const caminho of ["/processos/999999", "/processos/abc"]) {
      await page.goto(caminho);
      await expect(page.getByText("Processo não encontrado")).toBeVisible();
    }
  });
});
