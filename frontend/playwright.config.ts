import { defineConfig } from "@playwright/test";

// Testes de ponta a ponta: abrem o Google Chrome, clicam e digitam como um
// usuário, contra o front e a API de verdade (nada é simulado).
//
// Pré-requisitos (ver README): Postgres, API (porta 3000, com `npm run db:seed`)
// e front (porta 3001) rodando. Depois: `npm run test:e2e`.
//
// Os testes criam processos e clientes. Processos são excluídos no fim; clientes
// ficam (a API não tem rota de exclusão). Por isso, rode contra o ambiente local.
export default defineConfig({
  testDir: "./e2e",
  // Um teste por vez: vários deles mexem nos mesmos dados.
  workers: 1,
  reporter: "list",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3001",
    // Usa o Chrome instalado na máquina, sem baixar navegador. Sem Chrome:
    // `npx playwright install chromium` e apague esta linha.
    channel: "chrome",
    trace: "retain-on-failure",
  },
});
