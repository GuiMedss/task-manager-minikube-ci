// Testes de ponta a ponta (E2E) do Task Manager.
// Simulam o usuario usando a tela no navegador: preenchem o
// formulario, clicam nos botoes e recarregam a pagina para
// garantir que os dados ficaram salvos no banco.

// "test" registra os casos e "expect" faz as verificacoes
const { test, expect } = require("@playwright/test");

// Gera um titulo unico para encontrar a tarefa certa na lista,
// mesmo que o banco ja tenha tarefas de execucoes anteriores.
function tituloUnico(prefixo) {
  return `${prefixo} ${Date.now()}`;
}

// Adiciona uma tarefa usando o formulario da tela
async function adicionarTarefa(page, titulo) {
  // Preenche o campo "Titulo"
  await page.getByLabel("Titulo").fill(titulo);
  // Preenche o campo "Descricao"
  await page.getByLabel("Descricao").fill("criada pelo teste E2E");
  // Clica no botao que envia o formulario
  await page.getByRole("button", { name: "Adicionar tarefa" }).click();
}

// Devolve a linha (<li>) da lista que contem o titulo informado
function linhaDaTarefa(page, titulo) {
  // Filtra os itens da lista pelo texto do titulo
  return page.locator("#task-list li").filter({ hasText: titulo });
}

// Antes de cada teste abre a pagina inicial
test.beforeEach(async ({ page }) => {
  // Acessa a raiz do site (baseURL definido no playwright.config.js)
  await page.goto("/");
  // Espera a tela terminar de carregar a lista e ficar "Online"
  await expect(page.locator("#status")).toHaveText("Online");
});

// ---------------------------------------------------------------
// Teste 1: tarefa criada pela tela continua depois de recarregar
// ---------------------------------------------------------------
test("adiciona uma tarefa e ela continua na lista depois de recarregar", async ({ page }) => {
  // Titulo exclusivo deste teste
  const titulo = tituloUnico("E2E adicionar");

  // Cria a tarefa pelo formulario
  await adicionarTarefa(page, titulo);
  // A tarefa deve aparecer na lista logo apos o envio
  await expect(linhaDaTarefa(page, titulo)).toBeVisible();

  // Recarrega a pagina para buscar tudo de novo na API
  await page.reload();
  // Espera a lista ser carregada novamente
  await expect(page.locator("#status")).toHaveText("Online");
  // A tarefa precisa continuar la, provando que foi salva no banco
  await expect(linhaDaTarefa(page, titulo)).toBeVisible();
});

// ---------------------------------------------------------------
// Teste 2: concluir uma tarefa e conferir o botao "Reabrir"
// ---------------------------------------------------------------
test("conclui uma tarefa e depois de recarregar o botao mostra Reabrir", async ({ page }) => {
  // Titulo exclusivo deste teste
  const titulo = tituloUnico("E2E concluir");

  // Cria a tarefa pelo formulario
  await adicionarTarefa(page, titulo);
  // Pega a linha da tarefa recem-criada
  const linha = linhaDaTarefa(page, titulo);
  // Confere que ela apareceu na lista
  await expect(linha).toBeVisible();

  // Clica em "Concluir" apenas na linha desta tarefa
  await linha.getByRole("button", { name: "Concluir" }).click();
  // Espera a tela atualizar o botao antes de recarregar
  await expect(linha.getByRole("button", { name: "Reabrir" })).toBeVisible();

  // Recarrega a pagina para confirmar que o estado foi salvo
  await page.reload();
  // Espera a lista ser carregada novamente
  await expect(page.locator("#status")).toHaveText("Online");
  // Depois do reload o botao da tarefa deve continuar como "Reabrir"
  await expect(linhaDaTarefa(page, titulo).getByRole("button", { name: "Reabrir" })).toBeVisible();
});
