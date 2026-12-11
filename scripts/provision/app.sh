#!/usr/bin/env bash
# Provisionamento da VM "app": instala o Node e sobe a API como servico.

# Para o script no primeiro erro, em variavel indefinida ou falha em pipe
set -euo pipefail

# Evita que o apt faca perguntas durante a instalacao
export DEBIAN_FRONTEND=noninteractive

# Atualiza a lista de pacotes
apt-get update
# Instala Node, npm, ferramentas de compilacao e utilitarios de rede
apt-get install -y nodejs npm build-essential net-tools curl

# Cria o .env a partir do exemplo, caso ainda nao exista
if [ ! -f /vagrant/app/.env ]; then
  cp /vagrant/app/.env.example /vagrant/app/.env
fi

# Apaga uma instalacao anterior para comecar do zero
rm -rf /opt/task-manager
# Cria a pasta onde a aplicacao vai rodar
mkdir -p /opt/task-manager
# Copia o codigo da pasta compartilhada do Vagrant
cp -r /vagrant/app/. /opt/task-manager/
# Remove node_modules copiado do host (sera instalado de novo na VM)
rm -rf /opt/task-manager/node_modules

# Entra na pasta da aplicacao
cd /opt/task-manager
# Instala as dependencias do projeto
npm install

# Cria o servico do systemd que mantem a API rodando
# (sobe junto com a VM e reinicia sozinho se cair)
cat >/etc/systemd/system/task-manager-app.service <<'SERVICE'
[Unit]
Description=Task Manager API
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/task-manager
EnvironmentFile=/opt/task-manager/.env
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
SERVICE

# Faz o systemd ler o novo arquivo de servico
systemctl daemon-reload
# Habilita o servico para iniciar junto com a VM
systemctl enable task-manager-app
# Inicia (ou reinicia) a API agora
systemctl restart task-manager-app
