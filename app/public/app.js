// Script da tela do Task Manager (roda no navegador).
// Busca as tarefas na API, monta a lista e trata os botoes.

// Formulario de nova tarefa
const taskForm = document.querySelector("#task-form");
// Lista <ul> onde as tarefas sao exibidas
const taskList = document.querySelector("#task-list");
// Mensagem mostrada quando nao ha nenhuma tarefa
const emptyMessage = document.querySelector("#empty-message");
// Botao "Atualizar", que recarrega a lista
const reloadButton = document.querySelector("#reload-button");
// Etiqueta no topo que mostra o status (Online, Erro, Carregando...)
const statusBadge = document.querySelector("#status");

// Atualiza o texto da etiqueta de status
// e pinta de vermelho quando for erro.
function setStatus(message, isError = false) {
  // Troca o texto exibido
  statusBadge.textContent = message;
  // Liga ou desliga a classe "error" conforme o parametro
  statusBadge.classList.toggle("error", isError);
}

// Faz uma requisicao para a API e devolve a resposta em JSON.
// Se a API responder com erro, lanca uma excecao com a mensagem dela.
async function requestJson(url, options = {}) {
  // Faz a chamada HTTP
  const response = await fetch(url, {
    // Sempre envia JSON, mantendo cabecalhos extras se houver
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    // Repassa metodo, corpo e demais opcoes
    ...options
  });

  // Status fora da faixa 200-299 e tratado como erro
  if (!response.ok) {
    // Tenta ler a mensagem de erro; se nao conseguir, usa um objeto vazio
    const errorBody = await response.json().catch(() => ({}));
    // Lanca o erro com a mensagem da API ou uma mensagem generica
    throw new Error(errorBody.message || "Erro na requisicao");
  }

  // Resposta ok: devolve o corpo convertido de JSON
  return response.json();
}

// Monta o elemento <li> de uma tarefa, com titulo, descricao e botoes
function createTaskItem(task) {
  // Item da lista; recebe a classe "done" se a tarefa estiver concluida
  const item = document.createElement("li");
  item.className = `task-item${task.done ? " done" : ""}`;

  // Bloco que agrupa titulo e descricao
  const content = document.createElement("div");
  content.className = "task-content";

  // Titulo da tarefa (textContent evita injecao de HTML)
  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;

  // Descricao da tarefa ou um texto padrao quando estiver vazia
  const description = document.createElement("p");
  description.className = "task-description";
  description.textContent = task.description || "Sem descricao";

  // Bloco que agrupa os botoes de acao
  const actions = document.createElement("div");
  actions.className = "task-actions";

  // Botao que alterna entre concluir e reabrir a tarefa
  const doneButton = document.createElement("button");
  doneButton.type = "button";
  doneButton.className = "secondary-button";
  // O texto depende do estado atual da tarefa
  doneButton.textContent = task.done ? "Reabrir" : "Concluir";
  // Ao clicar, inverte o status da tarefa
  doneButton.addEventListener("click", () => toggleTask(task));

  // Botao que exclui a tarefa
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "danger-button";
  deleteButton.textContent = "Excluir";
  // Ao clicar, remove a tarefa pelo id
  deleteButton.addEventListener("click", () => deleteTask(task.id));

  // Encaixa titulo e descricao no bloco de conteudo
  content.append(title, description);
  // Encaixa os botoes no bloco de acoes
  actions.append(doneButton, deleteButton);
  // Monta o item final com conteudo e acoes
  item.append(content, actions);

  // Devolve o <li> pronto para ser colocado na lista
  return item;
}

// Busca as tarefas na API e redesenha a lista inteira
async function loadTasks() {
  try {
    // Avisa que a lista esta sendo carregada
    setStatus("Carregando...");
    // Pede todas as tarefas para a API
    const tasks = await requestJson("/tasks");
    // Limpa a lista atual antes de redesenhar
    taskList.innerHTML = "";
    // Cria um <li> para cada tarefa e adiciona na lista
    tasks.forEach((task) => taskList.appendChild(createTaskItem(task)));
    // Esconde a mensagem de "nenhuma tarefa" quando houver itens
    emptyMessage.classList.toggle("hidden", tasks.length > 0);
    // Tudo certo: mostra "Online"
    setStatus("Online");
  } catch (error) {
    // Em caso de falha, mostra o status de erro e avisa o usuario
    setStatus("Erro", true);
    alert(error.message);
  }
}

// Trata o envio do formulario e cria uma nova tarefa
async function createTask(event) {
  // Impede o navegador de recarregar a pagina ao enviar o formulario
  event.preventDefault();

  // Le os campos do formulario
  const formData = new FormData(taskForm);
  // Titulo sem espacos nas pontas
  const title = formData.get("title").trim();
  // Descricao sem espacos nas pontas
  const description = formData.get("description").trim();

  // Nao envia nada se o titulo estiver vazio
  if (!title) {
    return;
  }

  try {
    // Envia a nova tarefa para a API
    await requestJson("/tasks", {
      method: "POST",
      body: JSON.stringify({ title, description })
    });
    // Limpa os campos do formulario
    taskForm.reset();
    // Recarrega a lista para mostrar a tarefa nova
    await loadTasks();
  } catch (error) {
    // Em caso de falha, mostra o status de erro e avisa o usuario
    setStatus("Erro", true);
    alert(error.message);
  }
}

// Inverte o status da tarefa (concluida <-> aberta)
async function toggleTask(task) {
  try {
    // Envia a tarefa com o campo done invertido
    await requestJson(`/tasks/${task.id}`, {
      method: "PUT",
      body: JSON.stringify({
        title: task.title,
        description: task.description,
        done: !task.done
      })
    });
    // Recarrega a lista para refletir o novo status
    await loadTasks();
  } catch (error) {
    // Em caso de falha, mostra o status de erro e avisa o usuario
    setStatus("Erro", true);
    alert(error.message);
  }
}

// Exclui uma tarefa pelo id
async function deleteTask(id) {
  try {
    // Pede para a API remover a tarefa
    await requestJson(`/tasks/${id}`, {
      method: "DELETE"
    });
    // Recarrega a lista sem a tarefa removida
    await loadTasks();
  } catch (error) {
    // Em caso de falha, mostra o status de erro e avisa o usuario
    setStatus("Erro", true);
    alert(error.message);
  }
}

// Liga o envio do formulario a funcao que cria tarefas
taskForm.addEventListener("submit", createTask);
// Liga o botao "Atualizar" a funcao que recarrega a lista
reloadButton.addEventListener("click", loadTasks);
// Carrega as tarefas assim que a pagina abre
loadTasks();
