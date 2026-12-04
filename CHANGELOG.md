# Changelog

## Lite 0.7.2 (2026-12-04)

Correcção. `versao: 1` do `office.yaml`, os contratos v1 e o `/api/state` não mudam.

- **A estimativa da barra de progresso volta a aparecer com tarefas arquivadas:** a estimativa (mediana das últimas
  concluídas, mínimo 5) e as concluídas do dia («O meu dia», histórico) só contavam os estados de concluída; desde que
  o `dev_task.py cleanup` e a limpeza do Lite (ADR-025) gravam `arquivada` por cima do estado final, as tarefas
  deixavam de contar e a estimativa desaparecia. Agora uma tarefa `arquivada` conta se o `status_antes_arquivo` era de
  concluída ou, sem esse campo (arquivadas antes de 2/12/2026), se tem PR (`pr` ou `pr_url`) e `finished_at`;
  arquivadas depois de erro, incompletas ou interrompidas não contam (`server.concluida`). O estado mostrado no Quadro
  não muda.
- **A limpeza do Lite guarda o estado anterior:** ao arquivar, o `runner/limpeza.py` grava `status_antes_arquivo`
  (como o `dev_task.py`).
- **O runner aceita o token da subscrição `sk-ant-oat02-`:** o Claude Code 2.1.332 avisa que o prefixo do
  `CLAUDE_CODE_OAUTH_TOKEN` pode passar a acabar em `oat02-` além de `oat01-`. O runner (`lancador.CRED_OAUTH`) e o
  `configurar.py` do modo Docker recusavam-no e a tarefa fechava em «erro»; agora aceitam `sk-ant-oat` com dois
  algarismos e `-` (`oat01-`, `oat02-`…). A chave de API continua a recusar qualquer `sk-ant-oat…`. As pistas ao
  utilizador (runner, `configurar.py`, `install.sh`, README) dizem «`sk-ant-oat01-` (ou `oat02-`)».

## Lite 0.7.1 (2026-12-01)

Correcção. `versao: 1` do `office.yaml`, os contratos v1 e o `/api/state` não mudam.

- **Pedidos de acções já não dizem «Aprovar só regista»:** nos pedidos de acções (ADR-021,
  `accoes-<squad>-AAAAMMDD-N.md`) aprovar uma linha executa a acção pelo serviço `accoes`, mas desde a 0.6.1 o selo
  das linhas sem `[lança: …]` dizia «Aprovar só regista». Agora diz «⚡ Aprovar executa esta acção», alinhado com o
  cartão da Conversa («Aprovar executa agora: …»); nos outros pedidos fica «Aprovar só regista». O teste do nome do
  pedido é o mesmo que já escondia «Aprovar todas» (`LANCA.accoes`, em `static/lanca.js`).
- **`/?demo=fluxo` sem saltos na sala 3/4:** na 0.7.0 as personagens teleportavam (o Pixel aparecia sentado, o Tomé
  nunca se sentava a testar, a Lupa aparecia sentada, o sofá esvaziava de uma vez, o Maestro sumia aos 80 s). O ciclo
  passa de **90 s a 120 s** para cada fase de trabalho dar para entrar a andar e ≥ 3 s sentado com o sinal; a ordem e o
  conteúdo das fases não mudam. Capturas antes/depois e a folha dos segundos em `docs/capturas/sala-fluxo-071-*`.
- **Sala 3/4 no uso real** (adenda ao ADR-026/027; a vista de frente não muda): lugares fixos no sofá (quem volta ao
  trabalho não baralha os outros; o excedente sai e não volta), quem passa do limite de 2 a andar espera a vez em vez
  de saltar para o destino, uma caminhada nova espera pela anterior, o gestor sai a andar depois de uma aprovação sem
  tarefa e a luz só apaga quando sai o último. Teste novo `tests/demo_fluxo_saltos_test.mjs`.

## Lite 0.7.0 (2026-12-01)

A sala ganha vida (ADR-026 e ADR-027, fases 1–6 do parecer de 28/11), a vista 3/4 (ADR-028) e o modo demonstração
`fluxo`. `versao: 1` do `office.yaml` mantém-se, com uma chave opcional nova (`squads[].vista`); os contratos v1 (fila de decisões, `cartoes.json`, pedidos de lançamento, push) não
mudam. O `/api/state` só ganha um campo aditivo: `squad` em cada item de `aprovacoes`.

- **Sala em 3/4 com a planta A+ do Squad Office (ADR-028):** por omissão a sala é desenhada vista de cima, com a pose de
  costas, o andar até 15 s e a paleta de 32 cores do Office. A Dev fica em 2 ilhas 2×2 cheias e uma bancada com o lead
  no topo (o Faz-Tudo e o Biscate só quando chamados, +64 u); qualquer outra squad (modelos, conversa, leads de
  Marketing/R&D/Support) numa sala genérica só com as secretárias do lead e de quem foi chamado, de 1 a 20 lugares
  (alturas 350/414/538/602 u; depois partilham), com cantos de reunião e arquivo pelo espaço livre. Sem secretárias
  vagas. Placas com «…» e desempate; o texto do balão no `<title>`, `aria-label`, `#who` e painel «Agora»; palmas a
  1 troca/s. Medido com o `medir()` do parecer: corredor ≥ 1,2 figura, entrada da copa 1,9, chão livre ≥ 57 %; nós do
  SVG da Dev 926 → 522. Módulos a pedido (`sala_cima.js`, `sala_cenario.js`, `sala_planta.js`, `sala_arte.js`:
  ≈ 25 KB com gzip, um só `Promise.all`); `sala_lugares.js` sai.
- **`squads[].vista`** (`cima`, omissão, ou `frente`): `frente` volta ao desenho de frente, igual byte a byte ao 0.6
  (teste com fixtures). `versao: 1` mantém-se.

- **Gestos por ferramenta:** na sala só está quem a tarefa chamou e ainda não acabou (os outros: cadeira vazia e
  monitor desligado). O monitor mostra um ícone fixo 5×4 do que cada um faz (ler, editar, terminal, testes, web,
  delegar, pensar), com cores próprias para testes, terminal e ler/web; nada pisca (sem opacidade a alternar).
