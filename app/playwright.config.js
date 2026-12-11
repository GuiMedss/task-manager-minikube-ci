// Configuracao do Playwright para os testes de ponta a ponta (E2E).
// Os testes abrem a tela do Task Manager num navegador de verdade.

// Funcoes de configuracao fornecidas pelo proprio Playwright
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  // Pasta onde ficam os testes E2E
  testDir: "./tests/e2e",
  // Tempo maximo de cada teste (30 segundos)
  timeout: 30000,
  // Roda um teste por vez, ja que todos usam o mesmo banco
  workers: 1,
  // No CI tenta de novo uma vez caso algo falhe por instabilidade
  retries: process.env.CI ? 1 : 0,
  // Mostra o resultado de cada teste no terminal
  reporter: "list",
  use: {
    // Endereco onde o npm start serve a tela e a API juntas
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    // Guarda o rastro de execucao so quando o teste precisar repetir
    trace: "on-first-retry"
  },
  // Usa apenas o Chromium, que e o navegador instalado no CI
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ]
});
