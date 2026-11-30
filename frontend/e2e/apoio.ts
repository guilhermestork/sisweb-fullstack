import type { Page } from "@playwright/test";

// Usuário criado pelo seed da API (backend/prisma/seed.js).
export const DEMO = { nome: "Usuária Demonstração", email: "demo@escritorio.com", senha: "demo1234" };

// O cabeçalho do painel também tem um botão de envio (Sair); por isso os
// testes sempre procuram o botão dentro do <main>.
export const ENVIAR = "main button[type=submit]";

export async function entrar(page: Page, { email = DEMO.email, senha = DEMO.senha, url = "/login" } = {}) {
  await page.goto(url);
  await page.fill("#email", email);
  await page.fill("#senha", senha);
  await page.click(ENVIAR);
}

export async function entrarNoPainel(page: Page) {
  await entrar(page);
  await page.waitForURL("**/processos");
}

// Valores únicos a cada execução, para não colidir com dados de execuções anteriores.
const sufixo = () => String(Date.now()).slice(-7);

export function numeroDeProcessoNovo() {
  return `${sufixo()}-00.2026.8.24.0023`;
}

// CPF com dígitos verificadores válidos.
export function cpfNovo() {
  const base = String(Date.now()).slice(-9);
  const digito = (numeros: string) => {
    let soma = 0;
    for (let i = 0; i < numeros.length; i++) soma += Number(numeros[i]) * (numeros.length + 1 - i);
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  const d1 = digito(base);
  return `${base}${d1}${digito(`${base}${d1}`)}`;
}

export function formatarCpf(cpf: string) {
  return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}
