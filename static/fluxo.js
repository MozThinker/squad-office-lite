// Modo demonstração «fluxo» (/?demo=fluxo): uma tarefa inventada, «Agenda para uma barbearia», da ideia ao PR, em ciclo
// de 120 s. O demo.js carrega este módulo por import() só com demo=fluxo e serve daqui o /api/state e o GET /api/quadro.
// Fases e papéis do produto real: brief na inbox (A fazer) → «a preparar» (ADR-025) → o líder lê e delega → SPEC.md
// (product-owner) → PLAN.md (architect) → engenheiros em paralelo → QA.md (test-engineer, code-reviewer) → PR e CI →
// aprovação → PR integrado (Feito). Tudo puro (testes em node): o tempo do guião e o relógio entram como argumentos.

import { estadoDemo } from "./demo.js";

export const CICLO_S = 120;
// [início em s, chave, o que se vê]; cada fase dura até ao início da seguinte (a última até CICLO_S)
export const FASES = [
  [0, "pedido", "o pedido chega: brief em «A fazer»"],
  [3, "preparar", "a preparar: o cartão passa a «Em curso»"],
  [7, "ler", "o líder lê o pedido"],
  [9, "delegar", "o líder delega"],
  [11, "spec", "SPEC: product-owner"],
  [20, "plan", "PLAN: architect"],
  [28, "plano", "o plano passa ao líder, que reparte"],
  [32, "codigo", "construção em paralelo: backend e frontend"],
  [49, "testes", "QA: test-engineer corre os testes"],
  [61, "revisao", "QA: code-reviewer encontra um problema"],
  [69, "correcao", "backend-engineer corrige"],
  [80, "verde", "testes outra vez: verde"],
  [92, "pr", "PR aberto"],
  [95, "ci", "CI verde"],
  [97, "aprovacao", "uma aprovação chega"],
  [113, "aprovada", "a aprovação é aprovada"],
  [116, "feito", "Feito: PR integrado, custo da tarefa; a sala acalma"],
];
// os tempos são estes e só estes (na sala 3/4 andar demora até 15 s: cada fase de trabalho dá para entrar e ≥ 3 s sentado)
const IDX = Object.fromEntries(FASES.map((f, i) => [f[1], i])), T = (k) => FASES[IDX[k]][0];

// tempo do guião (ms desde o arranque, já multiplicado pela velocidade) → { s no ciclo, ciclo, fase, i }
export function faseEm(ms) {
  const t = Math.max(0, Number.isFinite(ms) ? ms : 0), ciclo = Math.floor(t / (CICLO_S * 1000)), s = (t / 1000) % CICLO_S;
  let i = 0;
  while (i + 1 < FASES.length && s >= FASES[i + 1][0]) i++;
  return { s, ciclo, i, fase: FASES[i][1] };
}

// velocidade de ?vel= (gravação): 0,25…8; o resto é 1
export function velDe(v) {
  const n = Number.parseFloat(v);
  return Number.isFinite(n) && n >= 0.25 && n <= 8 ? n : 1;
}

const TITULO = "Agenda para uma barbearia", BRIEF = "agenda-barbearia.md", APR = "agenda-barbearia-publicar.md";
const PR = "https://github.com/exemplo/agenda-barbearia/pull/7", CUSTO = 2.84, COMPRIME = 30, FIM_S = T("aprovacao");
const SQ0 = { id: "dev", nome: "Dev", lead: "tech-lead", formato: "worktree" };
const iso = (ms) => new Date(ms).toISOString();
const n2 = (x) => Math.round(x * 100) / 100;
// a sala da demonstração: a 1.ª squad worktree da config (tem o quadro das fases), senão a 1.ª
export const salaDe = (cfg = {}) => { const s = Array.isArray(cfg.squads) && cfg.squads.length ? cfg.squads : [SQ0]; return s.find((x) => x.formato === "worktree") || s[0]; };
// chave da aprovação do guião no index.html (fonte/ficheiro): o demo.js abre-a à partida («demo:aprAbertos»)
export const aprChave = (cfg = {}) => `${salaDe(cfg).id}/${APR}`;
const projDe = (cfg = {}) => (Array.isArray(cfg.projectos) && cfg.projectos.length ? cfg.projectos[0].id : "exemplo");

