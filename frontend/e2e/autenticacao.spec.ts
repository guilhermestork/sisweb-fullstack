import { expect, test } from "@playwright/test";
import { DEMO, ENVIAR, entrar, entrarNoPainel } from "./apoio";

test.describe("Autenticação", () => {
  test("rota protegida manda para o login e volta à página pedida depois", async ({ page }) => {
    await page.goto("/processos");
    await expect(page).toHaveURL(/\/login\?de=%2Fprocessos$/);

    await page.fill("#email", DEMO.email);
    await page.fill("#senha", DEMO.senha);
    await page.click(ENVIAR);
    await expect(page).toHaveURL(/\/processos$/);
    await expect(page.locator("header")).toContainText(DEMO.nome);
  });

  test("senha errada mostra o erro da API e mantém o e-mail", async ({ page }) => {
    await entrar(page, { senha: "senha-errada" });
    await expect(page.locator("form [role=alert]")).toHaveText("E-mail ou senha inválidos");
    await expect(page.locator("#email")).toHaveValue(DEMO.email);
    await expect(page.locator("#senha")).toHaveValue("");
  });

  test("o JWT fica num cookie httpOnly, invisível ao JavaScript", async ({ page, context }) => {
    await entrarNoPainel(page);
    const sessao = (await context.cookies()).find((c) => c.name === "sessao");
    expect(sessao?.httpOnly).toBe(true);
    expect(sessao?.sameSite).toBe("Lax");
    expect(await page.evaluate(() => document.cookie)).toBe("");
  });

  test("sair apaga a sessão", async ({ page, context }) => {
    await entrarNoPainel(page);
    await page.getByRole("button", { name: "Sair" }).click();
    await expect(page).toHaveURL(/\/login$/);
    expect((await context.cookies()).some((c) => c.name === "sessao")).toBe(false);

    await page.goto("/processos");
    await expect(page).toHaveURL(/\/login/);
  });

  test("token recusado pela API leva ao login com aviso de sessão expirada", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "sessao", value: "token.invalido.x", url: baseURL! }]);
    await page.goto("/processos");
    await expect(page).toHaveURL(/\/login\?sessao=expirada$/);
    await expect(page.getByText("Sua sessão expirou")).toBeVisible();
  });

  test("o destino do login não aceita outro site (open redirect)", async ({ page }) => {
    for (const destino of ["https://evil.example", "//evil.example", "/%09/evil.example"]) {
      await page.context().clearCookies();
      await entrar(page, { url: `/login?de=${destino}` });
      await expect(page).toHaveURL(/\/processos$/);
    }
  });

  test("cadastro mostra os erros de validação da API em cada campo", async ({ page }) => {
    await page.goto("/cadastro");
    await page.fill("#nome", "X");
    await page.fill("#email", `teste${Date.now()}@exemplo.com`);
    await page.fill("#senha", "123");
    await page.click(ENVIAR);
    await expect(page.locator("#nome-erro")).toHaveText("O nome deve ter pelo menos 2 caracteres");
    await expect(page.locator("#senha-erro")).toHaveText("A senha deve ter pelo menos 6 caracteres");
  });

  test("cadastro entra logado, e e-mail repetido aparece no campo", async ({ page, context }) => {
    const email = `teste${Date.now()}@exemplo.com`;
    for (const tentativa of [1, 2]) {
      await context.clearCookies();
      await page.goto("/cadastro");
      await page.fill("#nome", "Pessoa Teste");
      await page.fill("#email", email);
      await page.fill("#senha", " segredo1 "); // espaços nas pontas fazem parte da senha
      await page.click(ENVIAR);
      if (tentativa === 1) {
        await expect(page).toHaveURL(/\/processos$/);
      } else {
        await expect(page.locator("#email-erro")).toHaveText("E-mail já cadastrado");
      }
    }

    await context.clearCookies();
    await entrar(page, { email, senha: " segredo1 " });
    await expect(page).toHaveURL(/\/processos$/);
  });
});
