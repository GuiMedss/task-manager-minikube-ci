# Vagrantfile: cria as 3 VMs do Task Manager (proxy, app e db)
Vagrant.configure("2") do |config|
  # Detecta se a maquina host e ARM (ex.: Mac com chip Apple)
  is_arm = RUBY_PLATFORM.include?("arm64") || RUBY_PLATFORM.include?("aarch64")

  # Escolhe uma imagem de Ubuntu compativel com a arquitetura do host
  ubuntu_box = is_arm ? "bento/ubuntu-22.04" : "ubuntu/focal64"

  # ---------------------------------------------------------------
  # VM proxy: recebe os acessos de fora e repassa para a VM app
  # ---------------------------------------------------------------
  config.vm.define "proxy" do |proxy|
    # Imagem base e arquitetura
    proxy.vm.box = ubuntu_box
    proxy.vm.box_architecture = "arm64" if is_arm
    # Nome da maquina
    proxy.vm.hostname = "proxy"

    # Rede acessivel pelo host (para abrir no navegador)
    proxy.vm.network "private_network", ip: "192.168.56.10"
    # Rede interna, compartilhada apenas entre as VMs
    proxy.vm.network "private_network",
                     ip: "192.168.57.10",
                     netmask: "255.255.255.0",
                     virtualbox__intnet: "task-internal"

    # Recursos da VM no VirtualBox
    proxy.vm.provider "virtualbox" do |vb|
      # Abre a janela da VM, exceto em hosts ARM
      vb.gui = !is_arm
      # 1 GB de memoria
      vb.memory = "1024"
      # 1 processador
      vb.cpus = 1
      # Nome exibido no VirtualBox
      vb.name = "task-proxy"
    end

    # Script que instala e configura o Nginx
    proxy.vm.provision "shell", path: "scripts/provision/proxy.sh"
  end

  # ---------------------------------------------------------------
  # VM app: roda a API Node
  # ---------------------------------------------------------------
  config.vm.define "app" do |app|
    # Imagem base e arquitetura
    app.vm.box = ubuntu_box
    app.vm.box_architecture = "arm64" if is_arm
    # Nome da maquina
    app.vm.hostname = "app"

    # Somente rede interna: a API nao fica exposta diretamente
    app.vm.network "private_network",
                   ip: "192.168.57.11",
                   netmask: "255.255.255.0",
                   virtualbox__intnet: "task-internal"

    # Recursos da VM no VirtualBox
    app.vm.provider "virtualbox" do |vb|
      # Abre a janela da VM, exceto em hosts ARM
      vb.gui = !is_arm
      # 1 GB de memoria
      vb.memory = "1024"
      # 1 processador
      vb.cpus = 1
      # Nome exibido no VirtualBox
      vb.name = "task-app"
    end

    # Script que instala o Node e sobe a API
    app.vm.provision "shell", path: "scripts/provision/app.sh"
  end

  # ---------------------------------------------------------------
  # VM db: roda o MySQL
  # ---------------------------------------------------------------
  config.vm.define "db" do |db|
    # Imagem base e arquitetura
    db.vm.box = ubuntu_box
    db.vm.box_architecture = "arm64" if is_arm
    # Nome da maquina
    db.vm.hostname = "db"

    # Somente rede interna: o banco so e acessado pela VM app
    db.vm.network "private_network",
                  ip: "192.168.57.12",
                  netmask: "255.255.255.0",
                  virtualbox__intnet: "task-internal"

    # Recursos da VM no VirtualBox
    db.vm.provider "virtualbox" do |vb|
      # Abre a janela da VM, exceto em hosts ARM
      vb.gui = !is_arm
      # 1 GB de memoria
      vb.memory = "1024"
      # 1 processador
      vb.cpus = 1
      # Nome exibido no VirtualBox
      vb.name = "task-db"
    end

    # Script que instala o MySQL e cria o banco
    db.vm.provision "shell", path: "scripts/provision/db.sh"
  end
end