// o que acontece em cada fase: quem trabalha (act ou desc no balão), quem já acabou, fases dos ficheiros e GitHub
// a: [papel, desc, act, n.º da execução do papel]; os agentes de fases anteriores ficam «finished»
const ACT = { editar: ["editar", "Edit"], ler: ["ler", "Read"], testes: ["testes", "Bash"], delegar: ["delegar", "Task"], pensar: ["pensar", null],
  pr_aberto: ["pr_aberto", null], ci_verde: ["ci_verde", null], pr_integrado: ["pr_integrado", null] };
const AGENTES = [
  // [papel, desc, início, fim (s do ciclo)]
  ["product-owner", "SPEC: critérios de aceitação", T("spec"), T("plan")],
  ["architect", "PLAN: marcações e horários", T("plan"), T("plano")],
  ["backend-engineer", "API de marcações", T("codigo"), T("testes")],
  ["frontend-engineer", "ecrã de marcação no telemóvel", T("codigo"), T("testes")],
  ["test-engineer", "testes de ponta a ponta", T("testes"), T("revisao")],
  ["code-reviewer", "⚠️ marcação dupla", T("revisao"), T("correcao")],
  ["backend-engineer", "corrigir marcação dupla", T("correcao"), T("verde")],
  ["test-engineer", "testes: tudo verde", T("verde"), T("pr")],
];
// act de cada agente activo em s (o revisor fica sem act: o balão mostra o aviso da desc); a construção troca a meio
function actDe(role, ini, s) {
  const meio = (T("codigo") + T("testes")) / 2;
  if (role === "code-reviewer") return null;
  if (role === "product-owner") return s < T("spec") + 3 ? "pensar" : "editar";
  if (role === "architect") return s < T("plan") + 3 ? "ler" : "editar";
  if (role === "backend-engineer") return ini === T("codigo") ? (s < meio ? "editar" : "testes") : "editar";
  if (role === "frontend-engineer") return s < meio ? "testes" : "editar";
  return "testes";
}
const LIDER = { ler: "ler", delegar: "delegar", plano: "delegar", pr: "pr_aberto", ci: "ci_verde" };

