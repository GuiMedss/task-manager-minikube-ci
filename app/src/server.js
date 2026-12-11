// Servidor principal do Task Manager.
// Serve a tela (pasta public/) e a API REST de tarefas na mesma porta.

// Carrega as variaveis do arquivo .env para o process.env
require("dotenv").config();

// Framework web usado para criar as rotas
const express = require("express");
// Conexao com o MySQL e funcao que testa se o banco responde
const { pool, checkDatabaseConnection } = require("./db");
// Regras de validacao compartilhadas com os testes unitarios
const { idValido, tituloValido } = require("./validacoes");

// Cria a aplicacao Express
const app = express();
// Porta do servidor: usa APP_PORT do ambiente ou 3000 por padrao
const port = Number(process.env.APP_PORT || 3000);

// Entrega os arquivos estaticos da tela (HTML, CSS e JS do navegador)
app.use(express.static("public"));
// Permite ler o corpo das requisicoes enviado em JSON
app.use(express.json());

// Rota de saude da API: so confirma que o servidor esta de pe
app.get("/health", (req, res) => {
  // Responde um JSON simples dizendo que esta tudo ok
  res.json({
    status: "ok",
    service: "task-manager-api"
  });
});

// Rota de saude do banco: confirma se a API consegue falar com o MySQL
app.get("/db-health", async (req, res) => {
  try {
    // Executa uma consulta simples no banco
    await checkDatabaseConnection();
    // Se chegou aqui, o banco respondeu
    res.json({
      status: "ok",
      database: "connected"
    });
  } catch (error) {
    // Se a consulta falhou, devolve 500 com o motivo do erro
    res.status(500).json({
      status: "error",
      database: "unavailable",
      message: error.message
    });
  }
});

// Lista todas as tarefas, ordenadas pelo id
app.get("/tasks", async (req, res) => {
  try {
    // Busca todas as linhas da tabela tasks
    const [rows] = await pool.query("SELECT * FROM tasks ORDER BY id");
    // Devolve o array de tarefas em JSON
    res.json(rows);
  } catch (error) {
    // Qualquer falha no banco vira erro 500
    res.status(500).json({ status: "error", message: error.message });
  }
});

// Cria uma nova tarefa
app.post("/tasks", async (req, res) => {
  // Pega os campos enviados no corpo da requisicao
  const { title, description, done } = req.body;
  // O titulo e obrigatorio: se for invalido, responde 400 (Bad Request)
  if (!tituloValido(title)) {
    return res.status(400).json({ status: "error", message: "O titulo e obrigatorio e nao pode ser vazio" });
  }
  try {
    // Insere a tarefa usando "?" para evitar SQL injection
    const [result] = await pool.query(
      "INSERT INTO tasks (title, description, done) VALUES (?, ?, ?)",
      // Remove espacos do titulo, usa null se nao houver descricao e garante done booleano
      [title.trim(), description || null, done ? true : false]
    );
    // Busca a tarefa recem-criada pelo id gerado no INSERT
    const [rows] = await pool.query("SELECT * FROM tasks WHERE id = ?", [result.insertId]);
    // Responde 201 (Created) com a tarefa completa
    res.status(201).json(rows[0]);
  } catch (error) {
    // Falha no banco vira erro 500
    res.status(500).json({ status: "error", message: error.message });
  }
});

// Atualiza uma tarefa existente pelo id
app.put("/tasks/:id", async (req, res) => {
  // O id da URL precisa ser numerico
  if (!idValido(req.params.id)) {
    return res.status(400).json({ status: "error", message: "O id da tarefa deve ser um numero valido" });
  }
  // Pega os novos valores enviados no corpo
  const { title, description, done } = req.body;
  // O titulo continua obrigatorio na atualizacao
  if (!tituloValido(title)) {
    return res.status(400).json({ status: "error", message: "O titulo e obrigatorio e nao pode ser vazio" });
  }
  try {
    // Atualiza titulo, descricao e status da tarefa com aquele id
    const [result] = await pool.query(
      "UPDATE tasks SET title = ?, description = ?, done = ? WHERE id = ?",
      // Mesmo tratamento do POST, mais o id no final para o WHERE
      [title.trim(), description || null, done ? true : false, req.params.id]
    );
    // Nenhuma linha alterada significa que o id nao existe
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: "error", message: "Tarefa nao encontrada" });
    }
    // Busca a tarefa atualizada para devolver os dados novos
    const [rows] = await pool.query("SELECT * FROM tasks WHERE id = ?", [req.params.id]);
    // Responde 200 com a tarefa atualizada
    res.json(rows[0]);
  } catch (error) {
    // Falha no banco vira erro 500
    res.status(500).json({ status: "error", message: error.message });
  }
});

// Exclui uma tarefa pelo id
app.delete("/tasks/:id", async (req, res) => {
  // O id da URL precisa ser numerico
  if (!idValido(req.params.id)) {
    return res.status(400).json({ status: "error", message: "O id da tarefa deve ser um numero valido" });
  }
  try {
    // Remove a linha com aquele id
    const [result] = await pool.query("DELETE FROM tasks WHERE id = ?", [req.params.id]);
    // Nenhuma linha removida significa que o id nao existe
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: "error", message: "Tarefa nao encontrada" });
    }
    // Confirma a exclusao informando o id removido
    res.json({ status: "ok", deleted: Number(req.params.id) });
  } catch (error) {
    // Falha no banco vira erro 500
    res.status(500).json({ status: "error", message: error.message });
  }
});

// Inicia o servidor escutando em todas as interfaces de rede
// ("0.0.0.0" e necessario para funcionar dentro de VM e container)
app.listen(port, "0.0.0.0", () => {
  // Mostra no log em qual porta a API subiu
  console.log(`Task Manager API running on port ${port}`);
});