- **Quem trabalha volta a escrever** (adenda ao ADR-026, porta do Office #78): as mãos alternam 1 px com `transform`
  e `steps(1)`: 4 trocas/s a editar ou no terminal, 2/s a correr testes e no resto; a ler só a cabeça mexe. Paradas
  na pose de escrever com «reduzir movimento», «Animações» desligado e o separador escondido; na copa ninguém escreve.
- **«Precisa de ti» na sala:** com uma aprovação em aberto da squad, o gestor levanta-se de mão no ar com um «!» âmbar
  (5 pulsos lentos, depois fixo) e um contorno âmbar fixo à volta da secretária, por cima do CI vermelho, também
  com a sala apagada; tocar nele (ou Tab + Enter) abre a aprovação mais antiga.
  O pedido diz a squad com a chave opcional `squad:` no frontmatter; sem ela (ou com uma squad desconhecida) conta
  na 1.ª sala. É o único âmbar a pulsar na sala.
- **Festa e alarme:** PR aberto = confete só sobre a secretária de quem o abriu e palmas do gestor; PR integrado =
  faixa curta sobre o quadro e, depois dela, a casa PR verde escura com ✓; CI vermelho = o feixe dá 2 voltas em 3 s e
  desaparece, a casa QA fica vermelha e o Testes levanta-se.
  Tudo ≤ 3 s e sem sons novos; o voo do documento (`fly`) sai.
- **Entradas e saídas:** quem é chamado entra pela porta e anda até à secretária; quem acaba volta à porta e sai; no
  máximo 2 a andar (os outros aparecem já sentados ou saem logo). Camada própria `#sala-vida` por cima do SVG, que o
  repaint a cada 8 s não refaz.
- **Ciclo da sala:** sem tarefa a correr, sala apagada (véu, monitores e candeeiros desligados, ✓ em quem trabalhou);
  «a preparar» acende-a com a entrada do gestor; no fim o último sai e apaga. Apagada ≠ noite (a noite é só a janela
  e a hora). O `aria-label` da sala diz «sala apagada» e «precisa de ti: N aprovação(ões)».
- **Copa para quem já entregou (ADR-027):** quem acaba a sua parte com a tarefa a correr anda até à copa (sofá de 4
  lugares, máquina de café e tapete, na faixa de baixo entre a porta e o Ajudante) em vez de sair; os lugares vão pela
  hora de fim (empate pela ordem das secretárias) e, com a copa cheia, os outros saem pela porta. O gestor nunca vai.
  O ✓ e o nome ficam na secretária vazia; no fim da tarefa saem todos (também da copa) e a luz apaga; no histórico e
  com «reduzir movimento» só a pose final (a copa está vazia em qualquer tarefa parada). O `aria-label` diz «na copa:
  …». Sem chaves novas no `office.yaml` nem mudança dos contratos v1 ou do `/api/state`; arte em grelhas nossas no
  `sala_vida.js` (+≈ 4 KB, +≈ 1,5 KB com gzip).
- **Reduzir movimento:** com `prefers-reduced-motion`, «Animações» desligado no ⚙ ou o separador escondido, nada se
  mexe e a pose final aparece logo. Só mudanças entre duas sondagens animam (carregar, mudar de sala ou ver o
  histórico mostra logo a pose final). Código em `static/sala_vida.js` (≈ 18 KB, ≈ 7 KB com gzip, a pedido); o
  `index.html` fica mais pequeno (≈ −2 KB). `/?demo=1` ganha uma aprovação de exemplo; o `/?demo=fluxo` mostra as
  fases novas com os eventos que já simulava.

- **Sala vazia durante comandos longos (correcção):** quem espera pelo resultado de uma ferramenta (um Bash longo:
  gravação, testes, build) conta como «a trabalhar» mesmo sem escrever no transcript há mais de 3 min, se o processo
  estiver vivo (heartbeat fresco do lançador; nas squads por meta, a regra do «vivo» que já existia), e fica sentado
  com o ícone dessa ferramenta. Vale para o lead e para os subagentes; delegar não conta (quem trabalha é o
  subagente). Deixa de contar no limite do «preso?» (25 min num Bash em 1.º plano, 10 min nas outras) e logo com o
  heartbeat parado ou ausente. Só se lê o que já se lia (o fim do transcript); do comando nada sai.

- **`/?demo=fluxo`:** uma tarefa inventada, «Agenda para uma barbearia», da ideia ao PR em ciclo de 90 s, com a squad
  inteira e as fases reais da fábrica: o brief em «A fazer», «a preparar», o líder lê e delega, SPEC (product-owner),
  PLAN (architect), backend e frontend em paralelo, QA (test-engineer; o code-reviewer encontra um problema, o
  backend corrige, testes verdes), PR aberto e CI verde, uma aprovação que chega e é aprovada sozinha, o cartão em
  «Feito» com o custo, e de novo. O Quadro abre só para ler e as Aprovações ficam à vista (os botões continuam
  bloqueados). Avisos no canto: no máximo um de cada vez (a aprovação primeiro), sai sozinho aos 4 s, nenhum no Quadro
  e todos limpos no recomeço. `&vel=` (0,25–8) acelera para gravar e `&t=` começa a meio do ciclo. Código em `static/fluxo.js`,
  carregado pelo `demo.js` só com `demo=fluxo`; nada chega ao servidor além do `GET /api/config`.

## Lite 0.6.2 (2026-11-28)

Arrumação do runner (ADR-025). `versao: 1` do `office.yaml` mantém-se (nenhuma chave nova) e os contratos v1 (fila de
decisões, `cartoes.json`, pedidos de lançamento, push) não mudam.

- **A tarefa aparece logo no Quadro:** a `meta.json` é escrita antes do `git worktree add`, com o estado novo
  `a preparar` (Em curso, sem selo), e passa a `a correr` depois do worktree, da cópia dos agentes e do estado do
  runner. Se a preparação falhar a partir daí, a tarefa fica em `erro` com o motivo em `issues` (o pedido recebe o
  erro como antes). Uma preparação interrompida (ex.: reboot durante a cópia) fecha em `erro` na passagem seguinte,
  nunca enquanto o processo que prepara está vivo; o `parar` numa tarefa a preparar fá-la fechar sem correr.
- **Limpeza diária das worktrees:** o runner remove o worktree, o branch local e a transcrição da sessão das tarefas
  paradas (heartbeat parado e nenhum `correr` vivo, não só o estado da meta) com o PR fundido (do mesmo repositório e
  aberto depois do início da tarefa), sem alterações a ficheiros seguidos, sem ficheiros novos por adicionar (salvo
  pastas de dependências e as cópias do runner) e com o HEAD local contido no último commit do PR (um squash também
  conta). A meta passa a `arquivada`. A transcrição fica se tiver `memory/`. PR fechado sem merge, sem PR, trabalho
  por enviar ou sem o estado do runner: fica, com um aviso no journal se estiver parada há mais de 7 dias. No máximo
  10 perguntas ao `gh` por passagem; cada passo falhado dá uma linha `limpeza: …` no journal e é tentado outra vez no
  dia seguinte; uma notificação resumida por dia. O estado do runner de uma tarefa não sai com a rotação enquanto o
  worktree existir, e passa a guardar o branch e as cópias de acções.
- **Testes:** `tests/test_runner_preparar.py` e `tests/test_runner_limpeza.py` (`git` real em pastas temporárias,
  `gh` falso), mais o Quadro e o Office com `a preparar`.

## Lite 0.6.1 (2026-11-23)

Aprovações que lançam bem à vista (ADR-024). Só muda a apresentação: a fila de decisões v1 e o formato das linhas
(`- [id] texto [lança: <slug>]`) não mudam, e `versao: 1` do `office.yaml` mantém-se.

- **Aprovações:** uma linha de `## Decisões` que acaba em `[lança: <slug>]` mostra o selo «▶ Aprovar lança a tarefa»
  com o nome do brief em texto simples, e o botão passa a «Aprovar e lançar» (para o leitor de ecrã, «Aprovar e lançar
  a tarefa <slug>»); a confirmação diz que lança. A marca crua deixa de aparecer no texto. As linhas sem marca dizem
  «Aprovar só regista». Com o lançamento desligado, o selo diz «Lançamento desligado: aprovar só regista» e o botão
  volta a «Aprovar». Depois de aprovada: «Aprovado: tarefa lançada», «Aprovado: à espera do lançamento» ou só
  «Aprovado». «Aprovar todas» não aparece num pedido com uma linha que lança (um lançamento, um clique).
- **Como o Lite sabe se lança:** pelo ficheiro `.lancar-aprovados.json` que o `lancar-aprovados` do kit escreve na
  pasta das decisões a cada volta (só leitura no Office). Sem ele, velho (> 10 min) ou inválido: desligado, a omissão
  do kit. Só as decisões que o kit criou contam como «lança». Uma marca malformada (duas marcas, slug fora da gramática
  do `lancar`, ou a marca fora do fim da linha) é tratada como sem marca, como o kit, que não a lança.
- **Conversa:** o cartão de aprovação diz «Aprovar executa agora: <acção resumida>»; nos lançadores, «Aprovar lança a
  tarefa <slug>». Os botões de aprovar ficam descritos por esse aviso (leitor de ecrã).
- **Testes:** parser da marca e sinal (`tests/test_aprovacoes_lanca.py`), `static/lanca.js` (`tests/lanca_test.mjs`),
  e2e em Chromium e WebKit (`tools/e2e_aprovacoes.mjs`; corre também no fim do `tools/e2e_conversa.mjs`) com capturas
  a 375 e 1440 px em `docs/capturas/aprovacoes-lanca-*.png`.

## Lite 0.6.0 (2026-11-23)

A Conversa (ADR-023), a voz e três fases de UX. `versao: 1` do `office.yaml` mantém-se (só uma chave nova opcional) e
os contratos v1 (fila de decisões, `cartoes.json`, pedidos de lançamento, push) não mudam. Guia novo:
`CONVERSA.md` (e `CONVERSA.en.md`); contrato em `docs/conversa-contrato.md`.

- **A Conversa (só modo VPS):** um chat no endereço próprio da Conversa (`conversa.site`), aberto por um botão no
  Office, que fala com o Claude Code do `dono`, o teu utilizador do servidor. A página e a API são servidas por um
  **guardião** no host: um utilizador de sistema próprio, **`office-conversa`** (sem casa nem shell), com a unit de
  sistema endurecida `office-conversa-guardiao.service`, o código em `/opt/office-conversa` (do root, conferido pelo
  `SHA256SUMS` no arranque) e o estado em `/var/lib/office-conversa`, que nem o `dono`, nem o assistente, nem o
  Office lêem. Ele guarda as chaves dos browsers, confere cada pedido e escreve os aceites numa pasta só dele; a ponte
  (`chat_host/ponte.py`, unit de utilizador `office-conversa.service`) só lê o que ele aceitou. O Office não está no
  caminho: as rotas `/api/conversa/*` dão 404 e só lê o `publico.json` do guardião para o botão. Cartão de aprovação
  para cada acção com efeito (modo `cartao`, omissão) ou as permissões do teu Claude Code com cartão só nos
  lançadores (modo `espelho`). Só abre com HTTPS. O código da Conversa é de uso único: regista um browser, que gera a
  sua própria chave aleatória e não extraível; as entradas seguintes são por desafio–resposta (sessão de 12 h) e cada
  pedido vai assinado (HMAC). Aviso obrigatório de que consome tokens da tua conta; o gasto do dia aparece no painel e
  nunca bloqueia. Permissões e voz no `instalar-conversa.sh`; o nome do assistente muda-se na própria Conversa.
- **Voz:** `desligada` (omissão), `local` (faster-whisper no host do `dono`) ou `externa` (fornecedor compatível com
  `/v1/audio/transcriptions`, com aviso de privacidade e custo; a chave só no `voz.env` do `dono`).
- **`instalar-conversa.sh`:** cria o utilizador `office-conversa` e instala o guardião e a ponte (pastas com ACL,
  código em `/opt/office-conversa`, código da Conversa, voz, units). Corre como root de uma cópia do Lite só do root
  (a release conferida com o `SHA256SUMS`, ex. em `/usr/local/src/office-lite-<versão>`): recusa uma cópia, a
  `--pasta` ou uma pasta acima delas, até `/`, que o Office ou o `dono` escrevam. `--tls externo|caddy` (omissão
  `externo`, com `--grupo-socket` obrigatório e sem o utilizador do Office; `caddy` mostra o aviso de que o TLS
  termina na `fabrica`), `--novo-codigo` (outro browser), `--revogar` (esquece os browsers registados),
  `--python <caminho>` para o Ubuntu 22.04 (o guardião e a ponte precisam de Python 3.11 ou mais: `python3.11`);
  `--verificar` mostra o que faria. Idempotente: o código da Conversa e o `voz.env` não se reescrevem sem pedido.
- **`office.yaml`:** bloco opcional `conversa` (`ativa`, `pasta`, `site`, `tls`; tabela no README). Com `ativa: false`
  (omissão) nada muda: o compose, `/api/config` e `/api/state` ficam iguais. Com `ativa: true`, o compose monta só
  `<pasta>/publico` no `office` (só leitura). Com `tls: externo` (omissão) o TLS termina num túnel teu ligado ao
  socket do guardião e o `caddy` não monta nada da Conversa; só com `tls: caddy`, `<pasta>/sock` e o
  `Caddyfile.conversa` no `caddy` (só leitura; o `Caddyfile` importa-o na última linha), com `--dominio` e sem o
  Traefik. `/api/config` ganha `"conversa": {"ativa", "url"}` e `/api/state` `"conversa": {"ativa", "nome",
  "pendentes", "dia_usd"}`.
- **Ícones:** os ícones do Office passam a SVG (um sprite no cabeçalho e no Replay).
- **UX, fase 1:** peça de estado (vazio, a carregar, erro) em todas as vistas, tokens de movimento e interruptor
  «Animações» (respeita `prefers-reduced-motion`).
- **UX, fase 2:** faixa «Agora» a 900 px ou menos, com as tarefas a correr.
- **UX, fase 4:** sons discretos e vibração (Android), com interruptor e volume nas Definições; nunca tocam com a
  página escondida nem antes do 1.º toque.
- **Quem actualiza (0.5.2 → 0.6.0):** corre o `get.sh` como sempre; os dados e o `office.yaml` ficam como estão e a
  Conversa fica desligada. Para a usar, ou se já a instalaste, volta a correr o `sudo ./instalar-conversa.sh` de uma
  cópia do Lite só do root (ver «Actualizar» no `CONVERSA.md`) e o `install.sh` (o `get.sh` avisa se encontra
  `/opt/office-conversa`). Sem a Conversa, nada a fazer.
  A imagem e o `compose.yaml` do modo Docker passam a 0.6.0; a Conversa não existe nesse modo.

## Lite 0.5.2 (2026-11-19)

Correcção do ensaio de agentes (achado A6 do teste D9). `versao: 1` sem chaves novas no `office.yaml`; os contratos v1
e o `ensaio.json` não mudam (o `motivo` continua a ser texto).

- **O ensaio encontra o agente:** com `--setting-sources user` o `claude` (2.1.x) não lê `.claude/agents/` do clone e
  o ensaio acabava sempre em «a IA falhou» («--agent '<nome>' not found»), deixando «Activar» desligado. O runner passa
  agora o agente inline por `--agents <ficheiro>` (descrição, instruções, `tools` e `model` do `.md`; ficheiro na pasta
  temporária, fora do clone, nunca em argv) e mantém `--setting-sources user`: o `.claude/settings.json` do projecto
  (hooks, permissões, MCP) continua a não carregar no ensaio.
- **Motivo das falhas da IA:** o stderr do `claude` deixa de ir para `/dev/null` nas acções do ⚙. Quando o ensaio
  falha, o `motivo` do `ensaio.json` (que a vista já mostra) leva a última linha do stderr, numa linha, até 200
  caracteres, sem os valores das variáveis de ambiente passadas ao `claude` e com segredos tapados; sem stderr, o
  `subtype` do resultado (por exemplo `error_max_turns`).
- As tarefas lançadas (com ou sem agentes do ⚙) não usam `--setting-sources` e lêem `.claude/agents/` do worktree:
  não tinham este problema.

## Lite 0.5.1 (2026-11-18)

Serviço de ações sem aviso repetido e com alerta no dashboard (ADR-022). `versao: 1` sem chaves novas no
`office.yaml`; os contratos v1 não mudam. Volume novo `accoes-saude` com o ficheiro `saude.json` (`v: 1`) e chave
opcional `accoes` no `/api/state` (ausente sem esse ficheiro).

- **Sem squads de negócio, sem avisos:** um `agentes/squads.json` que não existe (ou sem a pasta `agentes/`) passa a
  ser «sem squads» e já não enche o registo com «registo de squads ilegível» a cada minuto. Um registo que existe e
  não se usa (sem permissão, JSON inválido, symlink, grande demais ou formato errado) continua a parar o colector e o
  executor, com o aviso de sempre. Sem registo, o executor não executa nem recusa nada (os aprovados esperam).
- **Registo sem repetições:** o serviço `accoes` grava no fim de cada passagem completa `accoes-saude/saude.json`
  (hora e até 10 avisos de 200 caracteres, só textos fixos; `0644`, atómico, sem seguir symlinks) e só escreve no
  stderr o que muda: `aviso: <texto>` uma vez e `resolvido: <texto>` quando passa. As linhas `erro no
  colector|executor: <Tipo>` passam a sair como `aviso: erro no …`. Com o lock ocupado não grava nem resolve.
- **Alerta no dashboard:** o `office` monta o `accoes-saude` só de leitura (`ACCOES_SAUDE_DIR`, omissão
  `/data/accoes-saude`) e o servidor lê só o `saude.json`. Um problema do serviço aparece como alerta «Serviço de
  ações: …», ou «Serviço de ações parado desde HH:MM» se a última passagem tem mais de 10 minutos; sai sozinho quando
  passa, «Fechar» esconde-o enquanto for o mesmo, e não gera notificação do browser nem Web Push.
- **Volume novo `accoes-saude`:** só o serviço `accoes` o escreve (`/dados/accoes-saude`, variável `ACCOES_SAUDE`; no
  Docker faz o `chown` da raiz ao arrancar, `0755`); o `office` monta-o só de leitura em `/data/accoes-saude`; o runner
  não o monta. No VPS é a pasta `<dados>/accoes-saude`: o `install.sh` cria-a (`0755`) se faltar e o compose faz bind
  só de leitura dela; o `instalar-accoes.sh` dá-a ao `office-accoes` e junta-a ao `ReadWritePaths` da unit.
- **O office não monta o `accoes-entrada`:** as mensagens recebidas dos clientes e as `vista.json` ficam fora do
  alcance do office; do serviço, só vê o `saude.json` (ADR-022).
- **Verificador mais estrito:** `tools/verificar_compose_accoes.py` passa a falhar se outro serviço montar o estado do
  `accoes` (`accoes-estado`) e se o `office` montar `accoes-entrada`, `accoes-estado` ou `accoes-segredos`, ou o
  `accoes-saude` com escrita.
- **Fica de fora** (e porquê): notificação do browser, Web Push ou Telegram para estes avisos (o alerta no dashboard
  chega para um estado); botões para reiniciar ou verificar o serviço (continua `accoes verificar`); alerta para
  «serviço não instalado» (sem `saude.json` não aparece nada).
- **Actualizar:** no modo Docker, descarregar o `compose.yaml` novo, `docker compose pull` e `docker compose up -d`
  (o volume `accoes-saude` nasce e o `accoes` dá-lhe o dono); no VPS, `git pull`, `./install.sh` (regenera o compose
  e cria a pasta) e, com as acções ligadas, `sudo ./instalar-accoes.sh --dados …` de novo.

## Lite 0.5.0 (2026-11-18)

Squads de negócio e acções aprovadas (porte do Squad Office #40 e #42; ADR-020 e ADR-021). `versao: 1` sem chaves
novas no `office.yaml`; a fila `agentes-fila` ganha a acção `squad_conversa` (contrato v1, sem `"v"` novo) e os
contratos existentes não mudam. Documentação das acções na raiz: `ACCOES.md` e `ACCOES.en.md`.

- **Squad por conversa (#40):** «+ Squad» descreve o fim por palavras; a IA pergunta (até 3 rondas), propõe um modelo e
  a missão ou recusa com motivo. Sem ferramentas, 0,15 US$ por volta e 1,00 US$ por conversa, uma de cada vez, limpeza
  às 24 h. Segue o rascunho, ensaio e criar do 0.4.0.
- **Modelos `atendimento` e `comercial`:** só de leitura (sem `Bash`, `Edit`, `Write`, `WebFetch` nem MCP; `WebSearch`
  só no pesquisador do `comercial`). O lançador força este perfil nas squads de negócio, por cima de
  `runner.permission_mode` e `runner.ferramentas`; as mensagens recebidas vão para `entrada/mensagens/` do worktree.
- **Acções aprovadas (#42):** a squad propõe (catálogo fechado: `email_rascunho`, `email_responder`, `folha_linha`,
  `aviso_dono`), o runner cria o pedido nas Aprovações e só o que aprovares, linha a linha, é executado, por um serviço
  `accoes` com outro uid e as credenciais só dele. 3 acções ligadas por omissão; `email_responder` liga-se à mão.
  Pedidos válidos 48 h, limites por dia, retenção de 90 dias, livro mensal sem conteúdo.
- **Adaptado ao Lite:** o runner propõe e purga (em vez do script do host), o dia e o fuso vêm do `office.yaml` e ficam
  no registo do pedido, o runner lê `squads.json` (agora `0644`) e uma vista sem segredos (`accoes-entrada/…/vista.json`)
  em vez do volume do serviço, purgas automáticas, e serviço nos dois modos: Docker (arranca root só para o `chown`,
  larga para `ACCOES_UID:ACCOES_GID`, sem `init`) e VPS (`sudo ./instalar-accoes.sh`, utilizador `office-accoes`,
  timer systemd). `tools/verificar_compose_accoes.py` verifica que só o `accoes` vê o `accoes.env`. O `doctor` avisa
  de squads de negócio com a credencial de um plano de consumidor: para uso comercial automático, chave de API.
- **Risco residual S1 (ADR-021):** quem escreve como o utilizador do runner pode forjar pedido, registo e aprovação;
  a fronteira protege credenciais, conteúdo e destinatários, não a aprovação. Sem âncora fora do host nesta versão.
- **Fica de fora** (e porquê): Google Sheets (só folhas CSV locais; sem APIs de terceiros com credenciais); botões
  «anular» e «desfazer» e vista do livro nas Aprovações (fazem-se por `accoes anular|desfazer <sha>`); solução para o
  S1 (decisão do dono do projecto); avaliação real dos modelos com o `claude` verdadeiro e fixtures da casa (nunca na
  CI, que não tem credenciais); IMAP, SMTP e Telegram reais na CI (a CI usa falsos); credenciais das acções pelo
  `configurar` (escrevem-se com `accoes escrever-segredos`, sem eco); verificador de modelos com o argumento `modelos`.
- **Actualizar:** no modo Docker, `docker compose up -d` com o compose novo e `docker compose run --rm configurar`
  uma vez; no VPS, `git pull`, e `sudo ./instalar-accoes.sh --dados …` só se quiseres as acções.

## Lite 0.4.0 (2026-11-18)

Squads e agentes (porte do Squad Office #31, #33, #34, #36 e #37; ADR-017…019). `versao: 1` com uma chave opcional
nova; fila nova `agentes-fila` (contrato v1); os contratos existentes não mudam.

- **Squads e agentes** (no ⚙): ver agentes, modelo e skills de cada squad e mudá-los por pedido; o runner aplica na
  passagem seguinte, com backup e `sha256` do ficheiro visto. O runner copia os agentes da squad para o worktree de
  cada tarefa (o do repo ganha).
- **Agente por descrição:** rascunho de IA sem ferramentas, edição, ensaio só de leitura num clone descartável e só
  depois «Activar»; «Remover» com backup. Tecto de 10 USD por dia nas acções com IA.
- **Squad a partir de um modelo** (desenvolvimento, investigação, observação, conteúdo), com verificador dos modelos;
  **rotinas** que só ficam activas depois de aprovadas nas Aprovações, lançadas pelo runner e pausadas após 3 falhas.
- **`office.yaml`:** `squads[].modelo` (modelo da sessão principal da squad); recusa de caracteres invisíveis e erros
  sem o valor recusado.
- **Modo Docker:** três volumes novos; numa instalação antiga corre o `configurar` uma vez.
- **Fica de fora** (e porquê, ADR-017…019): instalar skills de fora (quarentena), registar projectos e criar squads no
  `office.yaml` pela fila (o runner não escreve a config; a vista dá o bloco a colar), desactivar agentes por
  `permissions.deny` («Remover» com backup cobre o caso), salas/lugares/`papeis` do esquema do Office, rascunho de
  rotinas por IA e ensaio pelo GitHub.

## Lite 0.3.0 (2026-11-18)

Office v3 no Lite (porte do Squad Office): escritório legível no telemóvel, barra de contadores, avisos, lista de
agentes, Actividade, O meu dia, Entregas, replay do dia, dia e noite e modo demonstração (ADR-013…016). Sem chaves
novas no `office.yaml` (`versao: 1`), contratos v1 iguais, nenhuma escrita nova no servidor e o runner sem mudanças.

- **Legibilidade:** cabeçalho numa linha; música, volume, tema, notificações e «Dia e noite» passam para o ⚙; letra
  ≥ 12 px e alvos de 44 px; letra Pixelify Sans (SIL OFL 1.1) só nos títulos. Escritório com ≈ 830 px no portátil.
- **Barra de contadores** «salas · agentes · a trabalhar · subagentes · à tua espera · falhas» e **avisos «precisa
  de ti»** com Responder/Ver, em vez da faixa de PR. «À tua espera» = aprovações em aberto + PRs (o Quadro mostra o
  mesmo número). Atalhos `P`, `?` e `/`.
- **Como acabou a execução (ADR-013):** recusas de ferramentas e erros da API no painel da tarefa, lidos do
  `claude.log`, com a dica de `runner.ferramentas`; o estado `interrompida` conta como falha.
- **Lista lateral** Tarefa | Agentes | Entregas, com pesquisa `/` e «Seguir»; Actividade em linhas; O meu dia com o
  tempo a trabalhar e à espera e «Ver tabela». **Entregas (ADR-014)**: `GET /api/entregas`, só ao abrir o separador.
- **Replay do dia (ADR-015):** `GET /api/replay?dia=`, até 6 dias atrás, a 60×/180×/600×, reconstruído das metas e
  dos transcripts, sem escrita nova. Progresso 4/7, linhas, modelo e ramo por agente.
- **Dia e noite** pelas horas no `fuso` da config (desligável no ⚙) e **modo demonstração** em `/?demo=1`.
- Separador do browser com o título do pedido; painel lateral com scroll próprio.
- **Interface em módulos (ADR-016):** `index.html` com tecto de 95 106 B (ficou com ≈ 76 KB); o resto em ficheiros
  estáticos carregados a pedido. Módulos novos do servidor: `entregas.py` e `replay.py` (no `Dockerfile`).
- **CI:** proposta em `docs/propostas-ci/ci-v3.patch` para compilar os módulos novos no passo «Python compila».

## Lite 0.2.0 (2026-11-17)

Docker rootless na VPS (ADR-009), documentação e modelos para os testers da comunidade (agora também em inglês) e a
Biblioteca rápida com arquivo dos documentos antigos (ADR-010…012). Os contratos v1 existentes e o `office.yaml`
(`versao: 1`) não mudam; há um contrato novo (a fila do arquivo, `v: 1`) e uma chave opcional nova
(`biblioteca[].arquivo_dias`).

### Biblioteca rápida e arquivo (ADR-010, ADR-011, ADR-012)

- **Biblioteca rápida** (porte do Squad Office): o índice é refeito numa thread passados 60 s e os pedidos respondem
  com o anterior (só o 1.º depois do arranque espera; o servidor começa-o ao arrancar). `/f/`, `HEAD /f/` e `/mini/`
  nunca esperam pelo índice: sem ele, ou com ele velho, validam o caminho directamente no disco com as mesmas regras
  (pasta a pasta com `O_NOFOLLOW`). A lista leva `ETag` fraco e `Cache-Control: private, no-cache` (antes `no-store`)
  e responde `304` sem corpo quando nada mudou; o browser deixa de a pedir com `no-store`. Os pedidos de aprovação só
  se relêem quando mudam e as ligações item ↔ pedido saem de um índice invertido. Corpo da lista, `/item`, `/zip` e
  `/f/` iguais byte a byte aos da 0.1.4 sobre as mesmas fixtures (`tests/fixtures/biblioteca_0_1_4.json`).
- **`arquivo.py`:** as regras de caminho da Biblioteca (allowlist, denylist, profundidade, varrimento) passam para um
  módulo só com stdlib, partilhado pelo Office e pelo runner, com o contrato da fila do arquivo, o `REGISTO.tsv` e as
  protecções.
- **Arquivar e repor** no detalhe de um documento ou lote de uma fonte `biblioteca:` (com confirmação); chip «Ver
  arquivados» (`GET /api/biblioteca?arquivo=1`). O Office só grava um pedido em `<dados>/arquivo-fila/` (`POST
  /api/biblioteca/arquivo`: 202, 400, 409, 429 com 50 pendentes, 503); o runner move para `<fonte>/.arquivo/` (tudo ou
  nada, nunca sobrescreve nem apaga), responde em `<id>.feito.json` e regista no `<fonte>/.arquivo/REGISTO.tsv`.
  Protecções: citado por um pedido de aprovação pendente, ou alterado há menos de 48 h. O `/item` ganha `arquivo`
  (arquivável, arquivado em/motivo, pedido pendente, motivo do último erro).
- **Links antigos:** `/f/`, `/mini/`, `/zip` e `/item?id=` de um item arquivado abrem a partir da `.arquivo/` (mesmo
  id), com «Arquivado em … · …»; reposto, volta a abrir pelo mesmo link.
- **Git e push seguro:** numa fonte que é um repositório git dentro de `<dados>/biblioteca`, o arquivo vai num commit
  próprio `chore(arquivo): N ficheiros` (caminhos por stdin, sem hooks) e só se faz push no ramo do `origin/HEAD` com 0
  atrás e 1 à frente; senão `AVISO: sem push em <fonte>: <motivo>` no log do runner.
- **Arquivo automático (opt-in):** `biblioteca[].arquivo_dias` (7–3650) numa fonte; no máximo 1× por dia, com as
  protecções do manual e mais duas (citado por um pedido alterado há menos de 14 dias; já reposto alguma vez). Sem a
  chave nada se arquiva sem pedido.
- **Mounts e instalação:** `arquivo-fila` é a única pasta nova com escrita no contentor do Office (`biblioteca`
  continua só de leitura); o instalador, o `configurar` e o runner criam-na e o agente não a pode editar (negação
  `Edit`). **Modo Docker, ao actualizar da 0.1.x:** corre uma vez `docker compose run --rm configurar` (o volume novo
  nasce do root; até lá o «Arquivar» dá 503).

### Docker rootless (VPS)

- **README, «Docker rootless»** (pt e en): o caminho recomendado na VPS. O grupo `docker` equivale a root; com o
  Docker rootless o Office e as squads correm com um utilizador sem `sudo`. O que faz quem tem `sudo` (pacotes,
  desligar o Docker de sistema, `ip_unprivileged_port_start=80`, *linger*, `ufw`) e o que faz o utilizador do Office
  (`dockerd-rootless-setuptool.sh install`, só por `ssh`), limitações, como passar uma instalação existente e como
  desfazer (o `uninstall` não apaga os dados: `rootlesskit rm -rf ~/.local/share/docker`). Testado numa VPS com
  Ubuntu 26.04.1 (13/11/2026); o `get.sh` em rootless e a `ufw` activa ficam por testar. O grupo `docker`
  continua a funcionar; o modo Docker (PC) não muda.
- **`install.sh`:** detecta o Docker rootless; recusa sem as portas 80/443 permitidas (mostra o comando para quem tem
  `sudo`); grava `OFFICE_UID=0`/`OFFICE_GID=0` no `.env` e troca-os ao mudar de modo (rootless ↔ grupo `docker`; um
  valor à mão fica); activa o contexto `rootless` quando o `docker` só chega ao daemon pelo `DOCKER_HOST`; sem acesso
  ao Docker recomenda o rootless; sem o `gh`, diz que quem tem `sudo` o instala; avisa quem está no grupo `docker`; no rootless o aviso do *linger* diz que o Office
  também pára.
- **`doctor`:** «Docker rootless a responder» ou «Docker a responder (grupo docker)»; no rootless verifica as portas
  80/443 (sysctl ou `setcap` no `rootlesskit`) e `OFFICE_UID=0`; com o Docker parado diz `systemctl --user start
  docker` ou `dockerd-rootless-setuptool.sh install`; uma linha `⚠` (não conta para o código de saída) avisa quem está
  no grupo `docker`.
- **Compose do modo VPS:** o serviço `office` corre com `cap_drop: ALL` e `no-new-privileges` (no rootless o
  contentor corre como uid 0, o teu utilizador no host).

### Added

- **`CONTRIBUTING.md`:** reportar um bug, propor ideias (Discussions), preparar o ambiente e correr os testes, estilo
  dos commits e o que se aceita num PR (o modo VPS é o caminho principal). A preparação de uma versão (mantenedores)
  passa do README para aqui.
- **`CODE_OF_CONDUCT.md`:** Contributor Covenant 2.1, tradução oficial «Português» (consultada a 9/11/2026); as
  queixas fazem-se em privado por e-mail (o endereço está na secção «Cumprimento»). Também se pode usar o *Report
  content* do GitHub, mas num repositório de uma conta pessoal esse reporte vai para o suporte do GitHub, não para os
  mantenedores (docs.github.com, «Managing how contributors report abuse in your organization's repository»,
  consultada a 10/11/2026: o reporte aos mantenedores só existe em organizações).
- **Modelos de issue** (`.github/ISSUE_TEMPLATE/`): `bug.yml` (modo, versão, sistema e Docker, saída do `doctor`, com
  aviso para não colar segredos), `teste-instalacao.yml` (relatório de um tester) e `config.yml` (sem issues em
  branco; ideias e perguntas nas Discussions, falhas de segurança pelo `SECURITY.md`).
- **README, «Comunidade»:** onde pedir ajuda e reportar, código de conduta e «Testaste? Conta-nos». A secção
  «Contribuir» passa a apontar para o `CONTRIBUTING.md`.
- **`CONTRIBUTING.md`, «Como entra o teu PR»** e **`.github/pull_request_template.md`:** o repositório público é
  gerado a cada versão, por isso um PR aceite é aplicado pelos mantenedores (com `Co-authored-by` e, com acordo,
  menção aqui) e fechado com ligação à versão que o inclui.
- **README, Windows Home:** a página do Docker Desktop para Windows (consultada a 9/11/2026) só lista Pro, Enterprise
  e Education nos requisitos, mas diz que o Home corre contentores Linux, os únicos que o Lite usa; os modelos de
  issue pedem a edição do Windows.
- **Testes:** a árvore pública (`scripts/preparar-publico.sh`) leva os ficheiros novos e eles passam no filtro de
  nomes internos e caminhos pessoais.
- **Documentação em inglês (fase A):** `README.en.md`, `CONTRIBUTING.en.md` e `SECURITY.en.md` (tradução dos
  ficheiros PT, com os mesmos comandos, blocos de código e caminhos; o texto do ecrã fica em PT, com a tradução entre
  parênteses, porque a interface ainda é só PT) e `CODE_OF_CONDUCT.en.md` (Contributor Covenant 2.1 original em
  inglês, consultado a 9/11/2026, com a mesma regra de queixas: o mesmo e-mail, e o *Report content* vai para o
  suporte do GitHub). Cada par tem no topo
  a ligação `🇬🇧 English | 🇵🇹 Português`; o `README.md` continua em PT, com as mesmas secções e âncoras.
- **Modelos bilingues:** os modelos de issue, o `config.yml` e o modelo de PR passam a ter os rótulos e as
  descrições «PT / EN» no mesmo formulário.
- **Issues, discussões e PRs em português ou em inglês** são bem-vindos (`CONTRIBUTING.md` e `CONTRIBUTING.en.md`).
- **Relatório de teste legível por script** (`teste-instalacao.yml`): etiqueta `teste-instalacao` automática, título
  `[Teste] `, aviso no topo (relatório público; sem tokens, chaves, palavras-passe nem e-mails; tapar na saída do
  `doctor`; falhas de segurança pelo `SECURITY.md`) e campos com `id` e rótulos «PT / EN» estáveis e únicos: sistema,
  versão do sistema (com a edição do Windows), versão do Lite, memória, Docker já instalado, as 4 verificações dos
  «Primeiros passos» (caixas com os textos do ecrã), ajuda, 1.ª tarefa, minutos até aos 4 ✓, o que correu mal, o que
  não se percebeu no README e a saída do `doctor`. Saem o modo e o custo do Claude. O corpo de exemplo que o GitHub
  gera fica em `tests/fixtures/issue-teste-instalacao.md` (contrato para quem conta os relatórios) e um teste
  confirma que os rótulos do formulário e os da fixture batem.
- **Árvore pública e CI:** o e-mail das queixas é a única excepção à lista de nomes internos, só nos dois códigos de
  conduta (o `preparar-publico.sh` aceita a linha só se, sem o e-mail, já não tiver nomes; o `git grep` de nomes do
  `ci.yml` deixa de ver os dois códigos de conduta). As ligações do formulário vão para as categorias Ajuda e Ideias.
- **Testes:** paridade entre cada `.en.md` e o PT (o mesmo número de secções `##` e os mesmos blocos de código, byte a
  byte), ligações cruzadas, âncoras internas, modelos bilingues e a árvore pública com os ficheiros em inglês.

## Lite 0.1.4 (2026-11-09)

Modo Docker para Windows, macOS e Linux (Docker Desktop). O modo VPS, os contratos v1 e o `office.yaml`
(`versao: 1`) não mudam. Endereços fixados passam a `MozThinker/squad-office-lite/v0.1.4`. As propostas de CI ficam em
`docs/propostas-ci/` (fora da árvore pública) e são activadas em `.github/` por quem tem permissão (ADR-008).

### Added

- **Modo Docker (no PC):** o Office, o Caddy e o runner em contentores no Docker Desktop, com um ficheiro
  (`compose.yaml` da release) e três comandos: `docker compose run --rm configurar`, `docker compose up -d` e
  `http://localhost:8080`. README, «No teu PC (Windows, macOS, Linux) com Docker Desktop»: requisitos do Docker
  Desktop (páginas oficiais consultadas a 8/11/2026), Compose ≥ 2.23.1, `.env` opcional a partir do `env.example`
  (`OFFICE_ENDERECO`, `OFFICE_PORTA`, `OFFICE_PROJECTOS`, `OFFICE_UID`/`OFFICE_GID`), editar o `office.yaml` e pôr
  ficheiros na Biblioteca com `docker compose cp`, actualizar, desinstalar e limitações.
- **`Dockerfile.runner`:** imagem do runner sobre `python:3.13-slim-trixie` fixada por digest, com `git`, `gh`
  2.103.3 e `claude` 2.1.311 (canal stable) por download directo com sha256 por arquitectura (amd64, arm64);
  utilizador `office` 10001:10001, sem `sudo`; comandos `ciclo` (omissão), `doctor`, `parar` e `configurar`.
- **`office_runner.py ciclo [--intervalo S] [--passagens N]`:** passagens a cada 60 s sem systemd; relê o
  `office.yaml` em cada volta, uma excepção não pára o ciclo, recolhe os filhos terminados (sem *zombies*) e
  `SIGTERM`/`SIGINT` acabam-no no fim da passagem em curso.
- **`runner/configurar.py`** (serviço `configurar`): pergunta, só o que falta, utilizador e palavra-passe do Office
  (hash bcrypt), projectos (repositórios git da pasta de projectos, ou o `exemplo`), nome e e-mail dos commits,
  credencial do Claude (1 chave de API, 2 token da subscrição colado pelo leitor, 3 agora não) e token do `gh` (por
  stdin ao `gh auth login --with-token`). `--palavra-passe`, `--projectos`, `--credenciais` e `--gh` refazem só essa
  parte; `--sem-perguntas` lê o ambiente (CI).
- **`gerar_compose.py --modo docker`** e **`compose.example.yaml`** (= saída do gerador): volumes nomeados, redes
  `office` e `runner`, só o Caddy com porta, Caddyfile em `configs` (`Caddyfile.docker`) com os segredos lidos por
  `{file./proxy/…}`. O `--modo vps` (omissão) dá os mesmos bytes de antes.
- **`doctor` no modo Docker** (`docker compose exec runner doctor`): `office.yaml`, `claude`, credencial, `gh`, cada
  projecto em `/projectos` (git e gravável), ciclo vivo (`estado.json` < 3 min); cada ✗ com o comando
  `docker compose …`.
- **Office:** `GET /api/config` ganha `"modo": "vps"|"docker"`; os «Primeiros passos» e a faixa «O runner não dá
  sinal» mostram os comandos `docker compose …` no modo Docker.
- **Propostas de CI:** job `fumo-docker` em `docs/propostas-ci/ci.yml` (constrói as duas imagens localmente, nada
  publicado) e `docs/propostas-ci/imagens.yml` (só no repositório público, à mão: imagens amd64+arm64 no GHCR,
  atestadas, e `compose.yaml` fixado por digest e `env.example` atestados e anexados à release em rascunho).

### Security

- **A pasta dos projectos só muda de dono se for de root e estiver vazia** (criada pelo Docker): uma pasta do host
  com conteúdo (ex.: `/srv`) apontada por `OFFICE_PROJECTOS` nunca leva `chown`.
- **Nada com privilégios executa o que a squad escreve no `runner-home`:** os comandos da imagem correm com
  `python3 -I` e `PYTHONNOUSERSITE=1`; os `git`/`gh` do `configurar` correm sem a config global do utilizador
  (`GIT_CONFIG_GLOBAL=/dev/null`, `core.hooksPath=/dev/null`, `init --template=`) e recusam symlinks em `~/.gitconfig`
  e `~/.config/gh`. Editar o `office.yaml` no PC passa por `configurar --office-yaml`, que larga os privilégios antes
  de ler e validar o ficheiro.
- **Segredo do proxy por ficheiro:** com `OFFICE_PROXY_SEGREDO_FILE` (modo Docker), o Office lê o segredo do volume
  `proxy` e, enquanto falta, responde 503 «Falta configurar: corre `docker compose run --rm configurar`» a tudo
  excepto `/healthz`: nunca fica aberto.
- **Isolamento do modo Docker:** o runner e o agente não vêem a casa do utilizador, o `~/.ssh` nem as credenciais do
  Office (volume `proxy` só no Caddy e no Office); `office.yaml` e `claude.env` só de leitura no runner; sem socket do
  Docker, `privileged` nem `network_mode: host`; o runner fora da rede do Office. O `configurar` corre como
  root só para o `chown` das raízes dos volumes e larga os privilégios. Segredos nunca em argv, ambiente de filhos nem
  saída.
- **Capacidades mínimas no modo Docker:** `no-new-privileges` e `cap_drop: [ALL]` nos quatro serviços; o Office e
  o runner sem nenhuma; `cap_add` só no `configurar` (`CHOWN`, `DAC_OVERRIDE`, `SETGID`, `SETUID`: dono das raízes
  dos volumes e largar o root) e no Caddy (`NET_BIND_SERVICE`, file capability do binário da imagem oficial, e
  `DAC_OVERRIDE`, para ler o volume `proxy` sendo root), cada uma justificada num comentário do compose.
- **`DISABLE_AUTOUPDATER=1`** no ambiente do `claude` no modo Docker (versão fixada na imagem); no modo VPS a lista
  branca não muda. `claude.env`/`runner.env` lêem-se de `OFFICE_SEGREDOS_DIR` quando definido, com as mesmas regras e
  as negações por omissão nesse caminho.
- **Sandbox do Claude Code não suportado no contentor:** o isolamento é o contentor, como no contentor de referência
  da Anthropic ([Development containers](https://code.claude.com/docs/en/devcontainer) e
  [Sandboxing](https://code.claude.com/docs/en/sandboxing), consultadas a 8/11/2026). README, «Segurança», com o
  parágrafo do modo Docker.

### Fixed

- **Modo Docker com `OFFICE_UID`/`OFFICE_GID` diferentes de 10001** (teste numa VPS Linux): o runner falhava
  (`Permission denied` em `/dados/tasks`, `PermissionError` em `/dados/runner/.lock`) e o Office respondia 503 «sem
  pasta do quadro». As pastas da imagem do runner eram `0750` de 10001 e o Docker voltava a copiar para cada volume
  vazio o dono do ponto de montagem da imagem a cada arranque, desfazendo o `chown` do `configurar` (observado;
  mecanismo em [Populate a volume using a container](https://docs.docker.com/engine/storage/volumes/#populate-a-volume-using-a-container),
  consultada a 8/11/2026). Agora todos os volumes, salvo `caddy-data`/`caddy-config`, montam-se com `nocopy`
  ([`nocopy`](https://docs.docker.com/reference/compose-file/services/#volumes), consultada a 8/11/2026), a imagem
  do runner tem as pastas-pai e os pontos de montagem de root `0755`, e o `configurar` dá o dono (como root) e o modo
  (já sem root: `0700` em `proxy`, `segredos`, `push` e na casa, `0750` nas outras) às raízes. O `doctor` mostra
  `✗ pastas de dados graváveis…` e o ciclo sugere `docker compose run --rm configurar` quando falta escrita.
- **Nome do projecto do compose do PC:** `office-lite-pc` (o VPS continua `office-lite`); os dois modos podem
  coexistir no mesmo Linux.

### Changed

- **Publicação de imagens (ADR-008):** a CI dos PRs continua sem publicar; a única excepção é o workflow manual
  `imagens.yml` do repositório público (desvio ao ADR-006/007, registado no `CLAUDE.md`).
- **`scripts/preparar-publico.sh`:** a árvore pública deixa de levar o `.github/dependabot.yml` e aceita
  `/home/office` (casa do utilizador da imagem) nos exemplos.
- **README:** o Lite instala-se numa VPS ou no PC (a frase «No Windows ou no macOS não se instala» sai);
  «Referência · Runner» descreve o `ciclo`; endereços da 0.1.4 (também no `get.sh` e no `SECURITY.md`).
- **Licença do Docker Desktop** (README, «Limitações do modo Docker»): grátis para uso pessoal, educação, open source
  não comercial e empresas com menos de 250 pessoas **e** menos de 10 milhões de USD de receita anual
  ([Docker Desktop license agreement](https://docs.docker.com/subscription/desktop-license/), consultada a
  8/11/2026).
- `DECISIONS.md`: ADR-008.

### Não verificado nesta versão

- Nada de Docker correu nos testes locais: o fumo do modo Docker (Linux amd64) fica proposto. Windows 11, macOS
  arm64 e as imagens arm64 verificam-se à mão antes da release pública.

## Lite 0.1.3 (2026-11-08)

Segurança barata, erros com saída e primeira tarefa sem jargão. Os contratos v1 (decisões, `cartoes.json`, pedidos
de lançamento, push) e o formato do `office.yaml` (`versao: 1`) não mudam. Endereços fixados passam a
`MozThinker/squad-office-lite/v0.1.3`. As propostas de CI ficam em `docs/propostas-ci/` (fora da árvore pública) e
são activadas em `.github/` depois do merge, por quem tem permissão.

### Security

- **Imagens fixadas por digest** (índice multi-arquitectura): `python:3.13-alpine` no `Dockerfile`,
  `caddy:2.11.9-alpine` no compose gerado (era `caddy:2.10-alpine`) e `httpd:2.4-alpine` no `install.sh`. As
  dependências opcionais da imagem passam para `requirements.txt` (mesmas versões da 0.1.2).
- **Cabeçalhos de segurança** no Caddyfile e nas labels do Traefik: `X-Frame-Options: DENY`,
  `Referrer-Policy: same-origin`, `Strict-Transport-Security` (1 ano) só com domínio (no Caddy só em HTTPS) e, só no
  Caddy, `Content-Security-Policy: frame-ancestors 'none'` (no Traefik substituiria a CSP `sandbox` da Biblioteca).
  O 401 do basic auth também os leva: no Traefik o middleware `office-lite-cab` é o primeiro da cadeia.
- **CI** (activada depois do merge; era `docs/propostas-ci/ci.yml`): actions fixadas por SHA, gitleaks por digest, `shellcheck` também
  do `get.sh` e dos `scripts/*.sh`, e no fumo um `curl -sI` que confirma os cabeçalhos e a ausência de HSTS sem domínio.
- **Dependabot** (activado depois do merge; era `docs/propostas-ci/dependabot.yml`): `github-actions`, `docker` e `pip`, semanal. Caddy
  e httpd continuam à mão.
- **Proposta de release atestada** (`docs/propostas-ci/release.yml`, só para o repositório público): constrói o
  tarball e o `SHA256SUMS` com `scripts/release.sh --publica`, atesta-os com `actions/attest-build-provenance` e só
  os anexa a uma release em rascunho; publicar continua manual. Verificação opcional:
  `gh attestation verify squad-office-lite-X.Y.Z.tar.gz --repo MozThinker/squad-office-lite` (README e `get.sh`).
- **`scripts/preparar-publico.sh --publica`** e **`scripts/release.sh --publica`**: para correr na árvore pública,
  sem a lista de nomes (recusado na árvore de desenvolvimento); mantém a verificação de caminhos pessoais.
- **`runner-estado/` negada ao `Edit`** do agente (como as filas).

### Erros com saída

- **O cartão mostra o resultado da tarefa** (mascarado), também nos cartões `dev` do Quadro (`detalhe.resultado`) e
  no escritório (`tasks[].resultado` no `/api/state`). Nos erros comuns, a frase vem com o comando: credenciais do
  Claude ⇒ `./install.sh --credenciais`; «Terminou sem PR» ⇒ `gh auth status`; `runner.settings` inválido ⇒ README.
- **`office_runner.py doctor`:** uma linha `✓`/`✗ … → <comando>` por verificação (`office.yaml`, Docker e grupo,
  *linger*, timer, `claude` no PATH, credencial só pelo formato e modo, sessão do `gh`, DNS, portas 80 e 443, versão);
  exit 0/1; funciona com o `office.yaml` inválido.
- **`estado.json` do runner** (`<dados>/runner-estado/`, gravado a cada passagem, só valores de uma lista conhecida e
  sem segredos), montado só de leitura no contentor (`RUNNER_ESTADO_DIR`). O `/api/state` ganha `runner` e
  `tarefa_entregue`; o `/healthz` não muda. `officecfg.VERSAO` é a única fonte da versão.

### Primeira tarefa sem jargão

- **«Primeiros passos»** no escritório até à primeira tarefa entregue (runner, `claude`, credencial, `gh`, com ✓/✗ e
  o comando que corrige) e a faixa «O runner não dá sinal desde HH:MM» (mais de 3 min sem passagem).
- **Diálogo «Lançar»:** «Tipo: funcionalidade nova / correcção», «Tamanho: tarefa curta (até 3 h) / objectivo com
  plano (até 8 h)», «O que queres? Escreve como a um colega.»; o slug é gerado e fica em «Avançado». Os valores
  enviados à API não mudam. Cartão novo com o único projecto lançável já escolhido. «a lançar…» passa, ao fim de
  3 min, a «O runner ainda não pegou nisto» com «Tentar de novo» (só relê). No telemóvel: dica de arrastar na 1.ª vez
  e «Lançar…» no menu ⋯.
- **Rótulos de estado na UI:** «PR aberto em rascunho» e «Terminou sem PR» em vez de `parcial (PR draft)` e
  `incompleta` (os dados não mudam).
- **Acessibilidade:** `lang="pt-PT"`, contraste do nome das secretárias livres e foco mais visível.
- **`runner.ferramentas` por omissão** ganha `TaskCreate`, `TaskGet`, `TaskList` e `TaskUpdate`.

### Instalador e documentação

- **Pré-voo do `gh`:** sem sessão avisa («as tarefas acabam sem PR») e continua.
- **Palavra-passe:** se as duas não coincidem, pede de novo (até 3 vezes).
- **Menu das credenciais:** «1) chave de API (recomendada; paga por uso) · 2) token da subscrição (escreves tu no
  ficheiro; o instalador mostra como) · 3) login já feito no claude (expira; só para experimentar)». A opção 2 mostra
  o `ssh -t <utilizador>@<vps> claude setup-token` já preenchido.
- **DNS:** com domínio, antes do «Pronto», avisa se não resolve ou se aponta para outro IP.
- **`get.sh`:** como root, mostra os 4 comandos de «VPS nova só com root» antes do erro; cabeçalho com o endereço
  público e a verificação opcional da atestação.
- **README:** só VPS Linux (Windows/macOS: pelo browser), endereços da 0.1.3, verificação da origem, `doctor` à cabeça
  de «O que fazer se…», «Backups» (`~/office-lite/`, com `push/`, e o volume `caddy_data`), «Desinstalar»,
  `estado.json`, cabeçalhos e digests.

## Lite 0.1.2 (2026-11-08)

Credenciais e travões: o Lite deixa de recolher o token da subscrição e, por omissão, não deixa o agente ler segredos
nem escrever nas filas com as ferramentas do Claude Code. Primeira versão preparada para distribuição pública.

- **Instalação com o endereço fixado à versão** (`…/v0.1.2/get.sh` com `--versao 0.1.2`): o README mostra primeiro a
  forma prudente (descarregar, ler, correr) e depois o comando de uma linha, com um aviso sobre correr scripts da internet.
- **O instalador não pede nem grava o token da subscrição.** A opção 2 e `OFFICE_CLAUDE_CRED=oauth` só explicam como
  escrever tu o `claude.env` ou o `runner.env` (0600) e seguem como «nenhuma»; com `oauth`, o
  `OFFICE_CLAUDE_CRED_FILE` é ignorado (com aviso). A chave de API continua a ser pedida. O runner continua a aceitar
  um `claude.env` escrito à mão com `CLAUDE_CODE_OAUTH_TOKEN=sk-ant-oat01-…`.
- **Negações por omissão:** o runner passa sempre `--settings` com um JSON (num ficheiro 0600 em
  `<dados>/runner/settings/`, não no argv) que nega `Read` de `claude.env`, `runner.env`, `.env` da casa, `**/.env`,
  `**/.env.*`, `~/.config/gh/**`, `~/.ssh/**`, `~/.claude/.credentials.json`, `~/.git-credentials`, `~/.netrc`,
  `~/.docker/config.json`, `~/.config/systemd/**` e `/proc/**`, e `Edit` dos três da casa, dos cinco de `~` acima
  (credenciais e `~/.config/systemd/**`), do `office.yaml`, das pastas `quadro-lancar/`, `decisoes-fila/`,
  `decisoes/`, `quadro/` e `runner/` dos dados, do código do Lite, do ficheiro de `runner.settings`, de
  `~/.claude/settings.json`, `~/.claude/settings.local.json`, `~/.bashrc`, `~/.profile`, `~/.bash_profile` e
  `~/.local/bin/**`; e liga `blockWritesOutsideWorkingDirectories`. O
  `runner.settings` deixa de substituir e passa a juntar-se à base (listas `deny`/`allow`/`ask` concatenadas); inválido
  ⇒ a tarefa fica em «erro» com «runner.settings inválido: …». Nota: `**/.env.*` também esconde o `.env.example` dos
  projectos.
- **Lista de ferramentas por omissão sem `WebSearch`, `WebFetch`, `Bash(cat *)`, `Bash(head *)`, `Bash(tail *)`,
  `Bash(cp *)`, `Bash(mv *)` e `Bash(echo *)`** (Read/Grep/Write/Edit fazem o mesmo). Para as repor, define
  `runner.ferramentas` com a lista completa que queres (a chave substitui a omissão).
- **Ambiente do `claude` em lista branca:** só `PATH`, `HOME`, `LANG`, `LC_ALL`, `LC_CTYPE`, `USER`, `LOGNAME`,
  `SHELL`, `TERM`, `TMPDIR`, `TZ`, `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` e uma credencial (a do `claude.env`; sem
  ele, `ANTHROPIC_API_KEY` ou `CLAUDE_CODE_OAUTH_TOKEN` do `runner.env`, por esta ordem). O runner deixa de passar
  `OFFICE_*`, `GH_TOKEN`, `GITHUB_TOKEN`, proxies e `NODE_OPTIONS` ao `claude` e não deixa ler o seu próprio ambiente
  em `/proc`. Os segredos do `runner.env` saem do ambiente do runner no arranque: os filhos `git`, `gh` e `claude` só
  recebem a lista branca (o `gh` também o `GH_TOKEN`/`GITHUB_TOKEN`, se lá estiver) e o `correr` destacado recebe-os
  por um pipe no stdin. As `settings/<id>.json` são apagadas quando a tarefa fecha (e pela rotação).
- **Aviso quando o `office.yaml` muda:** linha no journal e mensagem no Telegram (se configurado), uma vez por
  mudança; o sha256 fica em `<dados>/runner/office.yaml.sha256`.
- **Parar uma tarefa:** `office_runner.py parar <id>` mata o `claude` da tarefa, fecha-a em «erro» com «parada pelo
  utilizador» e o runner nunca a retoma; funciona com o `office.yaml` inválido. Um SIGTERM sem `parar` (reboot) deixa
  a tarefa para retomar (com o `session_id` já gravado), salvo se o `claude` já tinha terminado: aí fecha-a com o
  resultado. Substitui o `pkill` da 0.1.1.
- **Teto e modelo por tarefa:** `runner.max_usd` (`--max-budget-usd`, por arranque do `claude`) e `runner.modelo`
  (`--model`), opcionais. O formato continua `versao: 1`.
- **Prompt coerente com a lista:** «marca-o pronto (`gh pr ready`)» só quando `gh pr ready` está autorizado (ou com
  `auto`/`bypassPermissions`); senão a squad deixa o PR em rascunho.
- **Barra de progresso:** a fase CODE acende com `engineer` e qualquer `*-engineer` menos `test-engineer` (como no
  browser).
- **`install.sh`** procura o `claude` em `~/.local/bin` quando não está no PATH (sessão SSH sem terminal) e põe essa
  pasta no PATH da unit do runner. Sem `claude.env` e com `ANTHROPIC_API_KEY=` ou `CLAUDE_CODE_OAUTH_TOKEN=` no
  `runner.env`, não pergunta pelas credenciais (só confirma que a chave existe; o valor não é lido) e exige o
  `runner.env` como o `claude.env`: ficheiro normal, teu, `chmod 600`. Com `--sem-perguntas`, `OFFICE_CLAUDE_CRED`
  não vazio conta como `--credenciais`.
- **`get.sh`:** instalador de um comando (`curl -fsSL …/get.sh | bash`). Verifica Ubuntu, processador (x86_64; arm64
  com aviso) e utilizador não-root; descarrega a última versão das GitHub Releases (ou `--versao X.Y.Z`), confirma o
  sha256 do `SHA256SUMS` (só por https: `--proto =https`), extrai para `~/squad-office-lite` (a anterior fica em `~/squad-office-lite.anterior-<data>`)
  e corre o `install.sh` com as outras opções. `~/office-lite` não é tocada (ADR-007).
- **`scripts/preparar-publico.sh` e `scripts/release.sh`:** árvore pública sem histórico nem `docs/`, com verificação
  de nomes internos (também na forma `nom[e]` e nos binários) e de caminhos pessoais (`/home/<x>` e `/Users/<x>`,
  salvo os exemplos); a lista de nomes vem do `ci.yml` e sai da cópia pública dele. Tarball e `SHA256SUMS` em
  `dist/`. Não publicam nada.
- **Licença MIT** (`LICENSE`) e **`SECURITY.md`** (reporte privado pelo GitHub; correcções de segurança durante 12
  meses a contar da compra do livro).
- **`office.example.yaml`:** `colunas.a-espera`, `runner.max_usd` e `runner.modelo` comentados.
- **README:** instalação com `get.sh` (e a forma prudente), «Actualizar», requisitos (arquitectura, memória), tempo
  medido da instalação (19 s sem perguntas), token da subscrição escrito por ti, negações e os seus limites, sandbox opcional, lista
  branca do ambiente, limites dos proibidos (proteger o ramo no GitHub), risco das filas e de `~/.claude/projects`,
  excepção do `sha256` nas aprovações, `parar`, «Contribuir», «Segurança» (com os riscos que ficam) e «Licença».

## Lite 0.1.1 (2026-11-08)

Correcções do primeiro teste numa VPS real.

- **Prompt com «Permissões»:** cada tarefa diz à squad o que pode correr, gerado de `runner.ferramentas` e do
  `permission_mode` (um comando por chamada, ficheiros só com Write/Edit, sem redirecções, heredocs, `&&` nem pipes;
  tentar a forma permitida e nunca concluir que «o Bash está todo bloqueado» por uma recusa; tentar mesmo
  `git commit`, `git push` e `gh pr create`). Com `ferramentas: []` não promete comandos; com `auto` e
  `bypassPermissions` só lembra os proibidos. Proibidos e delimitação do pedido iguais.
- **Formato das credenciais do Claude** no instalador e no runner (mesmos padrões): o token da subscrição tem de ser
  `sk-ant-oat01-…` («copia a linha que começa por sk-ant-oat01-, não o código do browser»); a chave de API tem de
  começar por `sk-ant-` e recusa um token da subscrição («escolhe a opção 2»). Um `claude.env` fora do formato deixa a
  tarefa em «erro» com a regra, nunca o valor.
- **Identidade git no instalador:** pede `user.name`/`user.email` se faltarem (até 3 tentativas) e grava-os com
  `git config --global`, sem nunca trocar os existentes; com `--sem-perguntas` usa `OFFICE_GIT_NOME`/`OFFICE_GIT_EMAIL`
  ou só avisa.
- **`pr_url` na meta da tarefa** (chave nova, só o URL; `pr` não muda de formato). Se o `gh pr list` não achar o PR,
  o runner aceita o último URL de PR do resultado do mesmo repo do `origin` e confirma-o com `gh pr view`; não
  confirmado ⇒ issue «PR por confirmar». O aviso do fim usa `pr` ou, sem ele, `pr_url`.
- **README:** VPS nova só com root, `gh repo clone` de um repo privado, `claude setup-token` na VPS por `ssh -t`, token
  GitHub fine-grained só para os repos do Office, identidade git, como parar uma tarefa (`pkill`; o timer parado não a
  pára e o runner retoma-a até 2 vezes) e quando o cartão muda de coluna (ao abrir o Quadro).
- **CI:** Ubuntu 26.04 na matriz do fumo e passo Python 3.14 (além do 3.10) para o `officecfg` e o runner.

## Lite 0.1.0 (2026-11-06)

Primeira versão do Squad Office Lite, a partir de um Squad Office interno (ADR-006).

- **Config única** `office.yaml` (subconjunto de YAML validado por `officecfg.py`): marca, utilizador, fuso, raízes,
  squads, projectos, colunas, fontes da Biblioteca e runner. O frontend lê-a por `GET /api/config`.
- **Instalador** `install.sh` para Ubuntu: verifica dependências, cria config, `.env` e pastas, gera o compose e arranca
  o Office com Caddy (basic auth bcrypt, TLS com domínio); `--proxy traefik` para um Traefik existente;
  `--palavra-passe` para a trocar. Idempotente.
- **Runner no host** (`runner/`, timer systemd de utilizador): aplica decisões, lança a squad `dev` em `git worktree`
  com `claude -p` a partir do Quadro (tecto diário, paralelo, retomas, travões), arquiva a fila e avisa por Telegram
  (opcional).
- **Credenciais do Claude** em `~/office-lite/claude.env` (0600, só no host): chave de API (recomendada) ou token
  da subscrição (`claude setup-token`), pedidas pelo instalador (`--credenciais` para trocar) e passadas só no ambiente
  do `claude`; o runner recusa o ficheiro com permissões abertas. Runner com `permission_mode` `dontAsk` por omissão e
  `runner.ferramentas` (`--allowedTools`) pré-autorizadas.
- **Compose gerado** a partir da config, contentor com o uid/gid de quem instala; imagem construída localmente.
- Saem as sondas, os crons, os incidentes, o portfólio externo e as salas das outras squads internas.
- Contratos v1 (decisões, `cartoes.json`, pedidos de lançamento, push) inalterados, salvo `pedido.projecto` passar a
  ser o id do projecto.
