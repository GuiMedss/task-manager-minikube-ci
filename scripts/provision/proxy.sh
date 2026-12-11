#!/usr/bin/env bash
# Provisionamento da VM "proxy": instala o Nginx como proxy reverso da API.

# Para o script no primeiro erro, em variavel indefinida ou falha em pipe
set -euo pipefail

# Evita que o apt faca perguntas durante a instalacao
export DEBIAN_FRONTEND=noninteractive

# Atualiza a lista de pacotes
apt-get update
# Instala o Nginx e utilitarios de rede
apt-get install -y nginx net-tools curl

# Copia a configuracao do projeto para as configuracoes disponiveis do Nginx
cp /vagrant/infra/nginx/task-manager.conf /etc/nginx/sites-available/task-manager.conf
# Ativa a configuracao criando um link em sites-enabled
ln -sf /etc/nginx/sites-available/task-manager.conf /etc/nginx/sites-enabled/task-manager.conf
# Desativa o site padrao do Nginx
rm -f /etc/nginx/sites-enabled/default

# Valida a configuracao antes de reiniciar
nginx -t
# Habilita o Nginx para iniciar junto com a VM
systemctl enable nginx
# Reinicia para aplicar a nova configuracao
systemctl restart nginx
