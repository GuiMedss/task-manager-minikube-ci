-- Script de criacao do banco do Task Manager.
-- E usado na VM do banco, no Minikube (via ConfigMap) e no GitHub Actions.

-- Cria o banco somente se ele ainda nao existir
CREATE DATABASE IF NOT EXISTS task_manager;

-- Seleciona o banco para os comandos seguintes
USE task_manager;

-- Cria a tabela de tarefas somente se ela ainda nao existir
CREATE TABLE IF NOT EXISTS tasks (
  -- Identificador unico, gerado automaticamente pelo MySQL
  id INT AUTO_INCREMENT PRIMARY KEY,
  -- Titulo da tarefa (obrigatorio, ate 255 caracteres)
  title VARCHAR(255) NOT NULL,
  -- Descricao opcional, sem limite curto de tamanho
  description TEXT NULL,
  -- Indica se a tarefa foi concluida (comeca como falso)
  done BOOLEAN DEFAULT FALSE,
  -- Data e hora em que a tarefa foi criada
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