// /api/state do modo fluxo: o estadoDemo (histórico, consumo, totais) com a tarefa do guião como única tarefa e sem falhas
export function estadoFluxo(agora, ms, semente = 1, cfg = {}) {
  const base = estadoDemo(agora, semente, cfg), { s, fase, i } = faseEm(ms), sala = salaDe(cfg), lead = sala.lead || "tech-lead";
  // horas da tarefa, dos agentes e da actividade: 1 s do guião = 30 s (a tarefa «dura» ≈ 47 min); o act é sempre de agora
  const at = (seg) => iso(agora - Math.max(0, s - seg) * COMPRIME * 1000), passou = (k) => i >= IDX[k];
  const id = `demo-${sala.id}-agenda-barbearia`, proj = projDe(cfg), nulo = { tarefas: null, linhas: null, modelo: null, ramo: null };
  const act = (k) => (k ? { kind: ACT[k][0], tool: ACT[k][1], error: false, at: iso(agora - 500) } : null);
  const vivo = passou("preparar") && !passou("aprovacao"), corre = passou("ler") && vivo, fimS = Math.min(s, FIM_S);
  const ramo = "feat/agenda-barbearia", extra = (k) => ({ tarefas: { feitas: k, total: 6 }, linhas: { mais: 40 * k, menos: 3 * k, aprox: false }, modelo: "modelo-demo", ramo });
  const agents = AGENTES.filter(([, , ini]) => s >= ini).map(([role, desc, ini, fim], k) => {
    const feito = s >= fim, activo = !feito && corre;
    return { role, desc, start: at(ini), end: feito ? at(fim) : null, last: at(feito ? fim : s), finished: feito, active: activo,
      act: activo ? act(actDe(role, ini, s)) : null, stuck: false, ...nulo, ...(feito || activo ? extra(Math.min(6, k + 1)) : {}) };
  });
  const lk = LIDER[fase], working = [...(lk ? [lead] : []), ...agents.filter((a) => a.active).map((a) => a.role)];
  const pr = passou("feito") ? `${PR} (merged)` : passou("pr") ? `${PR} (open)` : null;
  const gh = { pr_url: pr ? PR : null, pr: passou("feito") ? "integrado" : pr ? "aberto" : null, ci: passou("ci") ? "verde" : null, at: pr ? at(T("pr")) : null };
  const t = passou("preparar") ? {
    id, squad: sala.id, project: proj, mode: "goal", status: vivo ? (passou("ler") ? "a correr" : "a preparar") : "concluída", running: vivo,
    titulo: TITULO, branch: ramo, pr, started: at(T("preparar")), finished: vivo ? null : at(FIM_S), last_activity: at(fimS), auto_resumes: 0, issues: [],
    cost_usd: n2(CUSTO * Math.min(1, Math.max(0, s - T("preparar")) / (FIM_S - T("preparar")))),
    turns: Math.round(4 + 60 * Math.min(1, Math.max(0, s - T("preparar")) / (FIM_S - T("preparar")))), duration_s: Math.round((fimS - T("preparar")) * COMPRIME), gh, progress: null,
    fim: vivo ? null : { recusas: 0, ferramentas: [], motivo: "completed", erro: false, http: null },
    resultado: vivo ? null : `PR #7 com a agenda: marcação, horários e confirmação por SMS (dados fictícios).`,
    phases: { SPEC: passou("plan"), PLAN: passou("plano"), QA: passou("pr") }, working,
    lead: { role: lead, act: corre && lk ? act(lk) : null, stuck: false, ...nulo, tarefas: corre ? { feitas: agents.filter((a) => a.finished).length, total: AGENTES.length } : null },
    agents } : null;
  const tasks = t ? [t] : [];
  // aprovação do guião: chega em «aprovacao» e fica aprovada («✓ Aprovado») até ao Feito
  const apr = passou("aprovacao") && !passou("feito") ? [{ fonte: sala.id, ficheiro: APR, titulo: `${TITULO}: publicar a versão de teste?`,
    criado: iso(agora).slice(0, 10), idade_dias: 0, estado: "aberto",
    resumo: `O PR #7 está pronto e com o CI verde. A squad pede para publicar a agenda numa versão de teste para a barbearia experimentar (dados fictícios).`,
    datas: null, sha256: "d".repeat(64), abertas: passou("aprovada") ? 0 : 1, squad: sala.id,
    decisoes: [{ id: "D1", texto: "Publicar a versão de teste da agenda", valor: "esta semana", lanca: null, lancamento: null,
      feito: passou("aprovada") ? "aprovado" : null, data: passou("aprovada") ? iso(agora).slice(0, 10) : null, recebido: false, aberta: !passou("aprovada") }] }] : [];
  const espera = t && passou("aprovacao") && !passou("feito")
    ? [{ tipo: "pr", chave: `pr:${sala.id}/${id}`, id, squad: sala.id, project: proj, pr_url: PR, draft: false, finished: t.finished, desde: t.finished }] : [];
  if (apr.length && apr[0].abertas) espera.unshift({ tipo: "aprovacao", chave: `apr:${sala.id}/${APR}`, fonte: sala.id, ficheiro: APR, titulo: apr[0].titulo,
    criado: apr[0].criado, idade_dias: 0, abertas: 1, desde: apr[0].criado });
  // actividade: os acontecimentos do guião até agora (mais recente primeiro)
  const feed = [];
  if (t) {
    for (const [ini, k] of FASES) if (ini <= s && LIDER[k]) feed.push({ at: at(ini), role: lead, kind: ACT[LIDER[k]][0], tool: ACT[LIDER[k]][1], error: false });
    for (const [role, , ini] of AGENTES) if (ini <= s) feed.push({ at: at(ini), role, kind: role === "code-reviewer" ? "ler" : actDe(role, ini, ini), tool: role === "code-reviewer" ? "Read" : ACT[actDe(role, ini, ini)][1], error: role === "code-reviewer" });
    if (passou("feito")) feed.push({ at: at(T("feito")), role: lead, kind: "pr_integrado", tool: null, error: false });
  }
  const fd = feed.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 14).map((e) => ({ at: e.at, squad: sala.id, task: id, ...e }));
  const ini = t ? Date.parse(t.started) : agora;
  const today = { ...base.today, done: base.today.done + (t && !vivo ? 1 : 0), top: t ? { id, project: proj, cost_usd: t.cost_usd } : base.today.top,
    timeline: t ? [{ id, squad: sala.id, project: proj, start: t.started, end: t.finished }] : [],
    intervalos: t ? [{ squad: sala.id, ini: iso(Math.max(Date.parse(base.today.inicio), ini)), fim: t.finished }] : [] };
  return { ...base, aprovacoes: apr, espera: { n: espera.length, itens: espera }, falhas_exec: [], feed: fd, tasks, today,
    alerts: { count: 0, items: [] }, waiting: t && passou("aprovacao") && !passou("feito") ? [{ id, project: proj, pr_url: PR, draft: false, finished: t.finished }] : [] };
}

