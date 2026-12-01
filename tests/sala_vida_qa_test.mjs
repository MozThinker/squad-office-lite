// QA da sala com vida (SPEC lite-office-vida): a tabela evento → transição linha a linha, parado = só poses finais em todos os
// pares, o limite de 2 a andar em todos os pares, as 4 luzes, o tecto do index.html em bytes, o CSS da sala (âmbar e ciclos),
// o balão do gestor «a preparar» (index.html em node:vm) e o ?demo=fluxo pelo mesmo caminho do render().
// node --test tests/sala_vida_qa_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ler = (f) => readFileSync(new URL("../static/" + f, import.meta.url), "utf8");
const HTML = ler("index.html"), OCSS = ler("office.css").replace(/\/\*.*?\*\//gs, "");
const SV = await import("../static/sala_vida.js");
const linha = (ini) => { const i = HTML.indexOf("\n" + ini); assert.ok(i >= 0, `falta ${ini}`); return HTML.slice(i, HTML.indexOf("\n", i + 1)); };
const bloco = (ini, fim) => { const i = HTML.indexOf("\n" + ini); assert.ok(i >= 0, `falta ${ini}`); return HTML.slice(i, HTML.indexOf(fim, i) + fim.length); };

// salas do index.html (salasDe) em node:vm, como em tests/config_ui_test.mjs
const ROOMS = vm.runInNewContext(bloco("const SEATS = {", "\n};") + bloco("function salasDe(c) {", "\n}\n") + "\nsalasDe",
  {})({ squads: [{ id: "dev", nome: "Dev", lead: "tech-lead", formato: "worktree" }] });
const SALA = ROOMS.dev;
const roleOf = (r) => (SALA.seats[r] ? r : "general");
const ag = (role, o = {}) => ({ role, active: false, finished: false, stuck: false, act: null, desc: "", ...o });
const tarefa = (o = {}) => ({ id: "t1", squad: "dev", running: true, status: "a correr", working: [], agents: [], lead: { act: null, stuck: false },
  gh: { pr: null, ci: null }, ...o });
const vista = (t, aprs = []) => SV.vista(t, "dev", SALA, roleOf, aprs);
const APR = [{ fonte: "geral", ficheiro: "a.md", titulo: "Pedido" }];
const trab = (roles, o = {}) => tarefa({ working: roles, agents: roles.map((r) => ag(r, { active: true, act: { kind: "editar" } })), ...o });
const so = (tr) => tr.map(({ alvo, transicao, poseFinal, ms }) => [alvo, transicao, poseFinal, ms]);

// ---- CA-1: uma asserção por linha da tabela «Eventos e transições»

test("CA-1 tabela: sem tarefa → running (e «a preparar»): gestor entra ≤ 1,5 s, luz acende 0,4 s", () => {
  for (const t of [tarefa(), tarefa({ running: false, status: "a preparar" })]) {
    const tr = SV.transicoes(vista(null), vista(t));
    assert.deepEqual(so(tr), [["sala", "acender", "acesa", 400], ["tech-lead", "entrar", "sentado", 1500]]);
  }
});

test("CA-1 tabela: agente entra em working → entra pela porta ≤ 1,5 s e fica sentado com o monitor ligado", () => {
  const tr = SV.transicoes(vista(tarefa()), vista(trab(["frontend-engineer"])));
  assert.deepEqual(so(tr), [["frontend-engineer", "entrar", "sentado", 1500]]);
  assert.ok(vista(trab(["frontend-engineer"])).working.includes("frontend-engineer")); // monitor() liga-se a quem está em working
});

test("CA-1 tabela: agente sai de working com a tarefa a correr → vai para a copa ≤ 1,5 s, cadeira vazia e ✓ (fase 6)", () => {
  const b = vista(tarefa({ agents: [ag("frontend-engineer", { finished: true })] }));
  assert.deepEqual(so(SV.transicoes(vista(trab(["frontend-engineer"])), b)), [["frontend-engineer", "ir-copa", "copa", 1500]]);
  assert.deepEqual(b.feitos, ["frontend-engineer"]);
  assert.match(HTML, /done\.has\(role\) && !working\.has\(role\)/); // ✓ na secretária de quem acabou
});

test("CA-1 tabela: act.kind muda → ícone do monitor troca sem animação (ms 0) e com o ícone 5×4 do novo kind", () => {
  const k = (kind) => vista(tarefa({ working: ["architect"], agents: [ag("architect", { active: true, act: { kind } })] }));
  assert.deepEqual(so(SV.transicoes(k("ler"), k("testes"))), [["architect", "icone", "testes", 0]]);
  assert.deepEqual(SV.iconeMonitor("testes").length, 4);
  // o kind do gestor (lead.act) também troca o ícone
  const L = (kind) => vista(tarefa({ working: ["tech-lead"], lead: { act: { kind }, stuck: false } }));
  assert.deepEqual(so(SV.transicoes(L("ler"), L("delegar"))), [["tech-lead", "icone", "delegar", 0]]);
});

test("CA-1 tabela: aprovação aparece → levantar 0,3 s + 5 pulsos (10 s); desaparece → baixar 0,3 s (sentado ou ausente)", () => {
  assert.deepEqual(so(SV.transicoes(vista(tarefa()), vista(tarefa(), APR))), [["tech-lead", "levantar", "mao-no-ar", 300], ["!", "pulsos", "fixo", 10000]]);
  assert.deepEqual(so(SV.transicoes(vista(null), vista(null, APR))), [["tech-lead", "levantar", "mao-no-ar", 300], ["!", "pulsos", "fixo", 10000]]);
  assert.deepEqual(so(SV.transicoes(vista(tarefa(), APR), vista(tarefa()))), [["tech-lead", "baixar", "sentado", 300]]);
  assert.deepEqual(so(SV.transicoes(vista(null, APR), vista(null))), [["tech-lead", "baixar", "ausente", 300]]);
});

test("CA-1 tabela: PR nulo → aberto: casa PR, confete na secretária de quem fez, palmas do gestor; pose final sentado", () => {
  const a = vista(trab(["code-reviewer"])), b = vista(trab(["code-reviewer"], { gh: { pr: "aberto", ci: null },
    agents: [ag("code-reviewer", { active: true, act: { kind: "pr_aberto" } })] }));
  const tr = SV.transicoes(a, b);
  // o kind do code-reviewer passa de editar a pr_aberto: o ícone troca (0 ms) na mesma sondagem
  assert.deepEqual(so(tr), [["code-reviewer", "icone", "pr_aberto", 0], ["quadro", "casa-pr", "cheia", 0], ["code-reviewer", "confete", "sentado", 1500], ["tech-lead", "palmas", "sentado", 1200]]);
  assert.ok(tr.every((x) => x.ms <= 3000));
});

test("CA-1 tabela: PR aberto → integrado: faixa 3 s; CI → vermelho: feixe ≤ 3 s, véu fixo, Testes de pé; vermelho → verde: 0,3 s", () => {
  const T = (gh) => vista(trab(["test-engineer"], { gh }));
  assert.deepEqual(so(SV.transicoes(T({ pr: "aberto", ci: null }), T({ pr: "integrado", ci: null }))), [["quadro", "faixa", "integrado", 3000]]);
  assert.deepEqual(so(SV.transicoes(T({ pr: null, ci: null }), T({ pr: null, ci: "vermelho" }))),
    [["test-engineer", "levantar", "de-pe", 300], ["porta", "feixe", "oculto", 3000], ["sala", "veu-ci", "vermelho", 0]]);
  assert.deepEqual(so(SV.transicoes(T({ pr: null, ci: "vermelho" }), T({ pr: null, ci: "verde" }))),
    [["test-engineer", "sentar", "sentado", 300], ["sala", "veu-ci", "normal", 300]]);
});

test("CA-1 tabela: running → terminada com 4 presentes: ✓ em todos os usados, só 2 saem a andar, a luz apaga depois deles", () => {
  const roles = ["architect", "backend-engineer", "test-engineer"];
  const fim = vista(tarefa({ running: false, status: "concluída", agents: roles.map((r) => ag(r, { finished: true })) }));
  const tr = SV.transicoes(vista(trab(roles)), fim);
  const saem = tr.filter((x) => x.transicao === "sair");
  assert.equal(saem.length, 4); // 3 agentes + o gestor
  assert.equal(saem.filter((x) => x.ms > 0).length, 2);
  assert.ok(saem.every((x) => x.poseFinal === "ausente" && x.ms <= 1500));
  assert.deepEqual(tr.at(-1), { alvo: "sala", transicao: "apagar", poseFinal: "apagada", ms: 400, atraso: 1500 });
  assert.ok(tr.every((x) => (x.atraso || 0) + x.ms <= 3000));
  assert.deepEqual(fim.feitos, fim.usados);
  assert.ok(Object.values(SV.poses(fim)).every((p) => p === "ausente"));
});

test("CA-1 tabela: carregar / mudar de sala / outra tarefa / histórico → nenhuma transição, só poses finais", () => {
  const b = vista(trab(["architect"], { gh: { pr: "aberto", ci: "vermelho" } }), APR);
  const outraSala = { ...vista(tarefa()), sala: "notas" }, outraTarefa = vista(tarefa({ id: "t0" }));
  const hist = vista(tarefa({ running: false, status: "concluída", agents: [ag("architect", { finished: true })] }));
  for (const [a, v] of [[null, b], [outraSala, b], [outraTarefa, b], [null, hist]]) {
    const tr = SV.transicoes(a, v);
    assert.ok(tr.every((x) => x.transicao === "pose" && x.ms === 0));
    assert.deepEqual(Object.fromEntries(tr.map((x) => [x.alvo, x.poseFinal])), { ...SV.poses(v), sala: v.comTarefa ? "acesa" : "apagada" });
  }
});

// ---- estados para os testes de todos os pares

const ESTADOS = [vista(null), vista(null, APR), vista(tarefa()), vista(tarefa({ running: false, status: "a preparar" })),
  vista(trab(["architect", "backend-engineer", "frontend-engineer", "test-engineer", "code-reviewer"])),
  vista(trab(["test-engineer"], { gh: { pr: null, ci: "vermelho" } }), APR),
  vista(trab(["code-reviewer"], { gh: { pr: "aberto", ci: "verde" }, agents: [ag("code-reviewer", { active: true, act: { kind: "pr_aberto" } })] })),
  vista(trab(["backend-engineer"], { gh: { pr: "integrado", ci: "verde" } })),
  vista(tarefa({ running: false, status: "concluída", agents: [ag("architect", { finished: true }), ag("backend-engineer", { finished: true })] })),
  // fase 6: 2 na copa com 1 a trabalhar; copa cheia (5 acabaram, 1 fora)
  vista(tarefa({ working: ["test-engineer"], agents: [ag("architect", { finished: true, end: "1" }), ag("backend-engineer", { finished: true, end: "2" }),
    ag("test-engineer", { active: true })] })),
  vista(tarefa({ agents: ["architect", "backend-engineer", "frontend-engineer", "test-engineer", "code-reviewer"].map((r, i) => ag(r, { finished: true, end: String(i) })) }))];

test("CA-19: parado → em todos os pares só poses finais (ms 0), sem andar, pulsos, confete, palmas, faixa nem feixe; iguais às do estado", () => {
  for (const a of ESTADOS) for (const b of ESTADOS) {
    const tr = SV.transicoes(a, b, { parado: true });
    assert.ok(tr.every((x) => x.transicao === "pose" && x.ms === 0 && !x.atraso), JSON.stringify(tr));
    assert.deepEqual(Object.fromEntries(tr.map((x) => [x.alvo, x.poseFinal])), { ...SV.poses(b), sala: b.comTarefa ? "acesa" : "apagada" });
  }
  // o «!» fica (pose de mão no ar) mas sem pulsos
  assert.equal(SV.poses(ESTADOS[1])["tech-lead"], "mao-no-ar");
});

test("CA-14: em todos os pares, nunca mais de 2 a andar (contando os que já andam); os outros com ms 0", () => {
  let maxVisto = 0;
  for (const a of ESTADOS) for (const b of ESTADOS) for (const aAndar of [0, 1, 2, 3]) {
    const n = SV.transicoes(a, b, { aAndar }).filter((x) => ["entrar", "sair", "ir-copa", "voltar"].includes(x.transicao) && x.ms > 0).length;
    assert.ok(n + Math.min(aAndar, 2) <= 2, `${n} a andar com ${aAndar} já a andar`);
    maxVisto = Math.max(maxVisto, n);
  }
  assert.equal(maxVisto, 2); // o limite é atingido (há pares com mais de 2 entradas/saídas)
});

test("CA-17: luzSala — as 4 combinações diferem no que se vê (data-luz, véu, candeeiros, janela)", () => {
  const c = (comTarefa, noite) => SV.luzSala({ comTarefa, noite });
  const vis = (l) => `${l.veu}/${l.candeeiros}/${l.janela}`;
  const todas = [c(true, false), c(true, true), c(false, false), c(false, true)];
  assert.equal(new Set(todas.map(vis)).size, 4);
  assert.deepEqual(todas.map((l) => l.luz), ["acesa", "acesa", "apagada", "apagada"]);
  assert.equal(c(false, true).candeeiros, false); // apagada de noite: candeeiros desligados (≠ acesa de noite)
  assert.equal(c(false, false).veu && c(false, true).veu && !c(true, true).veu, true);
  for (const l of todas) assert.deepEqual(Object.keys(l), ["luz", "veu", "candeeiros", "janela"]); // sem classes luz-* (CR-6)
});

// ---- CA-21 / CA-6 / CA-11: tamanho e CSS

test("CA-21: index.html ≤ 95 106 B em bytes UTF-8 (não em caracteres)", () => {
  const n = readFileSync(new URL("../static/index.html", import.meta.url)).length;
  assert.ok(n <= 95106, `${n} B`);
});

const regras = [...OCSS.matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map(([, s, d]) => [s.trim(), d]);
const seg = (v) => { const m = v.match(/(\d*\.?\d+)(m?s)\b/); return m ? (m[2] === "ms" ? +m[1] / 1000 : +m[1]) : null; };

test("CA-6: nenhuma animação infinita com período < 1 s em todo o office.css (abreviada e longhands)", () => {
  for (const [s, d] of regras) {
    const a = d.match(/(?:^|;)\s*animation:\s*([^;]+)/), dur = d.match(/animation-duration:\s*([^;]+)/), it = d.match(/animation-iteration-count:\s*([^;]+)/);
    const infinita = (a && /infinite/.test(a[1])) || (it && /infinite/.test(it[1]));
    if (!infinita || /^svg \.sv-(escrever|devagar) \.sv-t[ab]$/.test(s)) continue; // mãos a escrever: ≤ 4 trocas/s (sala_typing_test)
    // 3/4 (ADR-028): duração por variável — espera viva ≥ 3 s (sala_cima_test) e ambiente ≥ 2 s (sala_cenario_test)
    if (/^(svg \.ev-[ro]|\.v34 \.am)$/.test(s) && /^\S+ var\(--[rot]\) /.test(a?.[1])) continue;
    const t = dur ? seg(dur[1]) : a ? seg(a[1]) : null;
    assert.ok(t !== null && t >= 1, `${s}: ${d.trim()}`);
  }
});

test("CA-11: nenhuma regra âmbar anima em todo o office.css; nenhum @keyframes pinta âmbar; o «preso?» (âmbar) não tem classe animada", () => {
  const ambar = /--warn|#ffb74d|#ffa000/i;
  for (const [s, d] of regras) if (ambar.test(d)) assert.doesNotMatch(d, /animation|transition/, s);
  for (const [, n, c] of OCSS.matchAll(/@keyframes ([\w-]+) \{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)) assert.doesNotMatch(c, ambar, n);
  // todos os elementos âmbar do index.html ficam sem class (o rc(...) do «preso?» não leva classe)
  for (const m of HTML.matchAll(/rc\([^()]*"#ffb74d"[^()]*\)/g)) assert.match(m[0], /"#ffb74d"\)$/, m[0]);
  // o âmbar do módulo é o «!» e o contorno fixo da secretária; só o «!» recebe a classe animada sv-pulso
  assert.equal(SV.exclamacao(0, 0).split("#ffb74d").length - 1, 1);
  assert.equal(SV.contornoGestor(0, 0).split("#ffb74d").length - 1, 1);
  assert.doesNotMatch(SV.contornoGestor(0, 0), /class=/);
  assert.deepEqual(regras.filter(([, d]) => /animation:\s*sv-pulso/.test(d)).map(([s]) => s), ["#sala-vida .sv-pulso"]);
});

const MOD = ler("sala_vida.js");
const caixa = (h) => [...h.matchAll(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));

test("UX A1: «!» de ≈ 14×20 e contorno âmbar fixo à volta da secretária, na camada (por cima do véu do CI); só o «!» pulsa", () => {
  const [x, y] = SALA.seats["tech-lead"], [ex] = caixa(SV.exclamacao(x, y)), [c] = caixa(SV.contornoGestor(x, y));
  assert.deepEqual(ex.slice(2), [14, 20]);
  // o contorno envolve a secretária desenhada (×2: x-19…x+29, y+7…y+33) e não toca no nome (y+41) nem no botão de fora
  assert.ok(c[0] < x - 19 && c[0] + c[2] > x + 29 && c[1] < y + 7 && c[1] + c[3] + 1 < y + 37, String(c));
  assert.ok(c[0] - 1 >= x - 20 - 4 && c[0] + c[2] + 1 <= x + 30 + 4);
  // «!» e contorno no mesmo <g> da camada #sala-vida (acrescentado depois do SVG da sala); a classe animada vai só para o «!»
  assert.match(MOD, /excl\.innerHTML = G \? G\.ex\(x, y\) : contornoGestor\(x, y\) \+ `<g>\$\{exclamacao\(x, y\)\}<\/g>`/); // 3/4: o da planta
  assert.match(MOD, /excl\.lastChild\.classList\.add\("sv-pulso"\)/);
  assert.doesNotMatch(MOD, /excl\.classList\.add/);
});

test("UX A2: o balão de quem está de pé sobe 8 unidades e não sai do SVG", () => {
  for (const p of ["de-pe", "mao-no-ar", "palmas"]) assert.equal(SV.subidaBalao(p), 8, p);
  for (const p of ["sentado", "ausente", "fora", undefined]) assert.equal(SV.subidaBalao(p), 0, String(p));
  const bubble = vm.runInNewContext(linha("const cut = ") + bloco("function bubble(role, text) {", "\n}\n") + "\nbubble",
    { R: () => SALA, label: () => "Maestro (Tech lead)", esc: (s) => s, rp: null, vida: { subida: (r) => (r === "tech-lead" ? 8 : 0) } });
  const topo = (r) => +bubble(r, "x").match(/<rect x="[\d.]+" y="(-?[\d.]+)"/)[1];
  assert.equal(topo("tech-lead"), SALA.seats["tech-lead"][1] - 27 - 8);
  assert.equal(topo("architect"), SALA.seats["architect"][1] - 27);
  for (const r of Object.keys(SALA.seats)) assert.ok(SALA.seats[r][1] - 27 - 8 >= 0, r);
});

test("UX A5: PR integrado deixa a casa PR do quadro verde escura com ✓ fixo (≠ PR aberto)", () => {
  const i = HTML.indexOf("ph.forEach((p, i) => {"), b = HTML.slice(i, HTML.indexOf("});", i));
  assert.match(b, /m = i === 4 && task\?\.gh\?\.pr === "integrado"/);
  assert.match(b, /m \? "#2e7d32" :/);
  assert.match(b, /if \(m\) s \+= `<path d=/);
  assert.doesNotMatch(b, /class=/);
});

// ---- balão do gestor «a preparar» (index.html em node:vm)

const endText = vm.runInNewContext(linha("const endText = ") + "\nendText",
  { ROOMS: { dev: { fases: true } }, sq: () => "dev", cfg: { utilizador: { nome: "Ana" } }, rot: (s) => s });

test("fix «a preparar»: endText diz «a preparar…» e não «terminou: a preparar»; os outros finais iguais", () => {
  assert.equal(endText({ status: "a preparar" }), "a preparar…");
  assert.equal(endText({ status: "morreu" }), "a tarefa morreu");
  assert.equal(endText({ status: "concluída" }), "PR pronto para Ana");
  assert.equal(endText({ status: "interrompida" }), "terminou: interrompida");
});

// QA-1 (corrigido): o balão corta a 2.ª linha a 19 caracteres; o texto «a preparar…» cabe inteiro
test("fix «a preparar»: o balão do gestor mostra o texto inteiro", () => {
  const bubble = vm.runInNewContext(linha("const cut = ") + bloco("function bubble(role, text) {", "\n}\n") + "\nbubble",
    { R: () => SALA, label: () => "Maestro (Tech lead)", esc: (s) => s, rp: null, vida: null });
  assert.ok(endText({ status: "a preparar" }).length <= 19);
  assert.match(bubble("tech-lead", endText({ status: "a preparar" })), />a preparar…</);
});

// ---- ?demo=fluxo pelo mesmo caminho do render(): aprovacoesDaSala → vista → poses/transicoes

test("?demo=fluxo: a aprovação do guião levanta o gestor da sala do fluxo (não a 1.ª) e a mão baixa quando é aprovada", async () => {
  const F = await import("../static/fluxo.js");
  const CFG = { fuso: "Africa/Maputo", squads: [{ id: "notas", nome: "Notas", lead: "cmo", formato: "sessao" }, { id: "dev", nome: "Dev", lead: "tech-lead", formato: "worktree" }],
    projectos: [{ id: "loja", nome: "Loja", glifo: "◆" }], utilizador: { nome: "Ana" } };
  const R2 = vm.runInNewContext(bloco("const SEATS = {", "\n};") + bloco("function salasDe(c) {", "\n}\n") + "\nsalasDe", {})(CFG);
  const ini = (k) => F.FASES.find((f) => f[1] === k)[0];
  const st = (s) => F.estadoFluxo(Date.parse("2026-11-28T12:00:00Z"), s * 1000, 1, CFG);
  const v = (s, id) => { const e = st(s), sala = R2[id], t = e.tasks.find((x) => x.squad === id) || null;
    const aprs = (SV.aprovacoesDaSala(e.aprovacoes, Object.keys(R2))[id] || []).map(({ fonte, ficheiro, titulo }) => ({ fonte, ficheiro, titulo }));
    return SV.vista(t, id, sala, (r) => (sala.seats[r] ? r : "general"), aprs); };
  const antes = ini("aprovacao") - 0.5, durante = ini("aprovacao") + 1, depois = ini("aprovada") + 1;
  assert.equal(SV.poses(v(durante, "dev"))["tech-lead"], "mao-no-ar");
  assert.equal(SV.poses(v(durante, "notas")).cmo, "ausente");
  assert.deepEqual(so(SV.transicoes(v(antes, "dev"), v(durante, "dev"))).filter(([, t]) => ["levantar", "pulsos"].includes(t)),
    [["tech-lead", "levantar", "mao-no-ar", 300], ["!", "pulsos", "fixo", 10000]]);
  assert.ok(SV.transicoes(v(durante, "dev"), v(depois, "dev")).some((x) => x.alvo === "tech-lead" && x.transicao === "baixar"));
  assert.match(SV.rotulo(v(durante, "dev")), /precisa de ti: 1 aprovação/);
});

// ---- CR-2: paint() do index.html em node:vm — com a selecção automática, uma tarefa que passa a correr na sala fica a visível

function pintor(selected = null) {
  const i = HTML.indexOf("\nfunction paint(animate) {"), src = HTML.slice(i, HTML.indexOf("\n}\n", i) + 3), vistos = [];
  const ctx = vm.createContext({ state: null, vidaP: 1, V: null, C3: null, c3P: 1, vida: { render: (t) => vistos.push(t?.id ?? null), parar() {} }, rp: null, roomKey: "dev",
    selected, selA: undefined, runAnt: undefined, picked: null, roleOf: (r) => r, sq: (t) => t.squad, shown: () => true, R: () => ({}), $: () => ({}), amb: null, fab: null,
    topo: null, lat: null, document: {}, ...Object.fromEntries(["renderRooms", "renderTabs", "setHtml", "room", "renderApr", "renderInfo",
      "renderAjuda", "musicRoom", "hA"].map((n) => [n, () => {}])) });
  vm.runInContext(src, ctx);
  return (tasks) => { ctx.state = { tasks, aprovacoes: [] }; ctx.paint(true); return ctx.selected; };
}
const tk = (id, running, squad = "dev") => ({ id, running, squad });

test("CR-2: selecção automática — a tarefa B que arranca na sala da A terminada passa a ser a visível", () => {
  const p = pintor();
  assert.equal(p([tk("A", true)]), "A");
  assert.equal(p([tk("B", true), tk("A", false)]), "B");
  // sem nada novo a correr, a selecção fica; uma tarefa a correr noutra sala não rouba a selecção
  assert.equal(p([tk("B", true), tk("A", false)]), "B");
  assert.equal(p([tk("C", true, "ops"), tk("B", true), tk("A", false)]), "B");
  // histórico seleccionado automaticamente: a primeira tarefa a correr passa a visível
  const h = pintor();
  assert.equal(h([tk("H", false)]), "H");
  assert.equal(h([tk("D", true), tk("H", false)]), "D");
});

test("CR-2: selecção escolhida pelo utilizador (#id, separador, notificação) não muda quando arranca outra tarefa", () => {
  const p = pintor("A");
  assert.equal(p([tk("A", true)]), "A");
  assert.equal(p([tk("B", true), tk("A", false)]), "A");
});

// ---- ronda 2 da revisão
test("R2-1: da tarefa A terminada (sala apagada) para a B a correr anima acender e entrar; de A a correr para B só poses", () => {
  const A = tarefa({ id: "A", running: false, status: "concluída" }), B = trab(["frontend-engineer"], { id: "B" });
  const tr = SV.transicoes(vista(A), vista(B)).map((x) => x.transicao);
  assert.ok(tr.includes("acender") && tr.includes("entrar"), tr.join());
  assert.ok(SV.transicoes(vista(tarefa({ id: "A" })), vista(B)).every((x) => x.transicao === "pose"));
});

test("R2-2/3: a tarefa escolhida a correr não cede a outra que arranca; o replay não desliga a selecção automática", () => {
  const p = pintor();
  assert.equal(p([tk("A", true)]), "A");
  assert.equal(p([tk("B", true), tk("A", true)]), "A"); // duas em paralelo: fica na que se via
  const i = HTML.indexOf("\nfunction paint(animate) {"), src = HTML.slice(i, HTML.indexOf("\n}\n", i) + 3);
  const ctx = vm.createContext({ state: null, vidaP: 1, V: null, C3: null, c3P: 1, vida: { render() {}, parar() {} }, rp: null, roomKey: "dev", selected: null, selA: undefined, picked: null, roleOf: (r) => r,
    runAnt: undefined, sq: (t) => t.squad, shown: () => true, R: () => ({}), $: () => ({}), amb: null, fab: null, topo: null, lat: null, document: {},
    ...Object.fromEntries(["renderRooms", "renderTabs", "setHtml", "room", "renderApr", "renderInfo", "renderAjuda", "musicRoom", "hA"].map((n) => [n, () => {}])) });
  vm.runInContext(src, ctx);
  const pinta = (tasks) => { ctx.state = { tasks, aprovacoes: [] }; ctx.paint(true); return ctx.selected; };
  assert.equal(pinta([tk("A", false)]), "A");
  const z = { tasks: [tk("Z", false)], aprovacoes: [] }; // replay: o estado do instante só tem a Z
  ctx.rp = { estado: () => z, tarefaViva: () => null }; pinta([tk("A", false)]);
  ctx.rp = null; ctx.selected = "A"; // repor() devolve a selecção de antes do replay
  assert.equal(pinta([tk("B", true), tk("A", false)]), "B");
});

test("fase 6: em todos os pares, a chave lugar só nas transições da copa e as idas à copa nunca da porta", () => {
  for (const a of ESTADOS) for (const b of ESTADOS) for (const x of SV.transicoes(a, b)) {
    if (x.transicao === "pose") continue; // poses finais (outra tarefa, histórico): sem lugar
    const pa = SV.poses(a)[x.alvo], pb = SV.poses(b)[x.alvo];
    assert.equal("lugar" in x, pa === "copa" || pb === "copa" ? ["sair", "ir-copa", "voltar"].includes(x.transicao) : false, JSON.stringify(x));
    if (x.transicao === "ir-copa") assert.notEqual(pa, "ausente");
    if (x.transicao === "copa") assert.equal(x.ms, 0);
  }
});

// ---- review ronda 1 (code-reviewer): «Seguir» guarda o id tal como vem; o paint() normaliza com o roleOf() da sala visível
test("Seguir: id avulso com lugar próprio na 3/4 fica escolhido; sem lugar cai no Biscate", () => {
  assert.match(HTML, /seguir: \(s, id, r\) => \{ sair\(\); roomKey = s; selected = id; picked = r; paint\(false\); \}/);
  const i = HTML.indexOf("\nfunction paint(animate) {"), src = HTML.slice(i, HTML.indexOf("\n}\n", i) + 3);
  assert.ok(src.indexOf("if (V || R().vista == \"frente\") picked &&= roleOf(picked)") > src.indexOf("V = C3.sala(R(), t)"), "normaliza depois de calcular a sala 3/4");
  const seats = { lider: [0, 0], triagem: [1, 1] }, roleOf = (r) => (Object.hasOwn(seats, r ?? "") ? r : "general");
  assert.equal(roleOf("triagem"), "triagem");
  assert.equal(roleOf("outro"), "general");
});

test("Seguir antes de chegar a 3/4: o id não é trocado pelo Biscate enquanto a sala ainda é pintada de frente", () => {
  const i = HTML.indexOf("\nfunction paint(animate) {"), src = HTML.slice(i, HTML.indexOf("\n}\n", i) + 3);
  const corre = (vista) => {
    const ctx = vm.createContext({ state: { tasks: [{ id: "A", running: true, squad: "ops" }], aprovacoes: [] }, vidaP: 1, V: null, C3: null, c3P: 1,
      vida: { render() {}, parar() {} }, rp: null, roomKey: "ops", selected: "A", selA: undefined, runAnt: undefined, picked: "triagem",
      roleOf: () => "general", sq: (t) => t.squad, shown: () => true, R: () => ({ vista, seats: {} }), $: () => ({}), amb: null, fab: null, topo: null,
      lat: null, document: {}, ...Object.fromEntries(["renderRooms", "renderTabs", "setHtml", "room", "renderApr", "renderInfo", "renderAjuda", "musicRoom", "hA"].map((n) => [n, () => {}])) });
    vm.runInContext(src, ctx); ctx.paint(false); return ctx.picked;
  };
  assert.equal(corre("cima"), "triagem"); // módulo 3/4 por chegar: fica o id
  assert.equal(corre("frente"), "general"); // de frente: igual ao main
});
