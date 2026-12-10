# Task Manager

Projeto de gerenciamento de tarefas para a disciplina de Computação em Nuvem.

## Projeto 3 — imagens do front-end e da API

Na raiz do repositório, com o Docker instalado, construa as duas imagens:

```sh
docker build -f app/Dockerfile.frontend -t task-manager-frontend:local ./app
docker build -f app/Dockerfile.api -t task-manager-api:local ./app
```

O front-end usa NGINX para servir o HTML, o CSS e o JavaScript de `app/public` na porta 80.
A API executa o Express na porta 3000. A rota `/health` permite verificar a API sozinha.
As operações em `/tasks` precisam de uma conexão com o MySQL, configurada pelas variáveis
`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME`.

## Front-end no Minikube

O Deployment mantém três pods com a mesma imagem. Quando o NGINX de um pod
consegue servir `/index.html`, o pod fica pronto para receber tráfego do Service
`frontend`. Os dois recursos estão em `k8s/frontend.yaml`.

Na raiz do projeto, com o Minikube e o VirtualBox instalados:

```sh
minikube start --driver=virtualbox --no-vtx-check --cpus=4 --nat-nic-type=Am79C973 --host-only-nic-type=Am79C973
cd app
minikube image build -f Dockerfile.frontend -t task-manager-frontend:local .
cd ..
minikube kubectl -- apply -f k8s/frontend.yaml
minikube kubectl -- rollout status deployment/frontend
minikube kubectl -- get deployment frontend
```

Nesta máquina Windows, o hipervisor já está ativo. A opção `--no-vtx-check`
permite que o VirtualBox inicie a VM mesmo quando a verificação inicial do Minikube falha.
Os parâmetros das placas de rede reproduzem a configuração usada nesta máquina.

Com `3/3` na coluna `READY`, abra um acesso temporário à interface:

```sh
minikube kubectl -- port-forward service/frontend 8080:80
```

Abra `http://localhost:8080` e mantenha o comando rodando enquanto usa a página.
Esse acesso direto serve os arquivos da interface. Para carregar e salvar tarefas
pelo navegador, acesse o projeto pelo Ingress após configurar a API e o banco.
Use `Ctrl+C` para encerrar o acesso temporário.

## MySQL no Minikube

O Service `mysql` permite que a API encontre o banco pelo nome, na porta `3306`.
Um único pod executa o MySQL. Os dados ficam no volume `mysql-data`, que pode ser
reutilizado quando o pod é substituído.
O Kubernetes considera o banco pronto quando o usuário da aplicação consegue consultar a tabela `tasks`.

Com o cluster iniciado, execute estes comandos uma vez no PowerShell, na raiz do
projeto. O Secret guarda as senhas geradas localmente, e o ConfigMap disponibiliza
o arquivo SQL do Projeto 1 para o pod.

```powershell
minikube kubectl -- create secret generic mysql-auth --from-literal="MYSQL_PASSWORD=$([guid]::NewGuid().ToString('N'))" --from-literal="MYSQL_ROOT_PASSWORD=$([guid]::NewGuid().ToString('N'))"
minikube kubectl -- create configmap mysql-init --from-file=db/init.sql
```

Aplique o manifesto e aguarde o banco ficar pronto:

```sh
minikube kubectl -- apply -f k8s/mysql.yaml
minikube kubectl -- rollout status deployment/mysql
```

Na primeira inicialização com o volume vazio, o MySQL cria o usuário `task_user`
e executa `db/init.sql` para criar a tabela `tasks`. Para testar a conexão pelo
Service com esse usuário, execute no PowerShell:

```powershell
'SELECT COUNT(*) AS total FROM tasks;' | minikube kubectl -- exec -i deployment/mysql -- sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql -h mysql -u task_user task_manager'
```

Em um banco novo, o resultado é `0`.

## API no Minikube

