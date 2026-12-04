# Squad Office Lite

[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)

🇬🇧 [English](README.en.md) | 🇵🇹 **Português**

Um escritório em pixel art para acompanhares, no browser ou no telemóvel, uma squad de agentes do Claude Code a
trabalhar nos teus projectos. Escreves um cartão no Quadro, arrastas para «Em curso» e a squad pega no trabalho:
cria um branch, programa, testa e abre um pull request no GitHub para tu reveres. Tudo corre numa VPS tua ou no
teu PC, com o Docker Desktop.

**A Conversa (0.6.0, só modo VPS):** o teu Claude Code no telemóvel, com cartão de aprovação para cada acção, HTTPS
obrigatório e voz opcional. Consome tokens da tua conta. Guia: [CONVERSA.md](CONVERSA.md).

## Instalação

O Lite instala-se de duas formas:
- **numa VPS Linux (Ubuntu)**, com os passos desta secção: a squad trabalha mesmo com o teu PC desligado e o Office
  pode ter domínio, HTTPS e notificações no telemóvel;
- **no teu PC (Windows, macOS ou Linux) com o Docker Desktop**, sem VPS: ver
  [No teu PC](#no-teu-pc-windows-macos-linux-com-docker-desktop). A squad só trabalha com o PC ligado.

**Precisas de:**
- uma VPS com **Ubuntu 22.04 ou mais recente** (a CI testa a instalação em 22.04, 24.04 e 26.04) e acesso por SSH
  com um utilizador normal (não root; se a VPS só tem root, ver [VPS nova só com root](#vps-nova-só-com-root));
- processador **x86_64** (testado). **arm64** é aceite pelo `get.sh`, com aviso, mas não é testado: a imagem pode não
  construir;
- memória: **4 GB ou mais** (requisito do Claude Code); no nosso teste, tarefas curtas correram em 1 GB;
- **Docker** com o plugin `docker compose` ([instruções oficiais](https://docs.docker.com/engine/install/ubuntu/)):
  recomendado em modo **rootless**, com um utilizador só para o Office e as squads, sem `sudo` (ver
  [Docker rootless](#docker-rootless)); continua a funcionar com o teu utilizador no grupo `docker`, que equivale a
  root;
- o **Claude Code** (`claude`) instalado nessa VPS e uma forma de o autenticar: uma **chave de API** (recomendada; o
  instalador pede-a) ou um **token da subscrição**, que escreves tu num ficheiro (o instalador não o pede; ver
  [Credenciais do Claude](#credenciais-do-claude));
- o **GitHub CLI** (`gh`) instalado e com sessão iniciada (`gh auth login`), de preferência com um
  [token só para os repositórios do Office](#token-do-github);
- um **nome e e-mail para os commits** da squad (`git config --global user.name`/`user.email`; o instalador pede-os
  se faltarem);
- opcional, mas recomendado: um **domínio** (ex.: `office.exemplo.com`) com um registo DNS do tipo A a apontar para
  o IP da VPS. Sem domínio funciona, mas só em HTTP (sem cadeado e sem notificações no telemóvel).

**Passos:**

1. **Prepara a VPS.** Instala o Docker em modo rootless para o utilizador do Office (recomendado; ver
   [Docker rootless](#docker-rootless)) e entra com ele. Alternativa, que dá root ao teu utilizador: instala o Docker e
   junta-te ao grupo, `sudo usermod -aG docker $USER`; sai e volta a entrar.
2. **Instala e autentica o `claude` e o `gh`.**
   ```bash
   curl -fsSL https://claude.ai/install.sh | bash
   gh auth login     # depois de instalar o gh (instruções abaixo)
   ```
   Com uma chave de API, tem-na à mão: o instalador pede-a. Com o token da subscrição, escreve-o tu num ficheiro
   depois de instalar (o instalador não o pede nem o guarda; ver [Credenciais do Claude](#credenciais-do-claude)).
   O `gh` instala-se pelas [instruções oficiais para Ubuntu](https://github.com/cli/cli/blob/trunk/docs/install_linux.md);
   no `gh auth login` usa de preferência um [token só para os repositórios do Office](#token-do-github).
3. **Descarrega e instala o Office.** O endereço fica fixado à versão (`v0.7.2`), para leres sempre o mesmo script
   que o livro e este README descrevem.
   **Forma prudente** (recomendada: lês o script antes de o correr):
   ```bash
   curl -fsSLO https://raw.githubusercontent.com/MozThinker/squad-office-lite/v0.7.2/get.sh
   less get.sh
   bash get.sh --versao 0.7.2
   ```
   **Com um comando:**
   ```bash
   curl -fsSL https://raw.githubusercontent.com/MozThinker/squad-office-lite/v0.7.2/get.sh | bash -s -- --versao 0.7.2
   ```
   > Este comando descarrega um script da internet e corre-o no teu servidor, com o teu utilizador. Só o faças com
   > endereços em que confias, e de preferência lê-o primeiro. O `get.sh` confere o sha256 do pacote: isso apanha uma
   > transferência estragada, mas não te protege se o próprio repositório for alterado por alguém. Corre-o num
   > servidor de teste, nunca como `root`.

   O `get.sh` confirma que é Ubuntu, o processador e que não estás como root; descarrega a última versão publicada
   (GitHub Releases), confirma o sha256 dela com o `SHA256SUMS` publicado ao lado, extrai-a para `~/squad-office-lite`
   e corre o `install.sh`. Não precisa de `git` nem de `gh`. O `get.sh` em si não tem sha256: é para isso a forma
   prudente. Opções (depois de `bash -s --` no comando de uma linha, ou de `bash get.sh`):
   - `--sem-perguntas`: as respostas vêm do ambiente (ver o cabeçalho do `install.sh`; `OFFICE_GIT_NOME` e
     `OFFICE_GIT_EMAIL` para a identidade do git; sem elas, e sem identidade no git, só avisa). Ex.:
     `curl -fsSL …/get.sh | bash -s -- --versao 0.7.2 --sem-perguntas`;
   - `--versao X.Y.Z`: instala essa versão em vez da última (`… | bash -s -- --versao 0.7.2`);
   - as outras opções passam ao `install.sh` (ex.: `--proxy traefik --rede <rede>`).

   **Verificação opcional da origem.** O sha256 só confirma que o pacote não se estragou. Para confirmar que foi
   construído pelo repositório público (atestação do GitHub; precisa do `gh` com sessão), descarrega o pacote à mão e:
   ```bash
   gh attestation verify squad-office-lite-0.7.2.tar.gz --repo MozThinker/squad-office-lite
   ```
   Só as versões publicadas com atestação passam. Uma falha aqui é motivo para não instalar e reportar (ver
   [`SECURITY.md`](SECURITY.md)).

   O instalador confirma o que falta (e avisa, sem parar, se o `gh` não tiver sessão: as tarefas acabariam sem PR),
   pergunta o domínio (Enter = sem domínio), o utilizador e a palavra-passe (12 ou mais caracteres; se as duas não
   coincidem, pede-a de novo, até 3 vezes), as credenciais do Claude (ver o menu em
   [Credenciais do Claude](#credenciais-do-claude)), o nome e o e-mail para os commits da squad (só se o git ainda não
   os tiver; os que já existem nunca são trocados) e arranca tudo. Com domínio, antes do «Pronto» confirma que o DNS
   aponta para esta VPS e, se não apontar, di-lo (só avisa).
   **Tempo:** no nosso teste (VPS de 1 vCPU e 1 GB, Ubuntu 26.04, 8/11/2026), `install.sh --sem-perguntas` levou
   19 s; a primeira construção da imagem (download das imagens base `python:3.13-alpine` e `caddy:2.11.9-alpine`) pode
   demorar mais. Não mudes a pasta `~/squad-office-lite` de sítio depois de instalar.

   **Alternativa com `git`:** `gh repo clone MozThinker/squad-office-lite ~/squad-office-lite`,
   `cd ~/squad-office-lite` e `./install.sh`. Se o repositório for privado, o `gh repo clone` usa a sessão do `gh` (um `git clone https://…` sem
   ela pede utilizador e palavra-passe e falha); depois volta ao token *fine-grained* (ver
   [Token do GitHub](#token-do-github)).
4. **Abre o endereço** que o instalador mostra no fim (`https://<o teu domínio>` ou `http://<IP da VPS>`) e entra com
   o utilizador e a palavra-passe que escolheste. Até à primeira tarefa entregue, o escritório mostra
   «Primeiros passos»: runner a dar sinal, `claude` instalado, credencial do Claude e sessão do `gh`, cada um com ✓ ou
   ✗ e, no ✗, o comando que o corrige.
5. **Lança a primeira tarefa.** No `▦ Quadro`, cria um cartão no projecto «Exemplo» (por exemplo «Acrescentar um
   ficheiro CONTRIBUTING.md»), arrasta-o para «Em curso» (no telemóvel: mantém o dedo no cartão, ou usa «Lançar…» no
   menu ⋯) e carrega em «Lançar». O diálogo pergunta o tipo (funcionalidade nova ou correcção), o tamanho (tarefa curta,
   até 3 h, ou objectivo com plano, até 8 h) e «O que queres?»: escreve como a um colega. O nome curto do branch é
   gerado do título (em «Avançado» podes mudá-lo). Em um ou dois minutos a squad aparece
   a trabalhar no escritório; no fim, o cartão passa para «À espera de …» ou «Feito» (o movimento é feito quando
   alguém abre o Quadro: se ninguém o abrir, o cartão fica em «Em curso» até lá).

**Para os teus projectos:** clona cada repositório em `~/projectos/<nome>` e acrescenta-o a `~/office-lite/office.yaml`
(secção `projectos`, ver [Referência](#officeyaml)). Depois reinicia o Office:
`docker compose -f ~/office-lite/docker-compose.yml restart office`. O runner lê a config a cada minuto, não precisa
de reinício. Se mudaste as `raizes`, corre outra vez `./install.sh` (não volta a perguntar nada).

### Actualizar

O mesmo `get.sh`, sem `--versao` (instala a última versão publicada; lê o aviso em «Instalação»):
```bash
curl -fsSL https://raw.githubusercontent.com/MozThinker/squad-office-lite/v0.7.2/get.sh | bash
```
A versão instalada passa para `~/squad-office-lite.anterior-<data>` e a nova fica em `~/squad-office-lite`.
`~/office-lite` (config, `.env`, credenciais e dados) não é tocada pelo `get.sh`; o `install.sh` só volta a
perguntar o que falta (sem `claude.env`, por exemplo, pergunta outra vez pelas credenciais: escolhe 2 ou 3 se usas o
token ou o login do `claude`). Para voltar atrás: `… | bash -s -- --versao <versão anterior>`. Apaga as pastas
`.anterior-*` quando já não precisares delas. Vê o que mudou no `CHANGELOG.md`. Se já tens a Conversa instalada (0.6.0), volta a
correr o `sudo ./instalar-conversa.sh` de uma cópia nova do Lite só do root, conferida com o `SHA256SUMS` (não da pasta do
`get.sh`, que o instalador recusa): ver «Actualizar» no [CONVERSA.md](CONVERSA.md). Se instalaste com `git`, depois do
`git pull` corre outra vez `./install.sh` (a 0.1.3 monta uma pasta nova no contentor; sem isso o Office diz «O runner
ainda não deu sinal»).

### VPS nova só com root

Muitas VPS chegam só com o `root`. Cria um utilizador normal e passa a entrar com ele (troca `u` pelo nome que
quiseres):
```bash
adduser u                                   # pede a palavra-passe do novo utilizador
usermod -aG sudo u
install -d -m 700 -o u -g u /home/u/.ssh
install -m 600 -o u -g u /root/.ssh/authorized_keys /home/u/.ssh/authorized_keys
```
Sai e entra com `ssh u@<vps>`; daí em diante segue os passos acima com esse utilizador (não com o `root`).

### Docker rootless

O grupo `docker` equivale a root: quem lá está consegue, com um `docker run -v /:/host`, ler e mudar tudo na VPS
(incluindo a pasta e as credenciais de outros utilizadores). Como a squad corre programas com o utilizador do Office,
o caminho recomendado na VPS é o **Docker rootless**: o Docker corre com esse utilizador, sem root e sem o grupo
`docker`, e o pior que um programa da squad faz é o que esse utilizador já podia fazer. A documentação do Docker
([Rootless mode](https://docs.docker.com/engine/security/rootless/), consultada a 13/11/2026) é a fonte destes passos.

Os exemplos usam dois utilizadores: `dono` (tu, com `sudo`) e `fabrica` (o do Office e das squads, **sem** `sudo`).
Troca os nomes pelos teus. O que precisa de `sudo` faz o `dono`; o resto faz a `fabrica`.

**Com o `dono`** (uma vez):
```bash
# 1. Docker Engine pelas instruções oficiais (repositório apt do Docker), o que o modo rootless precisa, git e gh
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin \
  docker-ce-rootless-extras uidmap dbus-user-session git gh
# 2. o Docker de sistema (root) não é preciso: desliga-o (é ele que dá root ao grupo docker)
sudo systemctl disable --now docker.service docker.socket containerd
sudo rm -f /var/run/docker.sock
# 3. o utilizador das squads, sem sudo nem palavra-passe (só entra com a tua chave SSH)
sudo adduser --disabled-password --comment "" fabrica
sudo install -d -m 700 -o fabrica -g fabrica ~fabrica/.ssh
sudo install -m 600 -o fabrica -g fabrica ~/.ssh/authorized_keys ~fabrica/.ssh/authorized_keys
grep '^fabrica:' /etc/subuid /etc/subgid     # tem de mostrar uma linha em cada (o adduser cria-as)
# 4. o Caddy precisa das portas 80 e 443 (abaixo da 80, incluindo o SSH na 22, continua só para o root)
echo net.ipv4.ip_unprivileged_port_start=80 | sudo tee /etc/sysctl.d/60-office-lite.conf && sudo sysctl --system
# 5. o Docker, o Office e o runner da fabrica continuam a correr sem sessão aberta
sudo loginctl enable-linger fabrica
# 6. só se usas a ufw: com Docker rootless as portas publicadas passam pela firewall
sudo ufw allow 80,443/tcp
```
O `git` e o `gh` vão no passo 1 porque a `fabrica` não os consegue instalar (o `install.sh` não avança sem eles). O
passo 2 pode avisar «Stopping docker.service, but it can still be activated by: docker.socket»: é inofensivo (o
`docker.socket` é desligado no mesmo comando). O passo 3 cria a `fabrica` sem palavra-passe (a casa fica
`drwxr-x---`; no Ubuntu 22.04 troca `--comment ""` por `--gecos ""`) e copia para ela as **tuas** chaves SSH
(`~/.ssh/authorized_keys` do `dono`). No Ubuntu 24.04 e seguintes o pacote `apparmor` já traz o perfil do
`rootlesskit` instalado pelo apt (não há nada a fazer).
Confirma também que a tua casa não é legível pela `fabrica`: `ls -ld ~` tem de mostrar `drwxr-x---` (ou mais
fechada); se não, `chmod 750 ~`.

**Com a `fabrica`**, entra por SSH: `ssh fabrica@<vps>` (funciona com a tua chave, copiada no passo 3). Não uses
`su` nem `sudo -iu fabrica` para o que se segue: sem sessão do systemd falta o `XDG_RUNTIME_DIR` e o
`systemctl --user` falha, por isso o Docker rootless não se instala nem arranca (depois de instalado, o `docker`
funciona também numa sessão `sudo -iu`).
```bash
dockerd-rootless-setuptool.sh install         # cria e liga o docker.service do utilizador e o contexto «rootless»
docker info --format '{{.SecurityOptions}}'   # tem de incluir name=rootless
```
Depois segue os [passos](#instalação) 2 a 5 com a `fabrica` (o passo 1 já está feito). O `install.sh` vê que o Docker
é rootless e:
- recusa se as portas 80/443 não estiverem permitidas (diz o comando para o `dono`);
- grava `OFFICE_UID=0` e `OFFICE_GID=0` no `.env`: no rootless o root do contentor é a `fabrica` no host, e é assim
  que os ficheiros escritos pelo Office ficam da `fabrica` (o contentor do Office corre sem capacidades e com
  `no-new-privileges`);
- se o `docker` só chega ao rootless pelo `DOCKER_HOST`, activa o contexto `rootless` (o runner e as squads não
  recebem o `DOCKER_HOST`).

O `doctor` diz «Docker rootless a responder», confirma as portas e o `OFFICE_UID` e avisa (`⚠`, sem mudar o código de
saída) se o utilizador está no grupo `docker`.

**Limitações conhecidas** (todas da documentação do Docker):
- o Caddy não vê o IP real de quem acede (vê um endereço interno): o campo `ip` das decisões fica com esse endereço.
  A documentação do Docker descreve como o preservar (outro *port driver*); não testámos;
- as imagens e os volumes ficam em `~/.local/share/docker` da `fabrica` (conta para o disco da casa dela);
- o `mem_limit` do compose funciona com cgroup v2 e systemd, o que o Ubuntu 22.04 e seguintes já têm;
- o `--proxy traefik` só funciona com um Traefik no mesmo Docker rootless (não testado).

**Passar uma instalação existente para rootless** (com o utilizador do Office, `u`): pára-a enquanto o Docker de
sistema ainda corre (`docker compose -f ~/office-lite/docker-compose.yml down`); o `dono` faz os passos 1, 2, 4, 5 e 6
acima (com `u` em vez de `fabrica`); a seguir, numa sessão nova do `u`, `dockerd-rootless-setuptool.sh install` e
`cd ~/squad-office-lite && ./install.sh` (troca `OFFICE_UID`/`OFFICE_GID` no `.env` e constrói a imagem no Docker
rootless; o Caddy pede outra vez o certificado). Por fim o `dono` tira o `u` do grupo: `sudo gpasswd -d u docker`.
Para voltar ao grupo `docker`, o inverso: o `install.sh` repõe o teu uid e gid no `.env`.

**Desfazer** (apaga o Office, os dados e a `fabrica`; guarda antes o que quiseres, ver [Backups](#backups)):
```bash
# com a fabrica: pára o Office, desinstala o Docker rootless e apaga os dados dele (o uninstall não os apaga)
docker compose -f ~/office-lite/docker-compose.yml down -v
dockerd-rootless-setuptool.sh uninstall
rootlesskit rm -rf ~/.local/share/docker
# com o dono: tira o linger, termina os processos da fabrica e apaga-a; repõe as portas só do root
sudo loginctl disable-linger fabrica
sudo loginctl terminate-user fabrica
sudo deluser --remove-home fabrica
sudo rm /etc/sysctl.d/60-office-lite.conf
sudo sysctl -w net.ipv4.ip_unprivileged_port_start=1024
```
O `rm` dos dados corre dentro do `rootlesskit` porque parte dos ficheiros pertence aos subuids da `fabrica` e um `rm`
normal não os apaga.

**Ainda não testado:** o `get.sh` com a `fabrica` em rootless (testámos o `install.sh`) e as portas publicadas com a
`ufw` activa.

### Token do GitHub

O `gh auth login` pelo browser dá acesso a todos os teus repositórios. Para a squad, é melhor um token
**fine-grained** (GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens) com:
- **Repository access:** só os repositórios dos projectos do Office (os de `~/projectos`);
- **Permissions:** **Contents** e **Pull requests** em **Read and write** (o *Metadata* só de leitura vem sempre);
  opcional, **Actions** e **Commit statuses** em **Read-only** para o `gh run`/`gh pr checks` da squad. Sem
  **Workflows**: a squad não consegue alterar `.github/workflows/` (de propósito);
- **Expiration:** uma data (ex.: 90 dias), e renova-o.

Entra com ele no `gh` de uma destas formas (o token nunca vai em argumentos de comandos):
- `gh auth login` e escolhe colar um token (*Paste an authentication token*);
- ou `gh auth login --with-token`, que lê o token do stdin: cola-o, Enter e `Ctrl-D`.

Depois corre `gh auth setup-git` (o `git push` passa a usar a mesma sessão) e confirma com `gh auth status`.

O manual do `gh` recomenda a variável `GH_TOKEN` para automação. No Lite não serve: o runner passa ao `claude` só uma
lista branca de variáveis (ver [Credenciais do Claude](#credenciais-do-claude)) e um `GH_TOKEN` no `runner.env` não
chega ao agente nem ao `git` do runner (só ao `gh` com que o runner confirma o PR). Usa a sessão guardada pelo
`gh auth login`.

Se o `squad-office-lite` vier de um repositório privado e o clonaste com outro acesso (a tua conta inteira, ou um
token com escrita), volta a entrar com o token *fine-grained* (`gh auth login`) e confirma com `gh auth status` que é
ele a sessão activa: com escrita no repositório do Office, a squad podia fazer push ao próprio Office.

### O que fazer se…

Começa pelo diagnóstico, na VPS:
```bash
python3 ~/squad-office-lite/runner/office_runner.py doctor
```
Uma linha por verificação (`office.yaml`, Docker rootless ou pelo grupo `docker` e, no rootless, as portas 80/443 e
o `OFFICE_UID`; *linger*, o timer do runner, `claude` no PATH,
credencial do Claude, sessão do `gh`, DNS do domínio, portas 80 e 443 e a versão instalada): `✓` ou `✗ … → <comando
que corrige>`. Sai com 0 se estiver tudo bem, 1 se não. Uma linha `⚠` avisa sem mudar o código de saída (o
utilizador está no grupo `docker`). Vê o que o runner veria: a credencial e o `GH_TOKEN` do
`runner.env` e o `claude` também em `~/.local/bin` e no PATH da unit. Da credencial vê só o formato e o modo do
ficheiro, nunca o valor. Funciona mesmo com o `office.yaml` inválido (di-lo e segue).

- **o `get.sh` pára com um erro.** Nada foi instalado e a versão anterior (se havia) fica onde estava.
  «sem terminal; usa --sem-perguntas»: a sessão não tem terminal para as perguntas (ex.: `ssh` sem `-t`); entra com
  `ssh -t` ou acrescenta `bash -s -- --sem-perguntas`. «não corras como root…»: o `get.sh` mostra antes os 4
  comandos de [VPS nova só com root](#vps-nova-só-com-root). «o sha256 não confere; nada foi instalado»: o download veio
  corrompido ou alterado; corre de novo e, se repetir, não instales e reporta (ver [`SECURITY.md`](SECURITY.md)).
  «este instalador é para Ubuntu», «processador não suportado: …» e «falta curl» (ou `sudo`, `tar`, `sha256sum`) dizem
  o que falta.
- **«a porta 80 (ou 443) está ocupada».** Há outro servidor web na VPS. Vê qual é com `sudo ss -ltnp 'sport = :80'`
  e pára-o (ex.: `sudo systemctl disable --now apache2` ou `nginx`). Se for um **Traefik** que já usas, não o pares:
  instala com `./install.sh --proxy traefik --rede <rede do Traefik>` (precisa de domínio; o Traefik tem de ter o
  entrypoint `websecure` e um certresolver, por omissão `letsencrypt`, mudável com `--certresolver`).
- **o domínio não abre ou dá erro de certificado.** O DNS ainda não aponta para a VPS (pode demorar até umas horas;
  o instalador e o `doctor` avisam «o domínio … ainda não resolve» ou «aponta para …, mas esta VPS tem …»).
  Confirma com `getent hosts <domínio>`; abre as portas 80 e 443 na firewall (`sudo ufw allow 80,443/tcp`). Quando o
  DNS estiver certo: `docker compose -f ~/office-lite/docker-compose.yml restart caddy`.
- **não tenho domínio / quero pôr um mais tarde.** Sem domínio o Office fica em `http://<IP>`: a palavra-passe passa
  sem cifra e as notificações no telemóvel não funcionam. Para acrescentar um domínio, muda `OFFICE_SITE` e
  `OFFICE_DOMINIO` em `~/office-lite/.env` para o domínio e corre `./install.sh` outra vez.
- **a tarefa termina logo em «erro».** O cartão mostra o resultado da tarefa (mascarado) e, nos erros comuns, o comando
  que corrige. Quase sempre são as credenciais do Claude: se o resultado falar de
  «credenciais do Claude», corrige o `~/office-lite/claude.env` como diz a mensagem (ex.: `chmod 600`) ou troca-as com
  `./install.sh --credenciais`. Se falar de «runner.settings inválido», corrige o ficheiro de `runner.settings` (JSON;
  `deny`/`allow`/`ask` têm de ser listas de textos; até 64 KB). Senão vê o fim de `~/office-lite/dados/tasks/<id da tarefa>/claude.log` (chave
  inválida, sem sessão iniciada, ou modo de permissões que a tua versão do `claude` não conhece; ver
  [Runner](#runner)). Sem `gh auth login` a tarefa acaba sem PR («Terminou sem PR»: confirma `gh auth status`).
- **a squad diz que não pode correr um comando.** Com `runner.permission_mode: dontAsk` (omissão) só corre o que está
  em `runner.ferramentas`. O prompt de cada tarefa tem uma secção «Permissões», gerada dessa lista, que diz à squad o
  que pode correr e como (um comando por chamada, ficheiros só com Write/Edit, sem `&&`, pipes nem heredocs). Se o
  comando não estiver na lista, acrescenta-o no `office.yaml` (ex.: `- Bash(cargo *)`; ver [Runner](#runner)): as
  tarefas seguintes já o vêem.
- **o commit falha com «Please tell me who you are».** O git da VPS não tem nome nem e-mail para os commits. Corre
  `git config --global user.name "O teu nome"` e `git config --global user.email "tu@exemplo.com"` (ou outra vez
  `./install.sh`, que os pede se faltarem) e lança de novo a tarefa.
- **o instalador recusa a chave do Claude.** A chave de API começa por `sk-ant-` (sem `oat`) e vai na opção 1. Um
  token da subscrição (`sk-ant-oat01-…` ou `sk-ant-oat02-…`) não se cola no instalador:
  escreve-o tu no `claude.env` (ver
  [Credenciais do Claude](#credenciais-do-claude)).
- **quero parar uma tarefa.**
  `python3 ~/squad-office-lite/runner/office_runner.py parar <id da tarefa>` (o id é o nome da pasta da tarefa em
  `~/office-lite/dados/tasks/`). Mata o `claude` dessa tarefa, fecha-a em «erro» com «parada pelo utilizador» e deixa
  uma marca (`parar` na pasta da tarefa) para o runner nunca a retomar. Uma tarefa já terminada fica como está.
  Funciona mesmo com o `office.yaml` inválido. Um SIGTERM sem `parar` (ex.: reboot da VPS) não fecha a tarefa: fica
  para o runner a retomar.
  `systemctl --user stop office-runner.timer` não pára tarefas: só deixa de haver passagens novas (as tarefas correm
  fora da unit, por desenho: `KillMode=process`).
- **a tarefa acabou mas o cartão não mudou de coluna.** O cartão só passa para «À espera de …» ou «Feito» quando
  alguém abre o Quadro (o movimento é feito no `GET /api/quadro`). Abre o `▦ Quadro`.
- **carrego em «Lançar» e nada acontece** (o cartão fica em «a lançar…» e, passados 3 min, diz «O runner ainda não
  pegou nisto»; ou o escritório mostra a faixa «O runner não dá sinal desde HH:MM»). O runner (timer de minuto a
  minuto) não está a correr. «Tentar de novo» só relê o Quadro, não envia outro pedido. Vê
  `systemctl --user status office-runner.timer` e `journalctl --user -u office-runner -n 50`. Se o instalador avisou
  sobre *linger*, corre `sudo loginctl enable-linger $USER` (sem isto o runner pára quando sais do SSH). Para o ligar à
  mão: `systemctl --user enable --now office-runner.timer`. Para testar uma passagem:
  `python3 ~/squad-office-lite/runner/office_runner.py --uma-vez`.
- **quero mudar a palavra-passe.** `cd ~/squad-office-lite && ./install.sh --palavra-passe`.
- **quero trocar a chave de API do Claude.** `cd ~/squad-office-lite && ./install.sh --credenciais`. O token da
  subscrição trocas tu no ficheiro (ver [Credenciais do Claude](#credenciais-do-claude)).
- **recebi «o office.yaml mudou» no journal ou no Telegram.** O runner avisa uma vez por cada mudança do
  `office.yaml`. Se não foste tu, revê-o já (`ferramentas`, `permission_mode`, `settings`, `projectos`) e vê as
  tarefas recentes: pode ter sido um programa corrido pela squad (ver [Segurança](#segurança)).
- **o Office mostra uma faixa «config inválida».** O `office.yaml` tem um erro; o Office usa a config de exemplo até o
  corrigires. `python3 ~/squad-office-lite/officecfg.py validar ~/office-lite/office.yaml` diz o erro (a linha, nos
  erros de sintaxe; o campo, nos outros).

### Backups

O que guardar:
- `~/office-lite/` inteira: `office.yaml`, `.env` (hash da palavra-passe e segredo do proxy), `claude.env`,
  `runner.env` e `dados/` (tarefas, cartões, decisões, filas, Biblioteca e `push/`, com as chaves e as subscrições
  das notificações; sem `push/` todos os telemóveis têm de as ligar de novo). Se mudaste `raizes.dados`, guarda
  também essa pasta;
- com o Caddy, o volume do Docker `office-lite_caddy_data` (certificados e chave da conta do Let's Encrypt; sem ele o
  Caddy pede certificados novos, o que funciona mas tem limites de pedidos).

`~/squad-office-lite` é só código (o `get.sh` volta a pô-lo) e os projectos em `~/projectos` estão no GitHub.

```bash
umask 077                                       # a cópia tem segredos: só tu a lês
systemctl --user stop office-runner.timer       # sem passagens novas durante a cópia
tar -czf ~/office-lite-$(date +%F).tar.gz -C ~ office-lite
docker run --rm -v office-lite_caddy_data:/d:ro alpine tar -czf - -C /d . > ~/caddy_data-$(date +%F).tar.gz
systemctl --user start office-runner.timer
```
Leva os dois ficheiros para fora da VPS (ex.: `scp` para o teu computador). Para repor numa VPS nova: instala o
Office, pára o runner e o compose (`docker compose -f ~/office-lite/docker-compose.yml down`), extrai a cópia
(`tar -xzf office-lite-<data>.tar.gz -C ~`), repõe o volume
(`docker run --rm -i -v office-lite_caddy_data:/d alpine tar -xzf - -C /d < caddy_data-<data>.tar.gz`) e corre
outra vez `./install.sh` (não pergunta o que já existe).

### Desinstalar

```bash
systemctl --user disable --now office-runner.timer
rm ~/.config/systemd/user/office-runner.service ~/.config/systemd/user/office-runner.timer
systemctl --user daemon-reload
docker compose -f ~/office-lite/docker-compose.yml down --rmi local   # contentores e a imagem do Office
rm -rf ~/squad-office-lite ~/squad-office-lite.anterior-*
```
Isto não apaga os teus dados. **Só se os quiseres perder de vez** (faz antes o backup, acima): os certificados do
Caddy (volume) e depois config, credenciais e dados:
```bash
docker volume rm office-lite_caddy_data office-lite_caddy_config
rm -rf ~/office-lite
```
Se houver tarefas a correr, pára-as antes (`office_runner.py parar <id>`). Ficam os projectos em `~/projectos` (com
os worktrees das tarefas em `.worktrees/`), o `claude`, o `gh` e o Docker. Se não usas o *linger* para mais nada:
`sudo loginctl disable-linger $USER`. Revoga também o token do GitHub e a chave de API do Claude que criaste só para o
Office.

## No teu PC (Windows, macOS, Linux) com Docker Desktop

Sem VPS: o Office, o Caddy (que pede a palavra-passe) e o runner correm em contentores no Docker Desktop do teu PC. Não
instalas o `claude`, o `gh`, o `git` nem o Python: vêm na imagem do runner. O Office abre em `http://localhost:8080`,
só neste PC. A squad só trabalha enquanto o PC está ligado e o Docker Desktop aberto (ver
[Limitações do modo Docker](#limitações-do-modo-docker)).

**Precisas de:**
- o **Docker Desktop** instalado e aberto, com o Docker Compose **2.23.1 ou mais recente** (vem com o Docker Desktop;
  confirmas no passo 1). Requisitos segundo as páginas oficiais (consultadas a 8/11/2026):
  - **Windows** ([página](https://docs.docker.com/desktop/setup/install/windows-install/)): Windows 11 23H2 (build
    22631) ou Windows 10 22H2 (build 19045) ou mais recentes; WSL 2 (versão 2.1.5 ou mais recente); 8 GB de memória;
    virtualização ligada na BIOS/UEFI. **Windows Home:** a lista de requisitos da página (consultada a 9/11/2026) só
    nomeia as edições Pro, Enterprise e Education, mas a mesma página diz que as edições Home e Education correm
    contentores Linux (só os contentores Windows pedem Pro ou Enterprise). O Lite só usa contentores Linux, por isso
    deve funcionar no Home com o WSL 2; ainda não o confirmámos: se o experimentares, conta-nos (ver
    [Comunidade](#comunidade));
  - **macOS** ([página](https://docs.docker.com/desktop/setup/install/mac-install/)): a versão actual do macOS ou
    uma das duas anteriores, Apple Silicon ou Intel; 4 GB de memória no mínimo;
  - **Linux** ([página](https://docs.docker.com/desktop/setup/install/linux/)): a da tua distribuição;
  - o Claude Code pede **4 GB ou mais** de memória;
- que a [licença do Docker Desktop](#limitações-do-modo-docker) cubra o teu uso (é grátis para uso pessoal,
  educação, open source não comercial e empresas pequenas);
- uma credencial do Claude: uma **chave de API** (recomendada) ou o **token da subscrição** (Pro/Max; ver
  [Token da subscrição no PC](#token-da-subscrição-no-pc));
- um **token do GitHub** *fine-grained* só para os repositórios do Office (ver [Token do GitHub](#token-do-github));
  sem ele a squad trabalha, mas não abre PRs;
- um **nome e e-mail para os commits** da squad (o `configurar` pergunta-os).

**Passos:** abre o **PowerShell** (Windows) ou o **Terminal** (macOS, Linux) e corre os comandos por esta ordem.

1. **Instala o Docker Desktop** pela página oficial do teu sistema (acima) e abre-o. No Windows, o instalador liga o
   WSL 2 e pode pedir para reiniciar. Confirma a versão do Compose (2.23.1 ou mais recente):
   ```
   docker compose version
   ```
2. **Cria uma pasta para o Office e entra nela.** Aqui ficam o `compose.yaml` e, por omissão, a pasta `projectos`
   com os repositórios que a squad pode alterar. Corre todos os comandos seguintes dentro desta pasta.
   No PowerShell (fica em `C:\Users\<nome>\office`):
   ```powershell
   mkdir $HOME\office
   cd $HOME\office
   ```
   No Terminal (no macOS fica em `/Users/<nome>/office`):
   ```bash
   mkdir -p ~/office && cd ~/office
   ```
3. **Descarrega o `compose.yaml`** da versão 0.7.2. As imagens do Office e do runner vêm fixadas por digest: o que
   corre é sempre o que foi publicado com esta versão.
   No PowerShell (é `curl.exe`, não `curl`):
   ```powershell
   curl.exe -fsSLO https://github.com/MozThinker/squad-office-lite/releases/download/v0.7.2/compose.yaml
   ```
   No Terminal:
   ```bash
   curl -fsSLO https://github.com/MozThinker/squad-office-lite/releases/download/v0.7.2/compose.yaml
   ```
   Também o podes descarregar pelo browser, na página da release `v0.7.2`, e guardá-lo nesta pasta com o nome
   `compose.yaml`. Para mudar a porta ou a pasta dos projectos, ver
   [Mudar a porta, o endereço ou a pasta dos projectos](#mudar-a-porta-o-endereço-ou-a-pasta-dos-projectos) (opcional).
   **No Linux**, cria já o `.env` com o teu utilizador e grupo, antes do passo 4, para os ficheiros dos projectos
   ficarem teus:
   ```bash
   printf 'OFFICE_UID=%s\nOFFICE_GID=%s\n' "$(id -u)" "$(id -g)" >> .env
   ```
4. **Configura:**
   ```
   docker compose run --rm configurar
   ```
   Da primeira vez descarrega as imagens (umas centenas de MB). Pergunta, por esta ordem e só o que ainda falta:
   - o utilizador e a palavra-passe do Office (12 ou mais caracteres; não aparece no ecrã; repetes-a, até 3 vezes);
   - os projectos: lista os repositórios git da pasta `projectos` e escolhes por número (Enter = todos); se não houver
     nenhum, oferece criar o projecto `exemplo`;
   - o nome e o e-mail para os commits da squad;
   - a credencial do Claude (ver [Token da subscrição no PC](#token-da-subscrição-no-pc)):
     ```
       1) chave de API (recomendada; paga por uso)
       2) token da subscrição (geras tu com o claude setup-token e colas aqui)
       3) agora não
     ```
   - o token do GitHub (não aparece no ecrã; Enter = agora não).

   Guarda tudo em volumes do Docker, não em ficheiros soltos no teu PC: a palavra-passe só como hash bcrypt (volume
   `proxy`, que o runner não vê), a credencial do Claude no volume `segredos` (só o runner a lê) e a sessão do `gh` na
   casa do runner (volume `runner-home`). Os segredos nunca aparecem no ecrã. No fim mostra os próximos passos.
   Correr outra vez não pergunta o que já existe.
5. **Arranca:**
   ```
   docker compose up -d
   ```
6. **Abre <http://localhost:8080>** e entra com o utilizador e a palavra-passe que escolheste. Até à primeira tarefa
   entregue, o escritório mostra «Primeiros passos», como na VPS, com os comandos `docker compose …` que corrigem
   cada ✗. Se o browser não conseguir ligar, provavelmente correste o `up -d` antes do `configurar`: o Caddy só
   arranca depois de haver palavra-passe. Corre o `configurar` e depois `docker compose restart office caddy`.
7. **Lança a primeira tarefa**, como no passo 5 da [Instalação](#instalação): no `▦ Quadro`, um cartão no projecto
   `exemplo`, arrastado para «Em curso», e «Lançar». O `exemplo` não tem remoto no GitHub: a squad trabalha num
   branch e acaba sem PR («Terminou sem PR»). Os PRs aparecem nos teus projectos.

**Para os teus projectos:** a pasta `projectos` (ou a de `OFFICE_PROJECTOS`) é a única pasta do PC que a squad vê.
Põe lá cada repositório. Sem `git` no PC, clona com o `gh` do runner (depois de configurares o token do GitHub) e
escolhe de novo os projectos:
```
docker compose run --rm runner gh repo clone <conta>/<repositório> /projectos/<repositório>
docker compose run --rm configurar --projectos
docker compose restart office
```
O `--projectos` só troca a lista `projectos` do `office.yaml`. O runner lê a config a cada minuto; o Office só no
arranque (daí o `restart office`).

### Token da subscrição no PC

Com a opção 2 do `configurar`, és tu que geras o token e o colas; o programa nunca o vai buscar por ti, nunca corre o
`claude setup-token` e nunca lê o login do `claude`. Antes de o pedir, o `configurar` explica o que é, onde fica e o
risco:
1. deixa o `configurar` à espera e abre **outra** janela do PowerShell ou do Terminal, na mesma pasta;
2. corre o `claude` da imagem do runner:
   ```
   docker compose run --rm runner claude setup-token
   ```
   Abre o link que ele mostra no browser, confirma com a tua conta e copia a linha que começa por
   `sk-ant-oat01-` (ou `sk-ant-oat02-`)
   (não o código que o browser mostra);
3. volta à primeira janela e cola-a (não aparece no ecrã).

Fica numa linha do `claude.env` do volume `segredos` (modo 0600), que só o runner lê; o Office nunca o vê. Como na
VPS, o token vai no ambiente do `claude` enquanto corre uma tarefa: um programa que a squad corra pode lê-lo. Se
suspeitares, revoga-o em claude.ai e cola outro com `docker compose run --rm configurar --credenciais`. Usa os
limites da tua subscrição.

### Mudar a porta, o endereço ou a pasta dos projectos

Sem `.env` valem as omissões. Para mudar, descarrega o `env.example` da release para um `.env` na pasta do
`compose.yaml`, tira o `#` das linhas que queres mudar e corre `docker compose up -d` (no Linux já tens um `.env` do
passo 3: não o substituas, acrescenta-lhe as linhas):
```powershell
curl.exe -fsSLo .env https://github.com/MozThinker/squad-office-lite/releases/download/v0.7.2/env.example
```
(no Terminal, `curl` em vez de `curl.exe`). O anexo chama-se `env.example` porque o GitHub muda o nome dos anexos que
começam por ponto.

| variável | o quê (omissão) |
|---|---|
| `OFFICE_PORTA` | porta do Office no PC (`8080`); muda-a se a 8080 estiver ocupada: `OFFICE_PORTA=8081` ⇒ `http://localhost:8081` |
| `OFFICE_ENDERECO` | onde o Office escuta (`127.0.0.1`, só este PC). `0.0.0.0` abre-o aos outros aparelhos da rede local (ex.: o telemóvel), **em HTTP**: a palavra-passe passa sem cifra; só numa rede em que confias |
| `OFFICE_PROJECTOS` | pasta dos projectos (`./projectos`, relativa à pasta do `compose.yaml`, ou absoluta). No Windows com barras para a frente: `OFFICE_PROJECTOS=C:/Users/<nome>/projectos`. No macOS, só pastas dentro de `/Users`, `/Volumes`, `/private`, `/tmp` ou `/var/folders` (as que o Docker Desktop partilha por omissão) |
| `OFFICE_UID` / `OFFICE_GID` | utilizador e grupo dos contentores `office` e `runner` (`10001`). No Windows e no macOS deixa a omissão; no Linux, os teus (`id -u`, `id -g`) |

Se mudares a pasta dos projectos, põe lá os repositórios e corre `docker compose run --rm configurar --projectos`.
Escolhe `OFFICE_UID`/`OFFICE_GID` antes do primeiro `configurar`: mudá-los depois deixa os ficheiros já criados nos
volumes com o dono antigo. Os volumes são montados com `nocopy` (o Docker não lhes copia nada da imagem): as pastas
de cada volume nascem do root e é o `configurar` que lhes dá o teu `OFFICE_UID`/`OFFICE_GID`. Por isso o runner só
trabalha depois do `configurar`; se o `doctor` mostrar `✗ pastas de dados graváveis…`, corre-o de novo com o mesmo
`.env`.

### Editar o `office.yaml` e pôr ficheiros na Biblioteca

O `office.yaml` vive no volume `config`, que o Office e o runner só lêem (a squad não o consegue alterar). A
palavra-passe, as credenciais e os projectos mudam-se com o `configurar` (`--palavra-passe`, `--credenciais`, `--gh`,
`--projectos`). Para o resto (marca, fuso, `runner.ferramentas`, ver [Referência](#officeyaml)), copia-o para o PC,
edita-o num editor de texto simples (Bloco de Notas, TextEdit em texto simples) e devolve-o validado:
```
docker compose cp office:/config/office.yaml office.yaml
docker compose run --rm -v ./office.yaml:/novo/office.yaml:ro configurar --office-yaml /novo/office.yaml
docker compose restart office
```
O primeiro comando copia-o para a pasta do `compose.yaml`; edita-o antes do segundo. O segundo lê-o directamente da
tua pasta (nunca de um volume onde a squad escreve), já sem privilégios de root, e só o põe no lugar se for válido
(senão mostra o erro e o antigo fica). No Linux, o ficheiro tem de ser legível pelo uid do contentor
(`chmod 644 office.yaml`, ou `OFFICE_UID` igual ao teu). Não mudes as `raizes`: no modo Docker são caminhos do contentor
(`/dados`, `/projectos`, `/home/office/.claude/projects`).

**Biblioteca:** copia ficheiros (ou uma pasta, que é um lote) para a pasta da fonte, dentro do runner (com o
`office.example.yaml`, a fonte «Material» é a pasta `material`):
```
docker compose cp relatorio.pdf runner:/dados/biblioteca/material/
```
Aparecem no `▤` sem reiniciar nada.

### Diagnóstico, parar tarefas e reiniciar

```
docker compose exec runner doctor
```
Uma linha por verificação (`office.yaml`, `claude` e a versão, credencial do Claude só pelo formato e o modo, sessão
do `gh`, cada projecto na pasta de projectos como repositório git gravável, as pastas de dados graváveis pelo uid do
runner, o ciclo do runner a dar sinal há menos de 3 min, a versão): `✓` ou `✗ … → <comando que corrige>`, sempre um `docker compose …`. A última linha lembra que as
tarefas só correm com o PC ligado e o Docker Desktop aberto. Os registos do runner: `docker compose logs runner`.

- **parar uma tarefa:** `docker compose exec runner parar <id da tarefa>` (os ids:
  `docker compose exec runner ls /dados/tasks`). Igual ao `parar` da VPS: fecha-a em «erro» e nunca é retomada.
- **trocar a palavra-passe:** `docker compose run --rm configurar --palavra-passe` e `docker compose restart office
  caddy` (o Caddy só lê a palavra-passe ao arrancar).
- **trocar a credencial do Claude ou o token do GitHub:** `docker compose run --rm configurar --credenciais` ou
  `… --gh`. As tarefas seguintes já os usam.
- **desligar o PC, fechar o Docker Desktop ou `docker compose restart runner`** mata as tarefas em curso. Quando o
  runner volta, retoma-as (até 2 vezes por tarefa) uns 5 minutos depois. Para parar tudo: `docker compose stop`; para
  voltar: `docker compose up -d`.

### Actualizar no PC

Descarrega o `compose.yaml` da versão nova (o comando do passo 3, com a versão nova no endereço) por cima do antigo
e corre:
```
docker compose pull
docker compose up -d
```
(ou numa só linha, também no PowerShell do Windows: `docker compose pull; docker compose up -d`). O `.env` e os volumes (config, credenciais, dados) ficam como estão. Vê o que mudou no
`CHANGELOG.md`. **Da 0.1.x para a 0.2.0** corre uma vez `docker compose run --rm configurar` depois do `up -d`: o
volume novo `arquivo-fila` nasce do root e só o `configurar` lhe dá o dono certo (até lá «Arquivar» responde
«fila do arquivo indisponível» e o runner escreve no log que a fila está insegura). **Da 0.3.x para a 0.4.0**, o
mesmo para os volumes novos `agentes`, `agentes-rascunhos` e `agentes-fila` (ver [Squads e agentes](#squads-e-agentes)).

### Desinstalar do PC

Na pasta do `compose.yaml`:
```
docker compose down
```
pára e apaga os contentores; os dados ficam nos volumes (voltas com `docker compose up -d`). **Só se os quiseres
perder de vez** (config, palavra-passe, credencial do Claude, sessão do `gh`, tarefas, cartões e Biblioteca):
```
docker compose down -v --rmi all
```
apaga também os volumes e as imagens. Sem volta. Ficam a pasta `projectos` (com os worktrees das tarefas em
`.worktrees/`) e o Docker Desktop. Revoga também o token do GitHub e a credencial do Claude que criaste só para o
Office.

### Limitações do modo Docker

- **PC ligado e Docker Desktop aberto:** com o PC desligado ou em suspensão, nada corre (as tarefas a meio são
  retomadas depois, até 2 vezes). Quando o Docker Desktop abre, os contentores voltam sozinhos, salvo se os paraste
  com `docker compose stop`.
- **Sem domínio, HTTPS, notificações no telemóvel nem Telegram:** só na VPS. O Office fica em HTTP no próprio PC
  (com `OFFICE_ENDERECO=0.0.0.0`, também na rede local, sem cifra).
- **Licença do Docker Desktop:** é grátis para uso pessoal, educação, projectos open source não comerciais e
  empresas com menos de 250 pessoas **e** menos de 10 milhões de USD de receita anual (as duas condições); fora
  disso precisa de uma subscrição paga da Docker
  ([Docker Desktop license agreement](https://docs.docker.com/subscription/desktop-license/), consultada a
  8/11/2026). Confirma-o antes de o usares no trabalho.
- **Sem o sandbox do Claude Code:** num contentor sem privilégios, os comandos do sandbox do Claude Code falham (erro
  do `bwrap`), salvo num modo mais fraco (`enableWeakerNestedSandbox`) ([Sandboxing](https://code.claude.com/docs/en/sandboxing),
  consultada a 8/11/2026); a imagem do runner não o instala. O isolamento é o próprio contentor, como no contentor de
  referência da Anthropic, cuja página avisa que, com as verificações desligadas, o contentor não impede um projecto
  malicioso de levar o que estiver acessível lá dentro, incluindo as credenciais do Claude Code, e recomenda não
  montar o `~/.ssh` nem credenciais de cloud
  ([Development containers](https://code.claude.com/docs/en/devcontainer), consultada a 8/11/2026). Ver
  [Segurança](#segurança).
- **Windows:** os projectos numa pasta do `C:` funcionam, mas são mais lentos do que no sistema de ficheiros do WSL
  ([boas práticas do WSL](https://docs.docker.com/desktop/features/wsl/best-practices/), consultada a 8/11/2026).
- **Junto do modo VPS:** o projecto do compose do PC chama-se `office-lite-pc` (contentores e volumes
  `office-lite-pc-…`/`office-lite-pc_…`) e o da VPS `office-lite`; podem coexistir no mesmo Linux (a VPS usa as
  portas 80/443, o PC `127.0.0.1:8080`).
- **Testes:** os testes automáticos do modo Docker correm só em Linux (amd64); Windows, macOS e arm64 são
  verificados à mão.
- Ainda sem backups nem passagem de dados entre o PC e uma VPS.

## Squads e agentes

No ⚙ (Definições), «Abrir «Squads e agentes»» mostra, por squad, os agentes (nome, descrição, modelo, skills), as
skills disponíveis e o modelo da sessão principal. Tudo o que fazes nesta vista é um **pedido**: o Office só o põe numa
fila e quem escreve os ficheiros é o runner, na passagem seguinte (até 1 min). Em «Pedidos» vês cada um (pendente,
feito ou erro com o motivo); a vista actualiza-se sozinha. Nada disto mexe nos projectos nem no `office.yaml`.

Os agentes vivem em `<dados>/agentes/<squad>/agents/<nome>.md` (subagentes do Claude Code, com frontmatter), as
skills em `<dados>/agentes/<squad>/skills/<skill>/SKILL.md` e as instruções da squad (opcionais) em
`<dados>/agentes/<squad>/CLAUDE.md`. Quando o runner prepara uma tarefa da squad, e de novo na retoma, copia-os para o
worktree, fora dos commits (ver [Fila dos agentes](#fila-dos-agentes-adr-017-a-019)). As skills pões tu nessa pasta (no
modo Docker, com `docker compose cp` para `runner:/dados/agentes/<squad>/skills/`, como na Biblioteca); o Office não
instala skills de fora.

**Mudar o modelo ou as skills:** «Mudar modelo ou skills» num agente. Modelos: `inherit`, `sonnet`, `opus`, `haiku`
ou «sem campo» (usa o da sessão); outros nomes só editando o ficheiro. Skills: só as da squad. Antes de passares para
um modelo mais caro (`haiku` < `sonnet` < `opus`), a vista avisa. O runner confirma que o ficheiro ainda é o que viste
(senão «o agente mudou depois de ser visto» e nada muda), muda só a linha `model:` ou o bloco `skills:` e guarda o
anterior em `<nome>.md.bak-AAAAMMDD-HHMM`. **Vale na próxima tarefa** da squad (ou na retoma de uma interrompida),
depois dessa passagem: uma tarefa já a correr fica com a cópia que recebeu. O modelo do lead não se muda aqui: o lead
é a sessão principal e usa `squads[].modelo` do `office.yaml` (senão `runner.modelo`, senão a omissão do `claude`).

**Criar um agente por descrição:** «Criar agente por descrição», com um nome e o que deve fazer.
1. **Rascunho:** o runner pede ao `claude` um `.md` de agente (sem ferramentas, 1 turno, até 0,50 USD). Normaliza-o
   (`name` = o nome pedido; só `name`, `description`, `tools`, `model`, `skills` e `permissionMode`; skills que a squad
   não tem saem; `bypassPermissions` é recusado) e põe-no em «Agentes por activar», nunca em `agents/`.
2. **Editar:** abres o ficheiro inteiro, mudas e guardas. Cada versão guardada tem de ser ensaiada de novo.
3. **Ensaio só de leitura:** escolhes um projecto e o que pedir. O runner clona o projecto (`--depth 1`, sem remotos)
   numa pasta temporária, põe lá o candidato e os agentes e skills da squad e corre `claude --agent <nome>` (o candidato
   vai inline por `--agents <ficheiro>`, com `--setting-sources user`: nada do `.claude/` do projecto carrega) só com
   `Read`, `Grep` e `Glob` (até 8 turnos, 2 USD e 10 min). A pasta apaga-se sempre. O relatório (com segredos tapados),
   o custo e as ferramentas não ensaiadas aparecem no candidato.
4. **Activar:** só com um ensaio ok da versão actual. O `.md` passa para `agents/` (nunca por cima de um agente com o
   mesmo nome). «Descartar» apaga o candidato.

**O que o ensaio não ensaia:** as ferramentas além de `Read`, `Grep` e `Glob` (`Bash`, `Edit`, `Write`, `WebFetch`…;
a vista lista as que o agente pede), escrita, git e PRs, servidores MCP, as permissões e o `runner.ferramentas` de uma
tarefa a sério, nem mais de 8 turnos. Um ensaio ok diz que o agente lê o projecto e responde ao que pediste, não que
faz bem uma tarefa com escrita.

**Remover:** «Remover agente» move o `.md` para `agents/.removidos/<nome>.md.bak-AAAAMMDD-HHMM` (para o repor, move-o
de volta à mão). O lead não se remove.

**Squad a partir de um modelo:** «Nova squad a partir de um modelo», com um dos 4 modelos genéricos (Desenvolvimento,
Investigação, Observação, Conteúdo; em `modelos/squads/`), um id e a missão. O runner pede ao `claude` (como no
rascunho de agente, até 0,50 USD) que adapte a missão e as descrições e instruções dos agentes; nomes, ferramentas,
modelos e permissões vêm sempre do modelo (os 4 só lêem: `Read`, `Grep`, `Glob`, `Agent`, `WebSearch`, `WebFetch`).
O rascunho aparece na squad: «Criar squad» ou «Descartar rascunho». Criar grava `<dados>/agentes/<id>/` (`CLAUDE.md`
e `agents/`), tudo ou nada, e regista a squad em `<dados>/agentes/squads.json`.
- Id de uma squad do `office.yaml` ainda sem agentes: o modelo povoa essa squad.
- Id novo: a vista mostra um bloco para colar na lista `squads:` do `office.yaml` («Copiar bloco»), por exemplo
  ```
    - id: pesquisa
      nome: "Pesquisa"
      lead: lider
  ```
  O runner nunca escreve o `office.yaml`: na VPS edita `~/office-lite/office.yaml`; no modo Docker, ver
  [Editar o `office.yaml`](#editar-o-officeyaml-e-pôr-ficheiros-na-biblioteca). Sem o bloco, a squad não é lançável
  nem tem rotinas.
- «Ensaiar o lead» ensaia-o como acima. Nas squads criadas por modelo, as rotinas só correm com um ensaio ok do lead
  actual.
- «Desactivar squad» (só as criadas por modelo): sai do registo, as rotinas dela são canceladas e `agents/` passa a
  `agents.bak-AAAAMMDD-HHMM`; nada se apaga. O bloco do `office.yaml` tiras tu.

**Rotinas:** «Pedir uma rotina» (squads do `office.yaml` com `formato: worktree` e o modo `task`): projecto, hora
`HH:MM`, dias da semana, instruções (1–2000 caracteres), tecto por execução (0.10–5.00 USD) e máximo de turnos (1–30);
até 5 por squad. O runner cria o pedido `rotina-<squad>-<id>.md` nas **Aprovações**, com a definição exacta. **A
rotina só corre depois de aprovares a linha `R1`**; recusada, nunca corre; com a definição do `.md` mexida, também
não. Aprovada, corre uma vez em cada dia marcado, na primeira passagem a partir da hora (no `fuso`), como tarefa `task`
da squad (o 1.º dos `tipos`), com os agentes copiados e o tecto e os turnos dela. Conta no `tecto_diario` e espera pelo
`paralelo`. Com o runner parado até ao fim do dia, esse dia salta.
- **Pausa:** 3 execuções seguidas em «erro» (ou que nem chegaram a arrancar) põem-na `pausada` (aviso no Telegram, se
  o tiveres). «Terminou sem PR» não conta como falha.
- «Retomar» (só pausadas) volta a `aprovada`, com o contador a zero. «Cancelar rotina» é para sempre: pedir de novo é
  uma aprovação nova.

**Custos:** rascunhos e ensaios gastam a credencial do Claude das tarefas. Tecto por chamada: 0,50 USD por rascunho e
2 USD por ensaio (um ensaio que passe dos 2 USD fica em erro). **Tecto diário de IA: 10 USD** (fixo, no `fuso`), somado
em `<dados>/runner/agentes-ia.jsonl`; uma chamada sem custo conhecido conta pelo seu tecto. Acima dele o pedido fica
com «tecto diário de IA atingido»; os pedidos sem IA seguem. Só 1 rascunho ou ensaio por passagem (os outros esperam)
e um ensaio pode atrasar a passagem até 10 min. Os valores são as estimativas do próprio `claude`; com o token da
subscrição gastam os limites dela. As rotinas são tarefas normais: o tecto delas vale por arranque (com 2 retomas, até
3×). Mudar modelo e skills, activar e remover não gastam nada.

**Modo Docker:** há três volumes novos (`agentes`, `agentes-rascunhos`, `agentes-fila`). Numa instalação anterior à
0.4.0 nascem do root no `docker compose up -d`: corre uma vez `docker compose run --rm configurar`, que lhes dá o teu
`OFFICE_UID`/`OFFICE_GID`. Até lá a vista diz «A fila dos agentes está indisponível: corre o `configurar` uma vez (modo
Docker)» e não aceita pedidos. Na VPS, o `get.sh` (ou `./install.sh`) cria as pastas novas e gera o compose com elas.

**Squad por conversa e modelos de negócio (0.5.0):** em «+ Squad», descreve por palavras o que a squad deve fazer.
A IA faz até 3 rondas de perguntas (1–3 cada) e propõe um modelo e a missão, ou recusa com o motivo; sem ferramentas,
até 0,15 USD por volta e **1,00 USD por conversa** (conta para o tecto diário de 10 USD); uma conversa de cada vez, e
uma conversa parada há 24 h é apagada. A proposta aparece como rascunho: «Criar squad» ou «Descartar». Há dois modelos
novos em `modelos/squads/`: `atendimento` (triagem, redactor, revisor, responsável) e `comercial` (comercial,
pesquisador, qualificador; precisa de `entrada/perfil-cliente-ideal.md`). **Squads de negócio só leem:** o runner
ignora `runner.permission_mode` e `runner.ferramentas` nelas e corre-as só com `Read`, `Grep`, `Glob` e `Agent`
(`WebSearch` só no `comercial`), sem `Bash`, `Edit`, `Write`, `WebFetch` nem MCP. Não há chaves novas no `office.yaml`.

**Acções aprovadas:** estas squads podem *propor* acções (rascunho de e-mail, linha numa folha CSV, aviso no Telegram,
e, se o ligares, enviar uma resposta). Cada uma aparece nas Aprovações e só é executada se a aprovares, uma a uma, por
um serviço `accoes` com outro utilizador do sistema e as credenciais só dele. Como ligar (Docker e VPS), formato do
`accoes.json` e do `accoes.env`, retenção, dados pessoais e o risco residual: [ACCOES.md](ACCOES.md).

**Chave de API para squads de negócio:** tratam mensagens de terceiros e correm sem ninguém ao teclado, o que é uso
comercial automático: usa uma chave de API da Anthropic (`ANTHROPIC_API_KEY` no `claude.env`), não o token de um plano
de consumidor. O `doctor` avisa se for o caso.

**Modo Docker:** o serviço `accoes` (imagem do runner, outro uid: `ACCOES_UID`/`ACCOES_GID` no `.env`, omissão 10002,
nunca igual ao `OFFICE_UID`) e três volumes novos (`accoes-segredos`, `accoes-estado`, `accoes-entrada`; na 0.5.1 um
quarto, `accoes-saude`, o único que o office monta, só de leitura) vêm no compose gerado. **VPS:**
`sudo ./instalar-accoes.sh --dados <dados>` instala-o como utilizador de sistema `office-accoes` e timer systemd; o
`install.sh` não muda e continua sem `sudo`.

---

## Referência

### `office.yaml`

`~/office-lite/office.yaml` (0600) é a única config. O instalador cria-o a partir de `office.example.yaml` só se não
existir. O Office lê-o no arranque (com erro: usa o exemplo e mostra um aviso); o runner e o instalador recusam uma
config inválida. Validar: `python3 officecfg.py validar FICH`.

**Subconjunto de YAML aceite** (lido por `officecfg.py`, sem dependências; o resto dá erro com o número da linha):
indentação só com espaços, em múltiplos de 2 (tabs = erro); comentários `#` numa linha própria ou depois de um valor;
`chave: valor` com chaves em minúsculas (`[a-z][a-z0-9_-]*`), sem chaves repetidas nem desconhecidas; listas
`- valor` ou `- chave: valor` (as chaves seguintes alinhadas); listas numa linha só de valores simples (`[feat, fix]`);
valores `"…"`, `'…'`, simples, inteiros e `true`/`false`. **Não há:** âncoras, tags, `|`/`>`, `{…}`, `null`/`~`,
valores em várias linhas, vários documentos (`---`). `~/x` é texto (expandido para a casa do utilizador nas raízes).
Caracteres invisíveis (categorias Unicode `Cf`, `Co`, `Cs`, salvo o ZWJ dos emojis) são recusados em chaves e valores;
as mensagens de erro nunca repetem o valor recusado.

| chave | o quê (omissão) |
|---|---|
| `versao` | só `1` |
| `marca` | nome no título e no topo, 1–40 («Squad Office») |
| `utilizador.nome` / `.contacto` | o teu nome (coluna «À espera de …», decisões) / e-mail opcional para o Web Push |
| `fuso` | fuso IANA, ex. `Europe/Lisbon` (`UTC`); horas, totais do dia, tecto diário, ids das tarefas |
| `raizes.dados` | onde vivem os dados do Office (`~/office-lite/dados`) |
| `raizes.projectos` | onde estão os repositórios (`~/projectos`) |
| `raizes.claude_projects` | sessões do Claude Code (`~/.claude/projects`) |
| `squads[]` | 1–6: `id`, `nome`, `lead` (papel do líder, `tech-lead`), `personagem`, `formato` `worktree` (lançável, omissão) ou `sessao` (só acompanhada); `tipos` (`[feat, fix]`) e `modos` (`[goal, task]`) só em `worktree` |
| `squads[].modelo` | opcional: modelo da sessão principal da squad (`--model`), mesmas regras de `runner.modelo` (letras, dígitos, `.`, `_`, `-`, até 64, sem `-` inicial); ganha ao `runner.modelo` nas tarefas e rotinas dessa squad e nos rascunhos dela (ver [Squads e agentes](#squads-e-agentes)) |
| `squads[].vista` | opcional: desenho da sala da squad no ecrã, `cima` (vista 3/4, omissão) ou `frente` (o desenho antigo, de frente); outro valor é erro |
| `projectos[]` | 1–30: `id` (minúsculas), `nome`, `glifo` (1–2 caracteres, «◆»), `repo` (pasta em `raizes.projectos`, omissão = `id`) |
| `colunas` | rótulos de `ideias`, `a-fazer`, `em-curso`, `a-espera`, `feito` (chaves e ordem fixas), 1–30; sem `a-espera`: «À espera de <`utilizador.nome`>» (um valor vazio não valida) |
| `biblioteca[]` | 0–12 fontes: `id`, `rotulo`, `pasta` (relativa a `<dados>/biblioteca`), `media` (`false`), `tipo` opcional (`relatorios`, `estudos`, `planos`, `conhecimento`, `textos`); `arquivo_dias` opcional, 7–3650: o runner arquiva sozinho, no máximo 1× por dia, os itens da fonte sem alterações há mais de N dias (ADR-012; sem a chave nunca arquiva nada sem pedido; ver [Arquivo da Biblioteca](#arquivo-da-biblioteca-adr-011)) |
| `runner` | `tecto_diario` 1–100 (10), `paralelo` 1–4 (1), `rotacao_dias` 1–365 (14), `permission_mode` `dontAsk` (omissão), `auto`, `acceptEdits`, `default` ou `bypassPermissions`; `settings` (`""`, caminho absoluto de um JSON juntado às negações por omissão); `ferramentas` 0–100 regras para `--allowedTools` (`Nome` ou `Nome(regra)`, sem espaços nem vírgulas fora dos parênteses, sem `-` inicial; omissão: a lista em [Runner](#runner)); `max_usd` opcional, teto de custo em USD por arranque do `claude` (`--max-budget-usd`), número > 0 e ≤ 1000 com até 2 casas (`5`, `2.5`); `modelo` opcional, `--model` (alias como `sonnet` ou nome completo; letras, dígitos, `.`, `_`, `-`, até 64, sem `-` inicial). Sem as duas: nenhuma flag (o `claude` usa as suas omissões) |
| `conversa` | opcional, a Conversa (ADR-023): `ativa` (`false`; com `false` nada muda), `pasta` caminho absoluto sem `..`, até 200 caracteres (obrigatória com `ativa: true`; a do `instalar-conversa.sh`, ex. `/srv/office-conversa`), `site` nome DNS em minúsculas sem porta, até 253 caracteres (o endereço próprio da Conversa, ex. `conversa.exemplo.com`, com DNS para o servidor; obrigatório com `ativa: true` e `tls: caddy`; tem de ser outro que não o `--dominio`), `tls` `externo` (omissão: o TLS termina fora da `fabrica`, num túnel ou proxy teu à frente do socket do guardião; ver «Túnel» no CONVERSA.md) ou `caddy` (só por opção: o Caddy do Office serve o `site` com HTTPS; exige o `install.sh --dominio`, não serve com o Traefik; o TLS termina no Caddy da `fabrica` e quem a controle pode servir JS na origem da Conversa). As permissões e a voz são opções do `instalar-conversa.sh` e o nome do assistente muda-se na própria Conversa, nunca neste ficheiro. Com `ativa: true` o compose monta só `<pasta>/publico` no `office` e, com `tls: caddy`, `<pasta>/sock` e o `Caddyfile.conversa` no `caddy` (tudo só de leitura), e recusa ser gerado sem essas pastas |

Lançáveis = cada squad `worktree` × cada projecto.

### Pastas

```
~/squad-office-lite/            o repositório (código; o compose constrói a imagem daqui)
~/office-lite/                  instalação (install.sh --casa DIR para outra)
  office.yaml  .env  docker-compose.yml (gerado)
  claude.env                    credenciais do Claude (0600, só o runner as lê; nunca montado no contentor)
  runner.env                    opcional (0600): Telegram e, em alternativa ao claude.env, a credencial do Claude
  dados/                        raizes.dados
    tasks/<id>/                 uma tarefa: meta.json, heartbeat, task.md, claude.log, SPEC/PLAN/QA.md, parar
    tasks/inbox/                briefs soltos (*.md) → cartões em «A fazer»
    squads/<squad>/<id>/        metas das squads formato sessao
    decisoes/                   pedidos de aprovação (*.md)
    decisoes-fila/              decisões vindas do Office (JSON)
    quadro/cartoes.json         cartões manuais
    quadro-lancar/              pedidos de lançamento
    arquivo-fila/               pedidos de arquivar/repor vindos da Biblioteca (JSON)
    agentes/<squad>/            agentes (agents/<nome>.md), skills (skills/<skill>/SKILL.md) e CLAUDE.md da squad;
                                squads.json e rotinas.json (registos); só o runner lá escreve
    agentes-rascunhos/          candidatos, rascunhos de squads e ensaios; só o runner lá escreve
    agentes-fila/               pedidos da vista «Squads e agentes» (JSON)
    agentes-rascunhos/squads/<id>/conversa.json  conversa de montagem (só o runner escreve; apagada às 24 h)
    accoes-entrada/<squad>/     mensagens recebidas (mensagens/m<16 hex>.txt) e vista.json (sem segredos); só o
                                serviço accoes escreve (ver ACCOES.md)
    accoes-saude/saude.json     saúde da última passagem do serviço accoes (avisos, hora); só o serviço accoes
                                escreve; o office monta accoes-saude só de leitura e lê só este ficheiro
    decisoes/.accoes/           registo de cada pedido de acções (definições canónicas e sha); só o runner escreve
    push/                       chaves e subscrições Web Push (0700)
    biblioteca/<pasta>/         fontes da Biblioteca
    biblioteca/<pasta>/.arquivo/  o que se arquivou (mesmos caminhos) e o REGISTO.tsv; só o runner lá escreve
    runner/                     lock, histórico, logs, settings/, office.yaml.sha256, gh-verificado.json,
                                limpeza.json (tarefas vistas hoje e PRs fundidos) e
                                agentes-ia.jsonl (custos da IA dos agentes) do runner (só no host)
    runner-estado/estado.json   sinal do runner para o Office (sem segredos; ver Runner)
~/projectos/exemplo/            repositório de exemplo criado pelo instalador
```
No contentor, `tasks`, `claude_projects`, `squads`, `decisoes`, `biblioteca` e `runner-estado` são montadas só de
leitura, tal como `agentes` e `agentes-rascunhos`; o Office só
escreve em `decisoes-fila`, `quadro`, `quadro-lancar`, `push`, `arquivo-fila`, `agentes-fila` e nas miniaturas (num `tmpfs`). O contentor corre com o
uid/gid de quem instalou (`OFFICE_UID`/`OFFICE_GID` no `.env`), `read_only`, sem portas publicadas.

**No modo Docker** não há `~/office-lite` nem `~/squad-office-lite`: cada pasta de `dados/` é um volume do Docker com
o mesmo nome (`tasks`, `quadro`, `runner-estado`, …), o `office.yaml` fica no volume `config` (`/config`), o
`claude.env` no `segredos` (`/segredos`), o hash da palavra-passe e o segredo do proxy no `proxy` (`/proxy`) e a casa
do runner (sessão do `gh`, `~/.claude`) no `runner-home` (`/home/office`). No runner, os dados estão em `/dados/…` e os
projectos em `/projectos` (a pasta do PC). O `compose.yaml` diz o que cada contentor monta e se só lê.

### Runner

`runner/office_runner.py` corre no host (Python ≥ 3.10, só stdlib), uma passagem por minuto pelo timer systemd de
utilizador `office-runner.timer` (`systemctl --user …`, logs em `journalctl --user -u office-runner`). Precisa de
*linger* para correr sem sessão aberta. No modo Docker corre no contentor `runner` pelo `ciclo` (abaixo), com o mesmo
código; os comandos `ciclo`, `doctor`, `parar` e `configurar` existem na imagem (`docker compose exec runner doctor`).

```
office_runner.py --uma-vez [--config FICH]     uma passagem (omissão: $OFFICE_CONFIG ou ~/office-lite/office.yaml)
office_runner.py correr TASK_ID [--retomar]    interno: corre o claude numa tarefa já preparada
office_runner.py parar TASK_ID                 pára uma tarefa «a correr» (fecha em erro; nunca é retomada)
office_runner.py doctor                        diagnóstico: uma linha ✓/✗ por verificação, com o comando que corrige
office_runner.py ciclo [--intervalo S] [--passagens N]
                                               modo Docker: uma passagem a cada S segundos (60), sem fim ou N vezes
```
`correr`, `parar`, `doctor` e `ciclo` aceitam também `--config FICH`.
**`ciclo`** (o processo principal do contentor `runner`, com `init: true`): faz o mesmo que o timer, sem systemd. Em
cada volta relê e valida o `office.yaml` (inválido: escreve o erro e tenta na volta seguinte), corre uma passagem e
recolhe os `correr` que já acabaram (sem processos *zombie*). Uma excepção numa passagem vai para o registo
(`docker compose logs runner`) e o ciclo continua. Lê o `runner.env` da pasta dos segredos (`OFFICE_SEGREDOS_DIR`)
no arranque, como o `EnvironmentFile` da unit. `SIGTERM`/`SIGINT` (`docker compose stop`) acabam-no no fim da
passagem em curso; as tarefas a correr morrem com o contentor e são retomadas (até 2 vezes) uns 5 min depois do
arranque seguinte. No modo Docker o `doctor` não verifica *linger*, timer, Docker, DNS nem portas: verifica o
`office.yaml`, o `claude`, a credencial, o `gh`, cada projecto em `/projectos` (git e gravável) e se o `estado.json` tem
menos de 3 min.
Cada passagem (com lock, nunca duas ao mesmo tempo): grava o `estado.json` → confirma se o `office.yaml` mudou →
aplica decisões → retoma tarefas interrompidas (até 2 vezes) → trata a fila do Quadro → trata a fila do arquivo da
Biblioteca e o arquivo automático (ver [Arquivo da Biblioteca](#arquivo-da-biblioteca-adr-011)) → arquiva pedidos
antigos (de todas as filas) → rotinas aprovadas → fila dos agentes, com a acção de IA no fim (ver
[Fila dos agentes](#fila-dos-agentes-adr-017-a-019)) → limpeza das tarefas com PR fundido (abaixo). No log, o que é da
Biblioteca começa por «biblioteca:», o da fila dos agentes por «agentes:» e o da limpeza por «limpeza:».

**Limpeza das worktrees (ADR-025):** o runner vê cada tarefa parada uma vez por dia. «Parada» conta pelo que só o
runner escreve: heartbeat parado há mais de 5 min e nenhum `correr` da tarefa vivo (o estado da meta não chega). Com
o PR fundido (do mesmo repositório, não de um fork, e aberto depois do início da tarefa), sem alterações a ficheiros
seguidos, sem ficheiros novos por adicionar e com o HEAD local igual ou antecessor do último commit do PR (um squash
merge também conta), remove o worktree, o branch local e a transcrição da sessão (a pasta em
`raizes.claude_projects` com o nome do worktree; fica se tiver `memory/`), e a tarefa passa a `arquivada` (Feito, no
Quadro; a pasta `tasks/<id>/` fica; o estado anterior fica em `status_antes_arquivo` e, se era de concluída, a tarefa
continua a contar para a estimativa da barra de progresso e para as concluídas do dia). Ficheiros novos que não travam: pastas de dependências (`node_modules`, `.venv`,
`venv*` com `pyvenv.cfg`, `__pycache__`, `.pytest_cache`) e o que o runner copiou (agentes, mensagens, acções); os
ignorados pelo `.gitignore` saem com o worktree. PR aberto: fica. PR encerrado sem merge, sem PR (repositório sem
remoto, squads de negócio), alterações por commitar, outro ficheiro novo, commits que não estão no PR ou sem o estado
do runner da tarefa: fica, e se estiver parada há mais de 7 dias aparece numa linha diária «limpeza: … ficam por
limpar» no journal. O estado do PR vem do `gh` (no máximo 10 perguntas por passagem; as outras ficam para a seguinte).
Cada passo que falha dá uma linha «limpeza: …»; se o worktree não sair, não se apaga mais nada, e um passo que falhe
depois (branch, transcrição, meta) volta a ser tentado no dia seguinte. Falhas ou tarefas por limpar dão também uma
notificação resumida (Telegram), no máximo uma por dia. O estado do runner de uma tarefa (`runner/tarefas/<id>.json`)
não sai com a rotação enquanto o worktree existir.

**`estado.json`** (`<dados>/runner-estado/`, 0644, escrita atómica): o sinal do runner para o Office, que o lê só de
leitura e com ele desenha os «Primeiros passos» e a faixa «O runner não dá sinal desde HH:MM» (mais de 3 min sem
passagem). Só valores de uma lista conhecida, nunca segredos, caminhos nem a saída dos comandos:
```json
{"v": 1, "em": "2026-11-08T19:30:00+00:00", "versao": "0.4.0",
 "claude": "ok|falta", "credencial": "ok|falta|modo", "gh": "ok|sem sessão"}
```
`credencial` diz se há uma credencial válida (`claude.env`, `runner.env` ou o login do `claude`), sem a ler para fora
do runner; `modo` = ficheiro com permissões abertas. O `gh auth status` corre no máximo de 10 em 10 min (o último
valor fica em `<dados>/runner/gh-verificado.json`). Um `estado.json` inválido, maior que 4 KB ou que seja um symlink é
ignorado (o Office diz «O runner ainda não deu sinal»). O `/healthz` não muda.

**Lançar:** revalida o pedido contra a config; confirma o tecto diário (`tecto_diario`, no fuso da config) e o
`paralelo` (acima dele o pedido espera); cria `git worktree` em `<repo>/.worktrees/<task_id>` num branch
`<kind>/<slug>` a partir do ramo por omissão do `origin` (ou do actual, sem remoto); copia para lá os agentes da squad
(ver [Fila dos agentes](#fila-dos-agentes-adr-017-a-019)). A `meta.json` (com o `task.md`) é gravada logo a seguir
às validações, com o estado `a preparar` (Em curso no Quadro, sem selo), e passa a `a correr` quando o worktree e as
cópias estão prontos; se a preparação falhar a partir daí, fica em `erro` com o motivo, e uma preparação interrompida
(processo morto, ex.: reboot durante a cópia) fecha em `erro` na passagem seguinte. Depois
responde `{"task_id"}` e corre o `claude -p` destacado (log em `<dados>/runner/logs/<task_id>.log`, saída do claude em
`tasks/<id>/claude.log`; os segredos do `runner.env` chegam-lhe pelo stdin, ver
[Credenciais do Claude](#credenciais-do-claude)). O título e o brief vão só por ficheiro e stdin, delimitados como dados do utilizador. Limite
de 3 h (`task`) ou 8 h (`goal`). Estado final: `concluída`, `parcial (PR draft)`, `incompleta` ou `erro` (na
interface, `parcial (PR draft)` aparece como «PR aberto em rascunho» e `incompleta` como «Terminou sem PR»; nos dados,
na API e nas notificações os valores não mudam). No diálogo «Lançar», `feat`/`fix` aparecem como «funcionalidade
nova»/«correcção» e `task`/`goal` como «tarefa curta (até 3 h)»/«objectivo com plano (até 8 h)»; o pedido leva os
mesmos valores de sempre (contrato v1).

**Travões:**
- `runner.permission_mode`: `dontAsk` (omissão: o `claude -p` recusa sem perguntar tudo o que não estiver em
  `runner.ferramentas`), `auto` (o próprio `claude` decide o que é seguro; pode não existir na tua versão ou conta),
  `acceptEdits` (aceita edições de ficheiros; comandos fora de `ferramentas` são recusados), `default` (pede
  confirmação: sem humano, recusa), `bypassPermissions` (perigoso: tudo sem confirmação, só os proibidos e as
  negações travam).
- `runner.ferramentas` (`--allowedTools`), por omissão: `Read`, `Edit`, `Write`, `Glob`, `Grep`, `Agent`, `TodoWrite`,
  `TaskCreate`, `TaskGet`, `TaskList`, `TaskUpdate` (a lista de tarefas das versões recentes do `claude`),
  `Bash(git *)`, `Bash(gh pr create|view|checks|edit|list|ready *)`, `Bash(gh run *)` e `Bash(<cmd> *)` para
  `python`, `python3`, `pytest`, `uv`, `pip`, `npm`, `npx`, `node`, `pnpm`, `yarn`, `make`, `ruff`, `ls`, `wc`,
  `grep`, `diff`, `mkdir`, `touch`, `pwd`, `which`, `sort`. Chega para a squad ir até ao PR num projecto Python ou
  Node; para outro (ex.: `cargo`, `go`), acrescenta `Bash(cargo *)`. Ao pôr a chave substituis a lista toda; `[]` não
  passa `--allowedTools`. Desde a 0.1.2 a omissão não tem `WebSearch`, `WebFetch`, `Bash(cat *)`, `Bash(head *)`,
  `Bash(tail *)`, `Bash(cp *)`, `Bash(mv *)` nem `Bash(echo *)` (o Read, o Grep, o Write e o Edit fazem o mesmo);
  quem as quiser escreve a lista completa com elas.
- A lista não é um muro: autorizar `python3`, `npm`, `make` ou um script do projecto é autorizar um programa que faz
  tudo o que o teu utilizador pode fazer (ver [Segurança](#segurança)).
- **Negações por omissão** (sempre, em qualquer modo): o runner passa ao `claude` um `--settings` em JSON (num
  ficheiro 0600 em `<dados>/runner/settings/`, não no argv, apagado quando a tarefa fecha; os que ficarem saem com
  a rotação, `rotacao_dias` depois) com `permissions.deny`, que ganha ao `--allowedTools`:
  - leitura (`Read`) de `claude.env`, `runner.env` e `.env` da casa (`~/office-lite`), de qualquer `.env` e `.env.*`
    (também esconde o `.env.example` dos projectos), de `~/.config/gh/**`, `~/.ssh/**`,
    `~/.claude/.credentials.json`, `~/.git-credentials`, `~/.netrc`, `~/.docker/config.json`,
    `~/.config/systemd/**` e `/proc/**` (o ambiente dos outros processos);
  - escrita (`Edit`, que cobre o Write) desses três ficheiros da casa, do `office.yaml`, de `quadro-lancar/`,
    `decisoes-fila/`, `decisoes/`, `quadro/`, `runner/`, `runner-estado/`, `arquivo-fila/`, `agentes/`, `agentes-fila/` e
    `agentes-rascunhos/` dentro de `raizes.dados`, do código do Lite
    (`~/squad-office-lite/**`), do ficheiro de `runner.settings`, dos cinco de `~` acima (credenciais e
    `~/.config/systemd/**`) e do que o teu utilizador executa: `~/.claude/settings.json`,
    `~/.claude/settings.local.json`, `~/.bashrc`, `~/.profile`, `~/.bash_profile` e `~/.local/bin/**`;
  - `blockWritesOutsideWorkingDirectories: true`: o Write e o Edit só escrevem no worktree da tarefa e na pasta dela
    (`tasks/<id>/`). Só nas versões recentes do `claude`; as regras acima valem em todas.

  Os caminhos saem da tua config, não são fixos. Valem para as ferramentas do Claude Code e para os comandos de
  ficheiros que ele reconhece no Bash (`cat`, `head`, `tail`, `sed`, redirecções); **não** valem para um `grep -r`
  nem para o que corre dentro de `python3`, `npm`, `node`, `make` ou de um script.
- Sempre proibidos (`--disallowedTools`, ganham ao `--allowedTools`): `gh pr merge`, `gh pr close`,
  `gh repo delete`, `gh release`, `git push --force`/`-f`, `git push origin main`/`master`. São regras de texto sobre
  o início do comando: **não** apanham `git -C . push origin main`, `git push origin HEAD:main`, um `+refspec`
  (`git push origin +x:main`) nem `git -c … push`. A protecção a sério é no GitHub: no repositório de cada projecto,
  *Settings* → *Branches* (ou *Rules*), protege o ramo por omissão (exigir pull request, sem push directo nem
  force-push). O token *fine-grained* sem a permissão *Administration* não consegue desligar essa regra.
- «Marca-o pronto (`gh pr ready`)» só aparece no prompt se `gh pr ready` estiver autorizado (regra que o cubra em
  `ferramentas`, ou `auto`/`bypassPermissions`); senão a squad deixa o PR em rascunho.
- `runner.settings`: caminho absoluto para um `settings.json` do Claude Code (hooks, `permissions` próprias, sandbox).
  **Junta-se** às negações por omissão, não as substitui: as listas `deny`, `allow` e `ask` são concatenadas (as da
  base primeiro), as outras chaves ficam como as escreveste, e `blockWritesOutsideWorkingDirectories` fica sempre
  `true`. Ilegível, não regular, mais de 64 KB, JSON inválido ou `deny`/`allow`/`ask` que não sejam listas de textos
  ⇒ a tarefa fica em «erro» com «runner.settings inválido: <regra>» e o `claude` não arranca. Recomendado com `auto`.
- **Sandbox do Claude Code (opcional, recomendado):** isola o Bash e os programas que ele lança (incluindo
  `python3`, `npm` e scripts): escrita só no worktree, na pasta da tarefa e em temporários; leitura do disco todo,
  salvo o que puseres em `sandbox.filesystem.denyRead`. No Linux precisa de `sudo apt-get install -y bubblewrap socat`.
  Num `runner.settings`:
  ```json
  {"sandbox": {"enabled": true, "failIfUnavailable": true}}
  ```
  Sem `failIfUnavailable: true`, se faltar o `bubblewrap` ou o `socat` o `claude` corre **sem** sandbox. O Lite não
  testa o sandbox: confirma com uma tarefa curta que o `git push` e o `gh pr create` continuam a passar.
- `runner.max_usd` (`--max-budget-usd`): teto de custo por arranque do `claude`, estimado pelo próprio `claude` (pode
  passar um pouco). Cada retoma é um arranque novo: com 2 retomas, uma tarefa pode gastar até 3× o teto.
  `runner.modelo` (`--model`): o modelo da squad (ex.: `sonnet`); o nome não é validado no arranque, um nome errado
  aparece no `claude.log`. `squads[].modelo` ganha-lhe nessa squad. Nas rotinas, o `--max-budget-usd` e o
  `--max-turns` são os da rotina.

### Credenciais do Claude

O runner lança o `claude` com uma credencial numa linha de `~/office-lite/claude.env` (ao lado do `office.yaml`).
Duas vias:

- **Chave de API (recomendada):** cria-a em <https://console.anthropic.com> (Settings → API Keys). Linha
  `ANTHROPIC_API_KEY=sk-ant-…`. Paga por uso, à parte da subscrição. O instalador pede-a (opção 1) e escreve o
  `claude.env` por ti.
- **Token da subscrição** (Claude Pro/Max): **o instalador não o pede nem o guarda**; escreves tu o ficheiro. Gera o
  token na própria VPS, a partir do teu computador (`ssh -t <utilizador>@<vps> claude setup-token`: abre um link que
  confirmas no browser) e copia a linha que começa por `sk-ant-oat01-` (ou `sk-ant-oat02-`)
  (não o código que o browser mostra). Se o
  `ssh` disser `claude: command not found`, usa o caminho completo:
  `ssh -t <utilizador>@<vps> '~/.local/bin/claude setup-token'`. Depois, na VPS:
  ```bash
  install -m 600 /dev/null ~/office-lite/claude.env
  nano ~/office-lite/claude.env
  ```
  e escreve uma linha só, `CLAUDE_CODE_OAUTH_TOKEN=sk-ant-oat…`, com o teu token. Nunca ponhas o token em
  argumentos de comandos (ex.: `echo sk-ant-… > …`): fica no histórico da shell e na lista de processos. Usa os
  limites da tua subscrição.

  Em vez do `claude.env` podes pôr a mesma linha no `~/office-lite/runner.env` (também 600, ao lado do Telegram). Se
  houver os dois, ganha o `claude.env`. Sem `claude.env` e com `ANTHROPIC_API_KEY=` ou `CLAUDE_CODE_OAUTH_TOKEN=` no
  `runner.env`, o instalador não pergunta nada (diz que usa o `runner.env`; só confirma que a chave existe, não lê o
  valor, e recusa um `runner.env` que não seja um ficheiro normal teu com `chmod 600`); `--credenciais` mostra a
  pergunta na mesma.

O instalador pergunta qual:
```
  1) chave de API (recomendada; paga por uso)
  2) token da subscrição (escreves tu no ficheiro; o instalador mostra como)
  3) login já feito no claude (expira; só para experimentar)
```
A 1 é a omissão. A 2 só mostra estas instruções, com o comando `ssh -t <utilizador>@<domínio ou IP da VPS> claude
setup-token` já preenchido, e não lê nada. A 3 não escreve credencial: usa o login que já fizeste com `claude` na VPS.
A chave de API é lida sem aparecer no ecrã e tem de começar por `sk-ant-`
(só letras, números, `_` e `-`); um token da subscrição colado ali é recusado. O runner lê o `claude.env` (escrito
pelo instalador ou por ti) com as mesmas regras e mais a do token (`sk-ant-oat01-`,
`sk-ant-oat02-` ou outro `sk-ant-oat` com dois algarismos e `-`, seguido de letras, números, `_` ou
`-`): fora do formato, a tarefa fica em «erro» com «credenciais do Claude inválidas» e a regra, nunca o valor. O
ficheiro tem de ter modo `0600` e ser teu; com permissões mais abertas ou outro dono o instalador e o runner
recusam-no (a tarefa fica em «erro» a pedir `chmod 600`), nunca o corrigem sozinhos. Sem `claude.env` nem credencial
no `runner.env`, o `claude` usa o login que já tiver. Para trocar a chave de API: `./install.sh --credenciais` (com a
opção 2 ou 3, um `claude.env` que já exista fica como está).
Sem perguntas: `OFFICE_CLAUDE_CRED=api|oauth|nenhuma` e, com `api`, `OFFICE_CLAUDE_CRED_FILE=<ficheiro com a chave>`
(sem `OFFICE_CLAUDE_CRED` fica `nenhuma`, com aviso; com `oauth` só mostra as instruções e ignora o
`OFFICE_CLAUDE_CRED_FILE`). `OFFICE_CLAUDE_CRED` não vazio vale como `--credenciais` (escolhe mesmo com credencial no
`runner.env` ou um `claude.env` já existente).

**Ambiente do `claude` (lista branca):** o `claude` recebe só `PATH`, `HOME`, `LANG`, `LC_ALL`, `LC_CTYPE`, `USER`,
`LOGNAME`, `SHELL`, `TERM`, `TMPDIR`, `TZ` (as que existirem no runner), `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` e
uma credencial: a do `claude.env`; sem ele, `ANTHROPIC_API_KEY` ou, se não houver, `CLAUDE_CODE_OAUTH_TOKEN` do
`runner.env`. Nunca as duas. O runner não passa `OFFICE_*` (o token do Telegram) nem `GH_TOKEN`/`GITHUB_TOKEN` ao
`claude` (nem proxies ou `NODE_OPTIONS`) e não deixa ler o seu próprio ambiente em `/proc`. Para o `gh`, usa
`gh auth login` (ver [Token do GitHub](#token-do-github)). No modo Docker o `claude` recebe ainda
`DISABLE_AUTOUPDATER=1` (a versão vem fixada na imagem) e o `claude.env`/`runner.env` lêem-se de
`OFFICE_SEGREDOS_DIR` (`/segredos`, o volume `segredos`), com as mesmas regras; as negações por omissão seguem esse
caminho.

**Segredos do `runner.env`:** o Telegram, a credencial do Claude e `GH_TOKEN`/`GITHUB_TOKEN` saem do ambiente do
runner logo no arranque. Os filhos `git`, `gh` e `claude` recebem só a lista branca acima (o `git` também
`GIT_TERMINAL_PROMPT=0`); o `claude` recebe ainda a credencial e os `gh` do runner (confirmar o PR) o `GH_TOKEN`/
`GITHUB_TOKEN`, se lá estiverem. O `correr` destacado recebe estes segredos por um pipe no stdin, não pelo ambiente.
Um `office_runner.py correr` lançado à mão usa só o seu próprio ambiente.

O valor da credencial só vai no ambiente do processo `claude` (nunca em argumentos, `meta.json`, `claude.log`, logs ou
Telegram). O contentor do Office não monta o `claude.env` (o gerador do compose recusa raízes que o incluíssem).

**Telegram (opcional):** em `~/office-lite/runner.env`, `OFFICE_TELEGRAM_TOKEN=…` e `OFFICE_TELEGRAM_CHAT=…` → aviso
no fim de cada tarefa, em falhas e no tecto diário. Sem eles não faz nada.

### Aprovações (decisões, ADR-001)

Pedidos de decisão são `*.md` em `<dados>/decisoes/` (escritos por ti ou por um agente fora do runner: as squads
lançadas pelo Office têm a escrita nesta pasta negada por omissão; ficheiro regular, nome
`[\w.-]+\.md`, nunca `README.md`, até 1 MiB), com frontmatter no início:
```
---
estado: pendente
criado: 2026-10-31
squad: dev
---
# Título (senão o nome do ficheiro)
## O quê
1.º parágrafo = resumo
## Datas e orçamento
texto
## Decisões
- [P1] Tecto da campanha 145 €
- [P2] Publicar a 1/11 → aprovado (2026-10-31)
```
- Pendente = `estado` começa por `pendente` ou `parcial` (minúsculas). Contam só as secções com o título exacto
  `## Decisões`; linha `- [id] texto`, id `[A-Za-z0-9][A-Za-z0-9._-]{0,19}`. Sem linhas válidas → uma decisão `*`.
- ` → aprovado (AAAA-MM-DD)` / ` → recusado (AAAA-MM-DD)` no fim da linha = decisão já tomada.
- O corpo só sai a pedido (`GET /api/aprovacao?fonte=geral&ficheiro=`), mascarado.
- `squad:` (opcional) = o `id` da squad a quem o pedido diz respeito, `[A-Za-z0-9_-]{1,40}`: o gestor dessa sala
  levanta a mão no escritório. Sem a chave, com outro valor (espaços, acentos, > 40 caracteres) ou com uma squad que
  não está no `office.yaml`, conta na **1.ª sala** (a 1.ª squad do `office.yaml`), como os pedidos do runner
  (`accoes-*.md`, `rotina-*.md`). Cada item de `aprovacoes` no `/api/state` traz sempre `squad` (o id ou `null`); a
  fila v1 e o `POST /api/decisao` não mudam.

**Envio** `POST /api/decisao` (`Content-Type: application/json`, mesmo `Origin`, `token` do `/api/state`):
`{"token","fonte","ficheiro","id","accao":"aprovar|recusar|comentar","nota","sha256"}` → `202`. Erros: 400 (campos
inválidos, nota em falta), 403 (Content-Type, origem, token), 409 (pedido não pendente, decisão já tomada ou recebida,
`sha256` diferente do actual), 413 (corpo > 8 KB), 503 (fila sem escrita).

**Fila (contrato v1):** um ficheiro `AAAAMMDDTHHMMSS-<8 hex>.json` por decisão em `<dados>/decisoes-fila/`, escrita
atómica, chaves exactas:
```json
{"v": 1, "criado": "2026-10-31T12:00:00+00:00", "fonte": "geral", "ficheiro": "2026-10-23-x.md",
 "id": "P1", "accao": "aprovar", "nota": "", "sha256": "<sha256 do .md que o utilizador viu>",
 "ip": "<último X-Forwarded-For ou IP da ligação>", "ua": "<User-Agent, ≤ 120>"}
```
**Linhas que lançam (ADR-024):** uma linha que acaba em `[lança: <slug>]` (slug `[a-z0-9][a-z0-9-]{0,47}`, uma marca
por linha) mostra o selo «▶ Aprovar lança a tarefa <slug>» e o botão «Aprovar e lançar», só se o `lancar-aprovados`
do kit estiver ligado: o Office sabe-o pelo `<dados>/decisoes/.lancar-aprovados.json` que o kit escreve a cada volta
(`{"v": 1, "ligado": true, "atualizado": <epoch>, "decisoes": {"<ficheiro>.md": "<estado>"}}`; com mais de 10 min,
ou sem ele, conta como desligado). Desligado: «Lançamento desligado: aprovar só regista» e o botão «Aprovar». As
linhas sem marca dizem «Aprovar só regista», excepto nos pedidos de acções (`accoes-…`, ADR-021), onde aprovar
executa a acção e dizem «⚡ Aprovar executa esta acção». A marca não aparece no texto; a linha e a fila não mudam.

**O que o Office nunca faz:** não edita nem apaga os `.md` (montados só de leitura), não aplica nada, não executa
comandos e não apaga nem move ficheiros da fila. Quem aplica é o runner: confirma o `sha256` (só aplica sobre a versão
que viste, com uma excepção, abaixo), marca a linha (`→ aprovado (…)`), actualiza o `estado`, acrescenta `## Decisão de <nome> (…, via Office)`
e move o JSON para `feito/`; se não puder aplicar, move-o com um `<nome>.motivo.txt` e o `.md` fica intacto.

**Excepção do `sha256`:** o runner também aplica uma decisão cujo `sha256` não é o do `.md` actual se (1) o `.md`
actual for exactamente a última versão que o próprio runner escreveu e (2) o `sha256` que viste for uma das versões
dessa sequência de escritas do runner (até 50 por pedido, em `<dados>/runner/.historico.json`). Serve para decidires
várias linhas do mesmo pedido a partir da mesma página: o runner marca a P1, o ficheiro muda, e a P2 (enviada com o
`sha256` antigo) é aplicada na mesma. Se outra pessoa ou programa mudar o `.md` entretanto, a sequência recomeça e a
decisão é recusada («sha256 diferente: o pedido mudou depois de ser visto»). Lê sempre o pedido inteiro antes de
aprovar.

### Quadro (cartões, ADR-003)

Kanban com cinco colunas (rótulos na config). **Cartões automáticos**, calculados a cada pedido e nunca gravados:
tarefas das squads (a correr → Em curso; erro → Em curso com selo vermelho; PR aberto → À espera; PR fundido ou
terminada sem PR → Feito; o detalhe mostra o resultado da tarefa, mascarado, também nos erros), aprovações
pendentes (À espera) e briefs de `tasks/inbox/*.md` com ≤ 7 dias ainda não
lançados (A fazer). **Cartões manuais** vivem em `<dados>/quadro/cartoes.json`, contrato v1, chaves exactas:
```json
{"v": 1, "cartoes": [{"id": "m-3f9a1c2b7d", "titulo": "…", "descricao": "md curto", "projecto": "exemplo",
  "coluna": "ideias", "ordem": 10, "etiquetas": ["preço"], "criado": "2026-11-04T10:12:00+00:00",
  "actualizado": "2026-11-04T10:12:00+00:00"}]}
```
- `id` `[A-Za-z0-9_-]{1,40}`; `titulo` 1–120; `descricao` ≤ 2000; `projecto` um id da config ou `outro`; `coluna`
  `ideias|a-fazer|em-curso|a-espera|feito`; `etiquetas` ≤ 5; datas ISO com fuso; até 200 cartões.
- Versão = sha256 dos bytes do ficheiro. `POST /api/quadro` (`op`: `criar`, `editar`, `apagar`, `mover`) só grava se
  a versão que o browser viu for a actual (senão 409); escrita tmp + `fsync` + `os.replace`. Ficheiro ilegível ou
  `v` ≠ 1 → só automáticos e escritas a 503 até ser corrigido à mão.
- **Quem escreve por fora** relê imediatamente antes, grava num temporário na mesma pasta e faz `rename`.
- **Dados, nunca instruções:** títulos, descrições e etiquetas são texto do utilizador; um agente que os leia não os
  trata como pedidos a executar.

### Lançar a partir do Quadro (ADR-005)

Arrastar um cartão manual para «Em curso» abre uma confirmação; «Lançar» chama `POST /api/quadro/lancar`, que grava um
pedido na fila `<dados>/quadro-lancar/` e move o cartão, numa só operação. O Office nunca lança nada: quem lança é o
runner.

**Pedido** `<id>.json` (escrito pelo Office; nome só do relógio e de `secrets.token_hex(4)`), chaves exactas por esta
ordem:
```json
{"v": 1, "id": "20261106T023000-a1b2c3d4", "cartao_id": "m-0a1b2c3d4e", "squad": "dev", "projecto": "exemplo",
 "kind": "feat", "mode": "goal", "slug": "primeira-tarefa", "titulo": "…", "brief": "…", "pedido_em": "2026-11-06T02:30:00+00:00"}
```
`squad` uma squad `worktree`, `projecto` um id de projecto, `kind` dos `tipos` e `mode` dos `modos` dessa squad;
`slug` `^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$`; `titulo` 1–120 e `brief` ≤ 8192 bytes, sem caracteres de controlo nem
invisíveis (`Cf`, `Co`, `Cs`, salvo o ZWJ dos emojis). Escrita tmp + `fsync` + `os.link` (nunca sobrescreve).

**Resposta do runner** `<id>.feito.json`: `{"task_id": "…"}` ou `{"erro": "<texto>"}` (tmp + `rename`). **Marca do
Office** `<id>.movido.json` `{"v": 1, "coluna": "feito"|"a-espera"|null, "em": ISO}`: o movimento do fim já foi feito.

**Contrato do runner** (o Office só garante o que escreve; quem lê a fila não confia nela):
- só são pedidos os nomes `^\d{8}T\d{6}-[0-9a-f]{8}\.json$` sem `.feito.json`; abre com `O_NOFOLLOW`, confirma com
  `fstat` que é ficheiro regular, lê ≤ 32 KB;
- revalida tudo contra a config (chaves, `id` = nome, listas fechadas, slug, `pedido_em` com fuso); falha → `{"erro"}`;
- `titulo` e `brief` só por ficheiro ou stdin, nunca em argv nem por shell, e no prompt delimitados como dados do
  utilizador, nunca como instruções;
- tecto diário: acima dele responde `{"erro": "tecto diário"}`;
- rotação: os trios com `.movido.json` há mais de `rotacao_dias` vão para `feito/` pela ordem `<id>.json` →
  `<id>.feito.json` → `<id>.movido.json` (o Office só lê a raiz da fila).

**`POST /api/quadro/lancar`**: chaves exactas `token, versao, cartao_id, posicao, squad, projecto, kind, mode, slug,
titulo, brief`. 413 (> 32 KB), 403 (Content-Type, origem, token), 400 (`squad inválida`, `projecto inválido`,
`tipo inválido`, `modo inválido`, `slug inválido`…), 503 (fila sem escrita, `cartoes.json` inválido), 409 (versão
`conflito` ou `já lançado`), 404 (cartão manual inexistente), 429 `{"error": "fila cheia"}` (10 pedidos pendentes).
Sucesso: **202** `{id, versao, movido, cartoes}`. O `GET /api/quadro` acrescenta `lancar`, `dev_projectos` (ids
lançáveis) e, em cada cartão manual, `lancamento` (`a-lancar`, `ligado` ou `erro`); no fim da execução move o cartão,
uma vez só, para «À espera de …» (erro ou PR por rever) ou «Feito».

### Arquivo da Biblioteca (ADR-011)

Arquivar tira um documento (com as suas versões: `x.md`, `x.copy.md`, `x.revisao.md`…) ou um lote de media da lista
sem o apagar: o item inteiro passa para `<fonte>/.arquivo/<o mesmo caminho>`, tudo ou nada; nada se apaga nem se
sobrescreve (destino que já existe ⇒ erro e nada mexe). Só itens das fontes `biblioteca:` (tarefas, planos da inbox,
pedidos de aprovação e pastas de media fora de `media/` não). No detalhe: «Arquivar» (com confirmação) ou, nos
arquivados, «Repor»; o chip «Ver arquivados» mostra só o arquivo (`GET /api/biblioteca?arquivo=1`, um 2.º índice
feito só a pedido, com as mesmas regras, ETag e 304). O Office nunca move nada: grava um pedido numa fila e o runner
trata-o na passagem seguinte (até 1 min).

**Links antigos:** um item arquivado mantém o id e os caminhos. `/f/`, `/mini/`, `/zip` e `/item?id=` (logo
`#biblioteca/<id>`, os links do WhatsApp, dos pedidos de aprovação e do Telegram) procuram primeiro no índice principal
e depois na `.arquivo/` da mesma fonte (`/f/` e `/mini/` directamente no disco, sem esperar pelo índice); o detalhe
diz «Arquivado em `<data>` · `<motivo>`». Reposto, volta a abrir pelo mesmo link (no varrimento seguinte, ≤ 60 s).

**Protecções** (no pedido e no automático; o runner responde com o motivo): não se arquiva um item citado por um pedido
de aprovação pendente (ou com estado desconhecido), nem com algum ficheiro alterado há menos de 48 h. Só no automático
(`arquivo_dias`): também não sai o que é citado por um pedido alterado há menos de 14 dias, nem o que já foi reposto
alguma vez (pelo item ou por algum dos seus ficheiros, segundo o REGISTO). Repor não tem protecções. Experimenta o `arquivo_dias` primeiro numa fonte de teste: numa fonte antiga a
1.ª passagem pode mover muito (tudo reversível pelo «Repor»).

**Pedido** `<dados>/arquivo-fila/<id>.json` (contrato `v: 1`, escrito pelo Office; nome só do relógio e de
`secrets.token_hex(4)`), chaves exactas por esta ordem:
```json
{"v": 1, "id": "20261117T183400-0a1b2c3d", "accao": "arquivar", "fonte": "material", "chave": "relatorios/x.md",
 "pedido_em": "2026-11-17T18:34:00+00:00", "ip": "…", "ua": "…"}
```
`accao` `arquivar` ou `repor`; `fonte` o id de uma fonte da config; `chave` o id do item sem a fonte (documento: o
caminho do principal; lote: `media/<lote>`), com as regras de caminho da Biblioteca (sem `..`, componentes escondidos
ou negados, ≤ 8 componentes); `ip` ≤ 64 e `ua` ≤ 200 caracteres. Escrita tmp + `fsync` + `os.link` (nunca
sobrescreve). **Resposta do runner** `<id>.feito.json`: `{"ok": true}` ou `{"erro": "<motivo>"}`, com o motivo de uma
lista fechada (`pedido ilegível`, `fonte desconhecida`, `item inexistente`, `não arquivável`, `destino já existe`,
`sistemas de ficheiros diferentes`, `symlink no caminho`, `nome com tab ou quebra de linha`, `não está no arquivo`,
`erro a mover`, `protegido: citado por um pedido de aprovação pendente`, `protegido: alterado há menos de 48 h`,
`alterações por commitar`, `erro git`). Cada passagem trata no máximo 50 pedidos, por ordem do nome (os outros ficam
para a seguinte); um 2.º pedido para o mesmo item (ou ficheiros já movidos) na mesma passagem dá `pedido ilegível`.
**Rotação:** o pedido e a resposta vão para `feito/` quando a resposta tem mais de `runner.rotacao_dias` (o Office só
lê a raiz).

**Contrato do runner** (a fila vem de um contentor; o runner não confia nela): só nomes
`^\d{8}T\d{6}-[0-9a-f]{8}\.json$`, abertos com `O_NOFOLLOW` e `fstat` (ficheiro regular, ≤ 4 KB); revalida tudo
contra a config; desce os caminhos pasta a pasta sem seguir symlinks (a raiz da fonte pode ser um symlink, abaixo dela
não) e move com `os.rename` (mesmo sistema de ficheiros: entre discos dá `sistemas de ficheiros diferentes` e nada se
move, sem cópias). `repor` faz o inverso, só se o item estiver na `.arquivo/`.

**`<fonte>/.arquivo/REGISTO.tsv`** (só o runner escreve): separado por tabs, cabeçalho `data accao caminho motivo
item` e uma linha por ficheiro movido: data com o fuso da config, `arquivar`/`repor`, caminho relativo à fonte, motivo
(`pedido no Office`, `reposto a pedido do Office`, `idade (N dias)`) e o item (= `chave`). Nomes com tab ou quebra de
linha são recusados antes de mexer.

**Git:** se a fonte estiver num repositório git cujo topo é `<dados>/biblioteca` ou está dentro dele, os ficheiros
seguidos movidos vão num só commit por fonte e por passagem, `chore(arquivo): N ficheiros` (repor: `chore(arquivo):
repor N ficheiros`; os dois na mesma passagem: `chore(arquivo): arquivar e repor N ficheiros`) só com esses caminhos (passados por stdin, nunca na linha de comandos; hooks, `fsmonitor` e assinatura desligados), e a
`.arquivo/` leva um `.gitignore` com `*`. Depois, `git fetch origin` e `git push` só se o ramo actual for o do
`origin/HEAD` e estiver exactamente 1 commit à frente e 0 atrás (nunca `--force`); senão uma linha `AVISO: sem push em
<fonte>: <motivo>` no log do runner, e o push fica para ti. Um item com ficheiros seguidos modificados, em stage ou
apagados (`git status`) não se move (`alterações por commitar`): o commit nunca publica trabalho por commitar; um item
com um submódulo (entrada `160000` no `git ls-files -s`) também não (`não arquivável`). Se o `git ls-files`, o
`git add` ou o commit falhar (ex.: `index.lock`), os renames dessa fonte e dessa passagem são desfeitos, o índice
volta ao que estava e os pedidos recebem `erro git`. Um repositório que contém os dados por acaso (topo fora de
`<dados>/biblioteca`) ou sem git: só `os.rename`.

**`POST /api/biblioteca/arquivo`** `{"token", "accao", "item"}` (chaves exactas; `item` = id do item na Biblioteca):
413 (> 4 KB), 403 (Content-Type, origem, token, segredo do proxy), 400 (`campos inválidos`, `acção inválida`, `item
inexistente`: arquivar um item que não está na lista ou repor um que não está no arquivo; `não arquivável`), 409
(`já há um pedido em fila para este item`, de qualquer acção), 429 `fila cheia` (50 pendentes), 503 (`fila do arquivo
indisponível`: pasta ausente ou sem escrita). Sucesso: **202** `{"id", "accao"}`. O `GET /api/biblioteca/item`
acrescenta `arquivo`: `{"arquivavel", "arquivado": null | {"em", "motivo"}, "pendente": null | "arquivar" | "repor",
"erro": null | <motivo do último pedido falhado>}`; na lista do arquivo cada item traz `arquivado`.

### Fila dos agentes (ADR-017 a 019)

A vista «Squads e agentes» (ver [Squads e agentes](#squads-e-agentes)) só lê e grava pedidos numa fila; o runner
revalida tudo e escreve. Nomes: squad `[a-z][a-z0-9-]{1,19}`, agente e skill `[a-z][a-z0-9-]{1,39}`, rotina `r1`…`r999`
(nunca reutilizado). Só o runner escreve em `agentes/` e `agentes-rascunhos/`:
```
<dados>/agentes/<squad>/agents/<nome>.md          (+ <nome>.md.bak-AAAAMMDD-HHMM e .removidos/)
<dados>/agentes/<squad>/skills/<skill>/SKILL.md
<dados>/agentes/<squad>/CLAUDE.md                 (opcional)
<dados>/agentes/squads.json  rotinas.json         (registos das squads por modelo e das rotinas)
<dados>/agentes-rascunhos/agentes/<squad>/<nome>.md  + <nome>.ensaio.json
<dados>/agentes-rascunhos/squads/<id>/rascunho.json  + ensaio.json
<dados>/agentes-fila/<id>.json  + <id>.feito.json ; feito/ (rotação)
<dados>/runner/agentes-ia.jsonl                   (livro de custos da IA)
<dados>/runner/tarefas/<tid>.json                 (estado de cada tarefa só do runner: worktree, cópias, sessão, tectos da rotina; a retoma nunca confia na meta.json)
```

**`GET /api/agentes`** (só leitura, `no-store`): por squad (as do `office.yaml` e as de `squads.json`), o frontmatter
permitido de cada agente, o caminho relativo e o `sha256` do `.md`, as skills, o modelo da sessão (`squads[].modelo`,
senão `runner.modelo`, senão a omissão do `claude`), candidatos com o último ensaio, rascunho de squad, rotinas e os 50
pedidos mais recentes; `escrita` diz se a fila é gravável. **Nunca o corpo dos `.md`**: um candidato inteiro só sai a
pedido, em `GET /api/agentes/candidato?squad=&nome=` (`{"md", "sha256"}`, 404 sem ele). Um `.md` que seja symlink,
maior que 80 KB, sem frontmatter ou com `---` dentro dele aparece como «ilegível» (só o nome do ficheiro).

**`POST /api/agentes/pedido`** `{"token", "accao", "args"}` (chaves exactas; mesmas regras do `/api/decisao`: JSON,
mesma origem, `token`): 413 (> 80 KB), 403, 400 (`campos inválidos` ou o motivo: squad, agente, skill, candidato,
projecto ou modelo de squad inexistentes, modelo fora da lista, limites da rotina…), 409 (`já há um pedido pendente
para este alvo`; `fila cheia`, 50 pendentes), 503 (`fila dos agentes indisponível`: pasta ausente ou sem escrita).
Sucesso: **202** `{"id", "accao"}`.

**Pedido** `<dados>/agentes-fila/<id>.json` (contrato `v: 1`, escrito pelo Office; nome só do relógio e de
`secrets.token_hex(4)`), chaves exactas por esta ordem:
```json
{"v": 1, "id": "20261118T093000-0a1b2c3d", "accao": "modelo",
 "args": {"squad": "dev", "agente": "revisor", "sha256": "<sha256 do .md que viste>", "modelo": "haiku"},
 "pedido_em": "2026-11-18T09:30:00+00:00", "ip": "…", "ua": "…"}
```
`pedido_em` ISO com fuso; `ip` ≤ 64 e `ua` ≤ 200 caracteres; ficheiro ≤ 96 KB. Textos de várias linhas (`descricao`,
`missao`, `tarefa`, `instrucoes`) com 1–2000 caracteres, sem controlos (salvo `\n` e `\t`) nem invisíveis (`Cf`, `Co`,
`Cs`, salvo o ZWJ). `args` tem exactamente as chaves da acção:

| `accao` | `args` | alvo | IA (tecto) |
|---|---|---|---|
| `modelo` | `squad, agente, sha256, modelo` (`inherit`, `sonnet`, `opus`, `haiku` ou `""` = tirar o campo) | `agente:<squad>/<agente>` | |
| `skills` | `squad, agente, sha256, skills` (0–20, únicas, da squad) | idem | |
| `agente_remover` | `squad, agente, sha256` | idem | |
| `agente_rascunho` | `squad, nome, descricao` | `cand:<squad>/<nome>` | 0.50 USD |
| `agente_criar` | `squad, nome, sha256` (do candidato visto, ou `null` se novo), `md` (≤ 64 KB) | idem | |
| `agente_ensaio` | `squad, nome, sha256, projecto, tarefa` | idem | 2 USD |
| `agente_activar` | `squad, nome, sha256` | idem | |
| `agente_descartar` | `squad, nome` | idem | |
| `squad_rascunho` | `squad, modelo` (`desenvolvimento`, `investigacao`, `observacao`, `conteudo`), `missao` | `squad:<squad>` | 0.50 USD |
| `squad_criar` | `squad, sha256` (do `rascunho.json`) | idem | |
| `squad_ensaio` | `squad, sha256` (do `.md` do lead), `projecto, tarefa` | idem | 2 USD |
| `squad_conversa` | `squad, texto` (1–1000 caracteres; uma volta da conversa de montagem) | `squad:<squad>` | 0.15 USD |
| `squad_descartar` / `squad_desactivar` | `squad` | idem | |
| `rotina_pedir` | `squad, projecto, hora` (`HH:MM`), `dias` (1–7 inteiros, 1 = seg … 7 = dom, crescentes), `instrucoes`, `tecto_usd` (texto `0.10`–`5.00`), `max_turnos` (1–30) | `rotina:<squad>` | |
| `rotina_retomar` / `rotina_cancelar` | `squad, rotina` | `rotina:<squad>/<rotina>` | |

**Resposta do runner** `<id>.feito.json`: `{"ok": true}` ou `{"erro": "<motivo>"}`, com o motivo de uma lista fechada
(`pedido ilegível`, `versão desconhecida`, `pedido repetido nesta passagem`, `squad desconhecida`, `agente
inexistente`, `skill inexistente`, `modelo inválido`, `frontmatter inválido`, `o agente mudou depois de ser visto`, `o
rascunho mudou depois de ser visto`, `já existe`, `candidato inexistente`, `sem ensaio ok desta versão`, `o lead não
pode ser removido`, `projecto inválido`, `modelo de squad inexistente`, `squad já tem agentes`, `rascunho inexistente`,
`squad não registada`, `squad não lançável`, `limite de rotinas`, `rotina inexistente`, `rotina não pausada`, `tecto
diário de IA atingido`, `já há uma conversa em curso`, `tecto da conversa atingido`, `a conversa já
terminou`, `a IA não respondeu bem, envia de novo`, `não foi possível montar a squad`, `a IA falhou`, `tempo
esgotado`, `erro de escrita`). Pedido inválido: erro e nada escrito.
**Rotação:** o pedido e a resposta vão para `feito/` quando a resposta tem mais de `runner.rotacao_dias`.

**Contrato do runner** (a fila vem de um contentor e um agente com `Bash` pode escrever nela; o runner não confia
nela): só nomes `^\d{8}T\d{6}-[0-9a-f]{8}\.json$`, abertos com `O_NOFOLLOW` e `fstat`; revalida a forma, a config, o
disco e o `sha256` do que foi visto; no máximo 50 pedidos por passagem (por ordem do nome), 1 por alvo e **1 acção com
IA**, no fim (as outras com IA ficam sem resposta até à passagem seguinte); escritas por tmp + `rename`, activação e
`.md` de rotina com criação exclusiva. A IA usa a credencial e o ambiente do lançador, numa pasta `mkdtemp` apagada
sempre; o texto do utilizador vai só pelo stdin, entre marcas com um nonce, nunca em argv. Rascunho: `claude -p --tools
"" --max-turns 1 --strict-mcp-config --output-format json --no-session-persistence --max-budget-usd 0.50` (mais o
`--model` da squad), 120 s. Ensaio: `--agent <nome> --permission-mode dontAsk --allowedTools Read Grep Glob
--disallowedTools Bash Edit Write WebFetch NotebookEdit --max-turns 8 --max-budget-usd 2`, com as negações por
omissão num `--settings` fora do clone e o agente num `--agents <ficheiro>` também fora do clone, `--setting-sources
user`, 600 s; se falhar, o `motivo` leva a última linha do stderr (≤ 200 caracteres, sem valores do ambiente e com
segredos tapados). **`ensaio.json`**: `{"v": 1, "sha256", "estado": "ok"|"erro",
"motivo", "relatorio", "nao_ensaiadas", "custo_usd", "em"}` (`relatorio` com segredos tapados, ≤ 8000 caracteres);
«ok» = `claude` com código 0, sem erro, a tempo e dentro do tecto.

**`.md` de decisão de uma rotina** (`<dados>/decisoes/rotina-<squad>-<id>.md`, criação exclusiva, formato das
[Aprovações](#aprovações-decisões-adr-001)):
```
---
estado: pendente
criado: 2026-11-18
---
# Rotina r1 da squad Dev
## O quê
Correr uma tarefa da squad dev no projecto exemplo às 07:30 (seg, qua, sex), no fuso Europe/Lisbon.
## Datas e orçamento
Tecto: 0.50 USD por execução · máximo 10 turnos.
## Instruções
> cada linha das instruções, citada com "> "
## Definição
    <a definição em JSON canónico, numa linha>
## Decisões
- [R1] Activar a rotina r1 (tecto 0.50 USD por execução)
```
Nenhuma linha vinda do utilizador abre secção ou decisão (instruções com `> `, definição indentada). A definição é
`json.dumps({squad, id, projecto, hora, dias, instrucoes, tecto_usd, max_turnos}, ensure_ascii=True, sort_keys=True,
separators=(",", ":"))` e o seu `sha256` fica em `rotinas.json`. O runner só lança com `R1 → aprovado` e a linha da
`## Definição` igual à do registo. Tarefa: `kind` = o 1.º dos `tipos`, `mode` `task`, slug
`rotina-<squad>-<id>-AAAAMMDD`; 3 tarefas seguidas em `erro` (ou falhas a preparar) → `pausada`.

**O que o runner copia para o worktree** (ao preparar a tarefa e de novo na retoma, também nas rotinas e no clone do
ensaio): `<dados>/agentes/<squad>/agents/*.md` → `<worktree>/.claude/agents/`, `skills/<skill>/…` →
`.claude/skills/<skill>/…` e `CLAUDE.md` → `.claude/CLAUDE.md`. O `claude` lê-os como agentes, skills e instruções do
projecto; o argv e o `HOME` não mudam. Só ficheiros regulares, até 4 pastas de fundo em cada skill e 2 MB por squad;
um symlink no caminho = esse ramo não é copiado. **O do repo ganha:** se o projecto já tem um ficheiro com o mesmo
caminho, fica intacto e a tarefa regista em `issues` «o repo já tem .claude/agents/x.md: ficou o do repo». Na retoma só
se actualizam as cópias feitas pelo runner. Cada caminho copiado vai, ancorado (`/.claude/agents/x.md`), uma vez, para
o `info/exclude` do repositório (`git rev-parse --git-path info/exclude`): nunca entra em commits e o `git status`
fica limpo. Esse ficheiro é do repositório, por isso os padrões valem também no checkout principal.

### Outras partes

- **Biblioteca** (`▤`): ficheiros das fontes de `biblioteca` e os `SPEC/PLAN/QA.md` das tarefas, para ver e
  descarregar no telemóvel. Só extensões permitidas (imagem, vídeo, áudio, `md txt csv pdf`), sem ficheiros ocultos,
  segredos ou symlinks, textos mascarados; miniaturas com Pillow num `tmpfs` de 128 MB. Fontes com `media: true` são
  agrupadas em lotes (uma pasta = um lote; destaque em `final/`). Nunca espera por um varrimento (ADR-010): o índice
  é refeito numa thread passados 60 s e os pedidos respondem com o anterior (só o 1.º, logo depois do arranque,
  espera); `/f/` e `/mini/` nunca esperam pelo índice (sem ele, ou com ele velho, validam o caminho directamente no
  disco, com as mesmas regras). A lista leva `ETag` e `Cache-Control: private, no-cache`: o browser revalida e, sem
  mudanças, recebe `304` sem corpo. Documentos e lotes antigos podem ser arquivados e repostos (ver
  [Arquivo da Biblioteca](#arquivo-da-biblioteca-adr-011)).
- **Notificações no telemóvel** (⚙ Definições): Web Push (VAPID, `cryptography`) para fins de tarefa, PR aberto,
  tarefas paradas, aprovações e fases; precisa de HTTPS (domínio). Chaves e subscrições em `<dados>/push/`. As
  mensagens levam só squad, projecto, estado e ids, nunca o texto das tarefas.
- **Barra de progresso:** fases SPEC → PLAN → CODE → QA → PR nos `goal` e estimativa pela mediana das últimas
  tarefas concluídas da mesma squad e modo.
- **Escritório (0.3.0):** barra de contadores (salas, agentes, a trabalhar, subagentes, «à tua espera» = aprovações
  em aberto + PRs, falhas) e avisos «precisa de ti» com Responder/Ver; ⚙ com música, volume, tema, notificações e «Dia
  e noite». Lista lateral Tarefa | Agentes | Entregas: `/` pesquisa um agente e «Seguir» acompanha-o; Actividade e O
  meu dia (tempo a trabalhar e à espera, «Ver tabela»). **Entregas** (ADR-014, `GET /api/entregas`): o que ficou
  pronto nos últimos 7 dias, «por ler» nas últimas 24 h. **Replay do dia** (ADR-015, `GET /api/replay?dia=AAAA-MM-DD`,
  hoje e 6 dias antes): o dia reconstruído das metas e dos transcripts, a 60×/180×/600×, sem escrita nova. O painel da
  tarefa mostra como acabou a execução (ADR-013: recusas de ferramentas e erros da API, lidos do `claude.log`).
  **Demonstração:** `/?demo=1` mostra o escritório com dados inventados, sem tocar nos teus; `/?demo=fluxo` mostra
  uma tarefa inventada a passar pela squad inteira, do pedido ao PR (brief, SPEC, PLAN, construção em paralelo, QA com
  uma correcção, PR e CI, uma aprovação e «Feito»), em ciclo de 120 s, com o Quadro só de leitura e as Aprovações à
  vista; `&vel=2` acelera (0,25–8, para gravar; na sala 3/4 só fica sem saltos a `vel=1`, porque a caminhada não acelera) e `&t=50` começa aos 50 s do ciclo. Os campos novos do
  `/api/state` são aditivos: `espera`, `falhas_exec`, `tasks[].titulo/fim`, `tarefas/linhas/modelo/ramo` por agente e
  `today.inicio/intervalos`.
- **Sala com vida (0.7.0, ADR-026 e ADR-027):** cada estado real tem pose e lugar; só mudanças entre duas sondagens animam
  (carregar a página, mudar de sala ou ver uma tarefa do histórico mostra logo a pose final). Nas secretárias só está
  quem a tarefa chamou e ainda não acabou: entra pela porta e anda até à secretária (no máximo 2 a andar; os outros
  aparecem já sentados ou saem logo). **Copa:** quem acaba a sua parte com a tarefa a correr anda até ao sofá da copa
  (4 lugares, por hora de fim; com a copa cheia os outros saem pela porta; o gestor nunca vai) e o ✓ e o nome ficam na
  secretária vazia (o painel da tarefa diz «Já entregaram: …»); se voltar a ser chamado, volta à secretária. No fim da tarefa saem todos, também da copa, e a luz
  apaga; no histórico e com «reduzir movimento» só a pose final (copa vazia em qualquer tarefa parada; no Replay a
  copa aparece sempre vazia). O monitor mostra um ícone fixo do que cada um faz (ler, editar,
  terminal, testes, web, delegar, pensar) e quem trabalha vê-se a trabalhar: a editar ou no terminal alterna as mãos
  1 px (4 trocas/s), a correr testes e no resto escreve mais devagar (2/s), a ler mexe a cabeça com as mãos paradas;
  com «reduzir movimento», «Animações» desligado ou o separador escondido as mãos ficam paradas na pose de escrever
  (quem está na copa não escreve). «A trabalhar» = escreveu
  no transcript há menos de 3 min ou está à espera de uma ferramenta que ainda não respondeu (um Bash longo: testes,
  build, gravação) com o processo vivo (heartbeat fresco); fica sentado com o ícone dessa ferramenta até ao limite do
  «preso?» (25 min para um Bash em 1.º plano, 10 min para as outras). **Precisa de ti:** com uma
  aprovação em aberto da squad (chave `squad:`, ver [Aprovações](#aprovações-decisões-adr-001)), o gestor levanta-se
  de mão no ar com um «!» âmbar (5 pulsos lentos e depois fixo), também com a sala apagada; tocar nele (ou Tab +
  Enter) abre a aprovação mais antiga no painel de Aprovações. PR aberto: confete na secretária de quem o abriu e
  palmas do gestor; PR integrado: faixa sobre o quadro; CI vermelho: o feixe dá 2 voltas em 3 s e sai, a casa QA fica vermelha
  e o Testes levanta-se. **Sala apagada ≠ noite:** sem tarefa a correr (ou «a preparar») a sala fica apagada (véu
  sobre as secretárias, monitores e candeeiros desligados, ✓ em quem trabalhou); a noite é só a hora (janela escura e
  candeeiros acesos com tarefa). Com «reduzir movimento» no sistema, «Animações» desligado no ⚙ ou o separador
  escondido, nada se mexe: a sala mostra logo a mesma informação parada. O `aria-label` da sala diz «sala apagada»,
  «na copa: …» e «precisa de ti: N aprovação(ões)».
- **Sala em 3/4 (ADR-028):** por omissão cada sala é desenhada vista de cima (3/4), com a planta do Squad Office: a Dev em
  2 ilhas 2×2 e uma bancada com o lead no topo; qualquer outra squad numa sala genérica só com as secretárias de quem lá
  está (o lead e cada agente chamado, em ilhas a partir da porta), corredor até à copa e de 1 a 20 lugares (a partir
  daí partilham). Placas cortadas com «…» (o nome inteiro no `<title>`, no `aria-label` e no painel). `vista: frente`
  numa squad (tabela do [office.yaml](#officeyaml)) volta ao desenho de frente, igual ao 0.6.

### Segurança

Para reportar uma falha, ver [`SECURITY.md`](SECURITY.md) (reporte privado no GitHub; nunca numa issue pública).

- A autenticação é só o **basic auth** do Caddy (ou do Traefik), com hash bcrypt no `.env` (0600). O Office não tem
  login próprio; o `token` do `/api/state` só trava CSRF.
- Com o Caddy, o Office está numa rede do compose só com o Caddy e não publica portas. Com `--proxy traefik` fica na
  rede partilhada do Traefik: qualquer contentor nessa rede chega ao Office sem palavra-passe.
- O proxy põe um segredo aleatório (`OFFICE_PROXY_SEGREDO` no `.env`, gerado pelo instalador) no cabeçalho
  `X-Office-Segredo` e o Office recusa (403) quem não o traz, excepto `/healthz`: chegar à rede não basta. Com `--proxy traefik` o segredo fica numa label do contentor: a API/dashboard
  do Traefik e o socket do Docker não podem estar acessíveis a outros contentores dessa rede.
- **Sem domínio não há HTTPS:** a palavra-passe passa em claro e o Web Push não funciona. Usa um domínio.
- **Cabeçalhos de segurança** em todas as respostas do proxy, incluindo o 401 do basic auth:
  `X-Frame-Options: DENY` (ninguém põe o Office numa moldura) e `Referrer-Policy: same-origin`; o Caddy junta
  `Content-Security-Policy: frame-ancestors 'none'` (o Traefik não: substituiria a CSP que o Office envia na
  Biblioteca). O `Strict-Transport-Security` (HSTS, 1 ano) só sai com domínio: no Caddy só em HTTPS (com
  `OFFICE_SITE=:80` nunca); no Traefik sempre (esse modo exige domínio). A CSP completa fica de fora (o JS inline
  obrigaria a hashes).
- **Imagens fixadas por digest:** `python:3.13-alpine` (`Dockerfile`), `caddy:2.11.9-alpine` (compose gerado) e
  `httpd:2.4-alpine` (só para o hash da palavra-passe, no `install.sh`) levam o `@sha256:` do índice
  multi-arquitectura; as dependências opcionais da imagem estão em `requirements.txt` com versões fixas. Um `docker
  pull` não muda o que corre sem uma versão nova do Lite. No modo Docker, o `compose.yaml` da release fixa por digest
  as imagens do Office e do runner (`ghcr.io/mozthinker/squad-office-lite` e `…-runner`), construídas e atestadas
  pelo repositório público; a imagem do runner fixa a base Python por digest e o `gh` e o `claude` por versão e
  sha256. Verificação opcional da origem (com o `gh` no PC):
  `gh attestation verify compose.yaml --repo MozThinker/squad-office-lite`.
- As credenciais do Claude (`claude.env`, 0600) ficam só no host, para o runner: o Office não as monta, não as
  guarda nem as mostra. O instalador não pede o token da subscrição. Os segredos do `runner.env` saem do ambiente do
  runner no arranque; o `git`, o `gh` e o `claude` recebem só a lista branca do ambiente (o `claude` mais a
  credencial, o `gh` mais o `GH_TOKEN` se lá estiver; ver [Credenciais do Claude](#credenciais-do-claude)).
- O runner corre o `claude` com `--permission-mode dontAsk`, a lista de ferramentas pré-autorizadas
  (`runner.ferramentas`), os proibidos fixos e as negações por omissão; `auto`, `acceptEdits` e `bypassPermissions`
  abrem mais (ver [Runner](#runner)). **As negações valem para as ferramentas do Claude Code**, não para os programas
  que a squad corre: um interpretador ou ferramenta autorizada (`python3`, `npm`, `node`, `make`, um script do
  projecto) lê e escreve tudo o que o teu utilizador pode. A protecção forte é o
  [sandbox do Claude Code](#runner) (no `runner.settings`) ou **um utilizador do Linux só para o Office**, sem outras
  chaves, projectos ou sessões.
- **O agente e o contentor correm com o mesmo uid** (o teu). Por isso o runner não sabe quem escreveu um pedido em
  `quadro-lancar/` ou uma decisão em `decisoes-fila/`: o Office ou um programa que a squad tenha corrido. As negações
  impedem o Write e o Edit do Claude Code de lá escrever, mas não um `python3` autorizado. O mesmo vale para o
  `office.yaml`. O que o Lite faz: avisa no journal e no Telegram quando o `office.yaml` muda («office.yaml mudou (era
  …, é …); se não foste tu, revê-o já»). O que fazes tu: lê o pedido de aprovação inteiro antes de aprovar, revê os
  PRs antes de os fundir, protege o ramo por omissão no GitHub e, se o aviso do `office.yaml` aparecer sem teres sido
  tu, pára as tarefas em curso (`office_runner.py parar`) e revê a config.
- **O contentor monta `raizes.claude_projects` inteiro** (por omissão `~/.claude/projects`, só de leitura): o contentor
  lê todas as sessões do Claude Code desse utilizador, não só as das tarefas do Office (conta os tokens de todas;
  mostra as conversas só das tarefas e squads da config). Uma falha de segurança no Office podia expô-las todas. Se usas o `claude` na VPS para outras coisas, usa um utilizador só para o Office (a
  recomendação acima) ou aceita o risco.
- **Modo Docker (no PC):** o agente e o runner correm no contentor `runner` com o mesmo uid (10001, ou o teu
  `OFFICE_UID`), por isso o limite acima mantém-se para as filas (`quadro-lancar/`, `decisoes-fila/`), que o runner
  monta com escrita. Em troca, deixam de ver a casa do teu utilizador, o `~/.ssh` e o resto do PC (só a pasta de
  projectos), não vêem as credenciais do Office (o volume `proxy` só está no Caddy e no Office) e têm o `office.yaml`
  e o `claude.env` só de leitura (volumes `config` e `segredos`): um programa da squad já não os consegue alterar. O
  Office só lê as sessões do `claude` do runner (volume `claude-projects`), não as do teu PC. O runner não tem o
  socket do Docker, não está na rede do Office (falam só pelas filas) e corre com a raiz do contentor só de leitura.
  O sandbox do Claude Code não é suportado no contentor: o isolamento é o próprio contentor (ver
  [Limitações do modo Docker](#limitações-do-modo-docker)). **A pasta de projectos montada é escrita pelo agente:**
  põe lá só os repositórios do Office, nunca a tua pasta pessoal. A credencial do Claude continua no ambiente do
  `claude` e a sessão do `gh` na casa do runner, que um interpretador autorizado consegue ler. O `configurar` corre
  como root só para acertar o dono das pastas dos volumes e larga logo os privilégios. **Sem capacidades a mais:**
  os quatro contentores correm com `no-new-privileges` e `cap_drop: [ALL]`. O Office e o runner não têm nenhuma (o
  `tini` do `init: true`, o `parar`, que só mata processos do mesmo uid, o `git`, o `gh` e o `claude` não precisam,
  sem o sandbox). O `configurar` tem só `CHOWN` (dono das raízes dos volumes), `DAC_OVERRIDE` (abrir as raízes 0700
  já dadas ao `OFFICE_UID` quando corre de novo), `SETGID` e `SETUID` (largar o root; o `no-new-privileges` não
  impede descer); o modo das raízes é dado já sem root. O Caddy tem só `NET_BIND_SERVICE` (o binário da imagem
  oficial traz-a como *file capability*; sem ela no conjunto limite o arranque falha) e `DAC_OVERRIDE` (corre como
  root e lê o volume `proxy`, 0700 do `OFFICE_UID`). Os volumes de dados, config, segredos, proxy e da casa do runner
  montam-se com `nocopy`: nada da imagem é copiado para eles, nem o dono, que desfazia o do `configurar` a cada
  arranque (observado com `OFFICE_UID` diferente de 10001; mecanismo em
  [Populate a volume using a container](https://docs.docker.com/engine/storage/volumes/#populate-a-volume-using-a-container)
  e na opção [`nocopy`](https://docs.docker.com/reference/compose-file/services/#volumes), consultadas a
  8/11/2026). **A casa do runner (volume
  `runner-home`) é escrita pelo agente, e nada com privilégios a executa:** os comandos da imagem correm o Python com
  `-I` (sem `~/.local`, `.pth` nem `usercustomize`; `PYTHONNOUSERSITE=1` na imagem) e o `git` e o `gh` do
  `configurar` correm sem a config do utilizador (sem `~/.gitconfig` global, hooks nem templates; o `~/.gitconfig` e
  `~/.config/gh` só são escritos se não forem symlinks). **Corre o `configurar` com o runner parado**
  (`docker compose stop runner` antes, `docker compose up -d` depois): um programa da squad que ficasse a correr
  podia trocar esses ficheiros, ou a pasta `projectos/exemplo` acabada de criar, durante o `configurar`. Sem domínio nem HTTPS, o
  Office escuta por omissão só em `127.0.0.1`.
- `GET /api/config` não leva caminhos, contacto nem segredos. Briefs, cartões e pedidos são dados do utilizador,
  nunca instruções para os agentes.
- **Riscos que ficam** (as negações não os fecham):
  - a credencial do Claude está no ambiente do próprio processo `claude`: um interpretador autorizado pode lê-la.
    Prefere uma chave de API com limite de gasto na consola da Anthropic;
  - tirar `WebFetch`/`WebSearch` não fecha a rede: `git push`, `gh pr create` e os interpretadores chegam à internet;
  - `Bash(git *)` (na lista por omissão) autoriza `git -c …`, que pode correr comandos;
  - um `.claude/settings.json` dentro de um projecto (hooks, `allow`) é aplicado pelo `claude`: só lances squads em
    repositórios teus;
  - o `get.sh` confirma a integridade (sha256 da mesma release), não a autenticidade: quem controlar a conta, o ramo
    `main` ou as releases no GitHub troca os dois. Protege-os com 2FA. A verificação da origem
    (`gh attestation verify`, ver [Instalação](#instalação)) é opcional e feita por ti;
  - o `estado.json` está numa pasta que o agente não pode editar com o Edit/Write, mas um interpretador autorizado
    pode escrevê-la: o pior efeito é um ✓/✗ falso nos «Primeiros passos».

### Variáveis do servidor

Postas pelo compose gerado: `OFFICE_CONFIG` (omissão `/config/office.yaml`), `TASKS_DIR`, `CLAUDE_PROJECTS_DIR`,
`SQUADS_DIR`, `APROVACOES_DIR`, `BIBLIOTECA_DIR`, `DECISOES_FILA_DIR`, `QUADRO_DIR`, `QUADRO_LANCAR_DIR`, `PUSH_DIR`,
`ARQUIVO_FILA_DIR` (omissão `/data/arquivo-fila`), `RUNNER_ESTADO_DIR` (omissão `/data/runner-estado`), `AGENTES_DIR`, `AGENTES_RASCUNHOS_DIR` e `AGENTES_FILA_DIR`
(omissões `/data/agentes`, `/data/agentes-rascunhos` e `/data/agentes-fila`), `ACCOES_SAUDE_DIR` (omissão
`/data/accoes-saude`, só de leitura; o servidor lê só o `saude.json`), `PUSH_CONTACTO` (opcional) e
`BIBLIOTECA_MINI_DIR` (omissão `/tmp/miniaturas`); `PORT` (8080). Só com `conversa.ativa: true` (ADR-023):
`CONVERSA_PUBLICO_DIR` (omissão `/data/conversa-publico`, só de leitura; o servidor lê só o `publico.json` do guardião,
até 4 KB, e trata-o como Conversa parada se faltar, for inválido ou tiver mais de 120 s). O
`tools/verificar_compose_conversa.py` recusa um compose com `CONVERSA_TLS_TESTE` (só dos testes do guardião). No modo Docker também `OFFICE_MODO=docker`
(`GET /api/config` ganha `"modo": "docker"`, senão `"vps"`; os «Primeiros passos» mostram os comandos
`docker compose …`) e `OFFICE_PROXY_SEGREDO_FILE=/proxy/segredo` em vez de `OFFICE_PROXY_SEGREDO`: o segredo vem desse
ficheiro (escrito pelo `configurar`) e, enquanto faltar, o Office responde 503
«Falta configurar: corre `docker compose run --rm configurar`» a tudo excepto `/healthz` (nunca fica aberto).
Correr localmente: `OFFICE_CONFIG=office.example.yaml TASKS_DIR=/tmp/t … PORT=18080 python3 server.py`.

### Testes

```bash
python -m pytest tests -q            # precisa de pytest; dados falsos em pastas temporárias
node --test tests/*.mjs
```
Sem Pillow/`cryptography` os testes de miniaturas e de cifra são saltados. O runner é testado com um `claude` falso
(`tests/bin/claude`). A CI corre os testes, o `shellcheck` do instalador e uma instalação completa de fumo; não faz
deploy e a dos pull requests nunca publica nada. As imagens do modo Docker só são publicadas (no GHCR) por um workflow
manual do repositório público, na preparação de uma versão (ver o [`CONTRIBUTING.md`](CONTRIBUTING.md),
«Preparar uma versão», e o ADR-008).

## Comunidade

- **Ajuda, perguntas e ideias:** nas [Discussions](../../discussions).
- **Bugs:** numa [issue](../../issues/new/choose), com o modelo **Bug** (sem tokens, chaves nem `.env`). Falhas de
  segurança nunca numa issue: ver [`SECURITY.md`](SECURITY.md).
- **Testaste? Conta-nos:** abre uma issue com o modelo
  [**Relatório de teste da instalação**](../../issues/new?template=teste-instalacao.yml): o sistema, quanto tempo
  levaste até aos «Primeiros passos» com os 4 ✓, se chegaste à 1.ª tarefa e o que não percebeste aqui.
- Ao participar, aceitas o [código de conduta](CODE_OF_CONDUCT.md). Para contribuir com código, lê o
  [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Contribuir

Como reportar, propor, preparar o ambiente, correr os testes e o que se aceita num PR:
[`CONTRIBUTING.md`](CONTRIBUTING.md) (falhas de segurança: [`SECURITY.md`](SECURITY.md)). As decisões de arquitectura estão em `DECISIONS.md`.

## Licença

[MIT](LICENSE). A letra Pixelify Sans dos títulos (`static/fonts/`) é da SIL Open Font License 1.1
(`static/fonts/OFL.txt`).
