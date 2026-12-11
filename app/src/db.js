// Conexao com o banco de dados MySQL.
// Usa a versao com Promises do mysql2 para poder trabalhar com async/await.
const mysql = require("mysql2/promise");

// Cria um pool de conexoes, que reaproveita conexoes abertas
// em vez de abrir uma nova a cada consulta.
// Cada valor vem do ambiente (.env, Kubernetes ou CI) e tem um padrao.
const pool = mysql.createPool({
  // Endereco do servidor MySQL (padrao: IP da VM do banco no Vagrant)
  host: process.env.DB_HOST || "192.168.57.12",
  // Porta do MySQL
  port: Number(process.env.DB_PORT || 3306),
  // Usuario de acesso ao banco
  user: process.env.DB_USER || "task_user",
  // Senha desse usuario
  password: process.env.DB_PASSWORD || "task_password",
  // Nome do banco onde fica a tabela de tarefas
  database: process.env.DB_NAME || "task_manager",
  // Se todas as conexoes estiverem ocupadas, espera uma liberar
  waitForConnections: true,
  // Maximo de conexoes abertas ao mesmo tempo
  connectionLimit: 5,
  // 0 = sem limite de pedidos aguardando na fila
  queueLimit: 0
});

// Faz uma consulta simples so para saber se o banco esta respondendo.
// E usada pela rota /db-health.
async function checkDatabaseConnection() {
  // "SELECT 1" nao depende de nenhuma tabela
  const [rows] = await pool.query("SELECT 1 AS ok");
  // Devolve a primeira linha do resultado ({ ok: 1 })
  return rows[0];
}

// Exporta o pool (usado nas rotas) e a funcao de verificacao
module.exports = {
  pool,
  checkDatabaseConnection
};
