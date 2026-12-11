#!/usr/bin/env bash
# Provisionamento da VM "db": instala o MySQL, cria a tabela e o usuario da API.

# Para o script no primeiro erro, em variavel indefinida ou falha em pipe
set -euo pipefail

# Evita que o apt faca perguntas durante a instalacao
export DEBIAN_FRONTEND=noninteractive

# Atualiza a lista de pacotes
apt-get update
# Instala o servidor MySQL e utilitarios de rede
apt-get install -y mysql-server net-tools

# Faz o MySQL escutar no IP da rede interna, para a VM app conseguir acessar
sed -i "s/^bind-address.*/bind-address = 192.168.57.12/" /etc/mysql/mysql.conf.d/mysqld.cnf
# Habilita o MySQL para iniciar junto com a VM
systemctl enable mysql
# Reinicia para aplicar a nova configuracao
systemctl restart mysql

# Cria o banco e a tabela de tarefas
mysql < /vagrant/db/init.sql
# Cria o usuario da API, liberado so para a rede interna 192.168.57.x,
# e da a ele acesso total ao banco task_manager
mysql <<'SQL'
CREATE USER IF NOT EXISTS 'task_user'@'192.168.57.%' IDENTIFIED BY 'task_password';
GRANT ALL PRIVILEGES ON task_manager.* TO 'task_user'@'192.168.57.%';
SQL
