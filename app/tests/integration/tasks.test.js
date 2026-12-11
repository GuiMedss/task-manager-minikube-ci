// Testes de integracao da API de tarefas.
// Aqui a API precisa estar rodando e conectada a um MySQL de teste
// (com a tabela criada pelo db/init.sql). Os testes conversam com
// ela por HTTP, do mesmo jeito que a tela faz.

// Executor de testes nativo do Node
const test = require("node:test");
// Funcoes de verificacao
const assert = require("node:assert/strict");

// Endereco da API. Pode ser trocado pela variavel API_URL;
// por padrao usa a porta local onde o npm start sobe o servidor.
const API_URL = process.env.API_URL || "http://localhost:3000";

// Funcao auxiliar que faz uma requisicao e ja devolve
// o status HTTP e o corpo convertido de JSON.
async function requisicao(caminho, opcoes = {}) {
  // Faz a chamada HTTP usando o fetch nativo do Node
  const resposta = await fetch(`${API_URL}${caminho}`, {
    // Todas as rotas trabalham com JSON
    headers: { "Content-Type": "application/json" },
    ...opcoes
  });
  // Le o corpo da resposta como JSON
  const corpo = await resposta.json();
  // Devolve as duas informacoes que os testes conferem
  return { status: resposta.status, corpo };
}

// Cria uma tarefa nova pela API e devolve o objeto retornado.
// Cada teste usa a sua propria tarefa, para nao depender dos outros.
async function criarTarefa(titulo) {
  // Envia o POST com o titulo informado
  const { status, corpo } = await requisicao("/tasks", {
    method: "POST",
    body: JSON.stringify({ title: titulo, description: "criada pelo teste" })
  });
  // A criacao precisa responder 201 (Created)
  assert.equal(status, 201);
  // Devolve a tarefa, que ja vem com o id gerado pelo banco
  return corpo;
}

// Busca a lista completa de tarefas com GET /tasks
async function listarTarefas() {
  // Faz o GET na rota de listagem
  const { status, corpo } = await requisicao("/tasks");
  // A listagem deve responder 200 (OK)
  assert.equal(status, 200);
  // Devolve o array de tarefas
  return corpo;
}

// Gera um titulo unico para evitar confusao entre execucoes
function tituloUnico(prefixo) {
  return `${prefixo} ${Date.now()}`;
}

// ---------------------------------------------------------------
// Teste 1: criar uma tarefa
// ---------------------------------------------------------------
test("POST /tasks cria a tarefa e ela aparece no GET /tasks", async () => {
  // Titulo exclusivo deste teste
  const titulo = tituloUnico("Integracao criar");
  // Cria a tarefa (a funcao ja confere o status 201)
  const criada = await criarTarefa(titulo);

  // O banco deve ter gerado um id numerico
  assert.equal(typeof criada.id, "number");
  // O titulo salvo deve ser o mesmo que foi enviado
  assert.equal(criada.title, titulo);

  // Busca a lista e procura a tarefa pelo id devolvido
  const tarefas = await listarTarefas();
  const encontrada = tarefas.find((tarefa) => tarefa.id === criada.id);

  // A tarefa precisa estar na lista com o mesmo titulo
  assert.ok(encontrada, "a tarefa criada deveria aparecer na lista");
  assert.equal(encontrada.title, titulo);
});

// ---------------------------------------------------------------
// Teste 2: atualizar uma tarefa
// ---------------------------------------------------------------
test("PUT /tasks/:id atualiza o titulo e marca como concluida", async () => {
  // Cria uma tarefa propria para este teste
  const criada = await criarTarefa(tituloUnico("Integracao atualizar"));
  // Novo titulo que sera enviado no PUT
  const novoTitulo = tituloUnico("Integracao atualizada");

  // Envia a atualizacao com o novo titulo e done: true
  const { status } = await requisicao(`/tasks/${criada.id}`, {
    method: "PUT",
    body: JSON.stringify({ title: novoTitulo, done: true })
  });
  // A atualizacao deve responder 200
  assert.equal(status, 200);

  // Busca de novo para confirmar o que ficou salvo no banco
  const tarefas = await listarTarefas();
  const atualizada = tarefas.find((tarefa) => tarefa.id === criada.id);

  // A tarefa continua existindo
  assert.ok(atualizada, "a tarefa atualizada deveria continuar na lista");
  // O titulo foi trocado
  assert.equal(atualizada.title, novoTitulo);
  // O MySQL guarda BOOLEAN como 0/1, entao convertemos antes de comparar
  assert.equal(Boolean(atualizada.done), true);
});

// ---------------------------------------------------------------
// Teste 3: excluir uma tarefa
// ---------------------------------------------------------------
test("DELETE /tasks/:id remove a tarefa da lista", async () => {
  // Cria uma tarefa propria para este teste
  const criada = await criarTarefa(tituloUnico("Integracao excluir"));

  // Pede a exclusao pelo id devolvido na criacao
  const { status, corpo } = await requisicao(`/tasks/${criada.id}`, {
    method: "DELETE"
  });
  // A exclusao deve responder 200 e informar o id removido
  assert.equal(status, 200);
  assert.equal(corpo.deleted, criada.id);

  // Busca a lista e confere que aquele id sumiu
  const tarefas = await listarTarefas();
  const aindaExiste = tarefas.some((tarefa) => tarefa.id === criada.id);
  assert.equal(aindaExiste, false);
});