// GET /api/quadro do modo fluxo (forma do quadro.resposta, v: 1), só leitura: o brief em «A fazer», o cartão da tarefa e o
// da aprovação em «À espera»; os cartões seguem as regras do quadro.py (_dev, _aprovacao, briefs)
const COL0 = { ideias: "Ideias", "a-fazer": "A fazer", "em-curso": "Em curso", "a-espera": "À espera de ti", feito: "Feito" };
const cartao = (o) => ({ id: null, tipo: "auto", fonte: null, squad: null, projecto: "outro", titulo: "", descricao: null, coluna: null, ordem: null,
  selo: null, etiquetas: [], desde: null, antigo: false, custo_usd: null, links: { pr: null, aprovacao: null, tarefa: null }, detalhe: {}, progress: null, ...o });
export function quadroFluxo(agora, ms, semente = 1, cfg = {}) {
  const st = estadoFluxo(agora, ms, semente, cfg), t = st.tasks[0], { s } = faseEm(ms), sala = salaDe(cfg);
  const ps = Array.isArray(cfg.projectos) && cfg.projectos.length ? cfg.projectos : [{ id: "exemplo", nome: "Exemplo", glifo: "◆" }];
  const cols = Array.isArray(cfg.colunas) && cfg.colunas.length ? cfg.colunas : Object.entries(COL0).map(([chave, rotulo]) => ({ chave, rotulo }));
  const cartoes = [];
  if (!t) cartoes.push(cartao({ id: `brief:${BRIEF}`, fonte: "brief", projecto: projDe(cfg), titulo: TITULO, coluna: "a-fazer", desde: iso(agora - s * COMPRIME * 1000),
    descricao: `# ${TITULO}\n\nOs clientes marcam o corte pelo telemóvel; o barbeiro vê o dia e confirma. Sem marcações duplas. (Pedido fictício.)`,
    detalhe: { nome: BRIEF, data: iso(agora - s * COMPRIME * 1000) } }));
  else {
    const m = /\((merged|open)\)$/.exec(t.pr || ""), col = m?.[1] === "merged" ? "feito" : t.running ? "em-curso" : "a-espera";
    cartoes.push(cartao({ id: `${sala.id}:${t.id}`, fonte: sala.id, squad: sala.id, projecto: t.project, titulo: t.titulo, coluna: col,
      desde: col === "em-curso" ? t.started : t.finished, custo_usd: t.cost_usd, links: { pr: t.gh.pr_url, aprovacao: null, tarefa: t.id },
      detalhe: { estado: t.status, branch: t.branch, pr_estado: m?.[1] ?? null, inicio: t.started, fim: t.finished, duracao_s: t.duration_s,
        fases: { ...t.phases }, resultado: t.resultado } }));
  }
  for (const a of st.aprovacoes.filter((x) => x.abertas > 0))
    cartoes.push(cartao({ id: `apr:${a.fonte}/${a.ficheiro}`, fonte: "aprovacao", projecto: projDe(cfg), titulo: a.titulo, coluna: "a-espera", desde: iso(agora - 2000),
      links: { pr: null, aprovacao: { fonte: a.fonte, ficheiro: a.ficheiro }, tarefa: null }, detalhe: { resumo: a.resumo, abertas: a.abertas, criado: a.criado } }));
  return { v: 1, agora: iso(agora), versao: "demo", escrita: false, invalidos: 0, aviso: "modo demonstração", token: "demo",
    colunas: cols.map((c) => ({ chave: c.chave, rotulo: c.rotulo })),
    projectos: [...ps.map((p, i) => ({ chave: p.id, rotulo: p.nome, icone: p.glifo || "◆", cor: `c${i % 8}` })), { chave: "outro", rotulo: "Outro", icone: "·", cor: "outro" }],
    cartoes };
}

// avisos (avisos.js) no modo fluxo: no máximo um de cada vez (a aprovação primeiro, senão o mais recente), cada um sai
// sozinho aos AVISO_MS, nenhum no Quadro nem no recomeço do ciclo (fase «pedido»). l = [{ chave, visto (ms) }] pela ordem
// do ecrã; devolve as chaves a fechar
export const AVISO_MS = 4000;
export function avisosAFechar(l, agora, quadro, fase) {
  if (quadro || fase === "pedido") return l.map((a) => a.chave);
  const vivos = l.filter((a) => agora - a.visto < AVISO_MS);
  const fica = vivos.find((a) => a.chave.startsWith("apr:")) || vivos[vivos.length - 1];
  return l.filter((a) => a !== fica).map((a) => a.chave);
}