O Service `api` atende na porta `3000`. O pod do Express encontra o banco pelo
Service `mysql` e usa a senha de `task_user` guardada no Secret `mysql-auth`.
O Kubernetes verifica a rota `/db-health` antes de encaminhar tráfego para o pod.

Com o MySQL pronto, execute na raiz do projeto:

```sh
cd app
minikube image build -f Dockerfile.api -t task-manager-api:local .
cd ..
minikube kubectl -- apply -f k8s/api.yaml
minikube kubectl -- rollout status deployment/api
minikube kubectl -- port-forward service/api 3000:3000
```

Mantenha esse terminal aberto. Em outro PowerShell, confira a conexão, crie uma
tarefa e verifique se o mesmo `id` aparece na lista:

```powershell
Invoke-RestMethod http://localhost:3000/db-health
Invoke-RestMethod http://localhost:3000/tasks -Method Post -ContentType 'application/json' -Body '{"title":"Apresentar o projeto"}'
Invoke-RestMethod http://localhost:3000/tasks
```

Use `Ctrl+C` no primeiro terminal para encerrar o acesso temporário.

## Acesso pelo Ingress NGINX

Com o front-end, a API e o MySQL prontos, execute na raiz do projeto:

```sh
minikube addons enable ingress
minikube kubectl -- apply -f k8s/ingress.yaml
minikube ip
```

No navegador, abra `http://<IP do Minikube>/` usando o IP exibido pelo último comando.
O NGINX distribui as requisições da interface entre os três pods do front-end.
O caminho `/tasks` e seus subcaminhos, como `/tasks/1`, seguem para a API na
porta `3000`. A API lê e grava as tarefas no MySQL.

Para demonstrar, espere o indicador **Online**, adicione uma tarefa e recarregue
a página. A tarefa deve continuar na lista. Clique em **Concluir** para mostrar
uma atualização pelo mesmo endereço.

## Projeto 1 — ambiente original com Vagrant

A aplicacao usa tres maquinas virtuais com Vagrant:

- `proxy`: entrada do sistema, usando NGINX como proxy reverso.
- `app`: servidor da aplicacao, usando Node.js e Express.
- `db`: banco de dados, usando MySQL.

## Como executar

Na pasta do projeto, rode:

```bash
vagrant up
```

Depois acesse no navegador:

```text
http://192.168.56.10
```

## Enderecos

| Maquina | IP | Funcao |
| --- | --- | --- |
| proxy | 192.168.56.10 | acesso pelo navegador |
| proxy | 192.168.57.10 | comunicacao com a rede interna |
| app | 192.168.57.11 | servidor Node.js |
| db | 192.168.57.12 | servidor MySQL |

## Fluxo

```text
Navegador
  -> proxy / NGINX
  -> app / Node.js
  -> db / MySQL
```

O usuario acessa apenas a VM `proxy`. O NGINX repassa as requisicoes para a VM `app`, e a aplicacao acessa o banco pela rede interna.

## Rotas principais

```text
GET    /health
GET    /db-health
GET    /tasks
POST   /tasks
PUT    /tasks/:id
DELETE /tasks/:id
```

## Testes rapidos

Verificar se as VMs estao rodando:

```bash
vagrant status
```

Testar a API pelo proxy:

```bash
curl http://192.168.56.10/health
curl http://192.168.56.10/tasks
```

## Estrutura

```text
.
|-- Vagrantfile
|-- app/
|   |-- public/
|   |-- src/
|   |-- .env.example
|   |-- package.json
|   `-- package-lock.json
|-- db/
|   `-- init.sql
|-- infra/
|   `-- nginx/
|       `-- task-manager.conf
`-- scripts/
    `-- provision/
        |-- app.sh
        |-- db.sh
        `-- proxy.sh
```

## Divisao geral

- Configuracao do ambiente, Vagrant, NGINX e ajustes finais.
- Rotas do backend e estrutura do banco.
- Interface simples para usar o gerenciador de tarefas.
