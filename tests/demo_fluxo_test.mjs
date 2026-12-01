// ?demo=fluxo (fluxo.js): a sequência de fases por tempo, determinismo, as 15 chaves de topo do /api/state, o Quadro só de
// leitura e nada de rede além do GET api/config
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const F = await import("../static/fluxo.js");
const D = await import("../static/demo.js");
const CHAVES = JSON.parse(readFileSync(new URL("./estado_chaves.json", import.meta.url), "utf8"));
const CFG = { fuso: "Africa/Maputo", squads: [{ id: "notas", nome: "Notas", lead: "cmo", formato: "sessao" }, { id: "dev", nome: "Dev", lead: "tech-lead", formato: "worktree" }],
  projectos: [{ id: "loja", nome: "Loja", glifo: "◆" }, { id: "menu", nome: "Menu", glifo: "●" }], utilizador: { nome: "Ana" } };
const AGORA = Date.parse("2026-11-28T12:00:00Z");
const em = (s) => F.estadoFluxo(AGORA, s * 1000, 1, CFG);
const tf = (s) => em(s).tasks[0];
const quem = (s) => tf(s)?.working ?? [];
const activos = (s) => (tf(s)?.agents ?? []).filter((a) => a.active).map((a) => a.role);

test("fluxo: fases por ordem no ciclo de 120 s e de novo no ciclo seguinte", () => {
  assert.equal(F.CICLO_S, 120);
  assert.deepEqual(F.FASES.map((f) => f[1]), ["pedido", "preparar", "ler", "delegar", "spec", "plan", "plano", "codigo", "testes", "revisao", "correcao",
    "verde", "pr", "ci", "aprovacao", "aprovada", "feito"]);
  const inicios = F.FASES.map((f) => f[0]);
  assert.deepEqual(inicios, [...inicios].sort((a, b) => a - b));
  for (const [ini, k] of F.FASES) {
    assert.equal(F.faseEm(ini * 1000).fase, k);
    assert.equal(F.faseEm((F.CICLO_S + ini + 0.5) * 1000).fase, k);
  }
  assert.equal(F.faseEm(119999).fase, "feito");
  assert.equal(F.faseEm(120000).ciclo, 1);
  assert.equal(F.faseEm(-5).fase, "pedido");
  assert.equal(F.velDe("2"), 2); assert.equal(F.velDe("0"), 1); assert.equal(F.velDe("99"), 1); assert.equal(F.velDe(null), 1);
});

test("fluxo: determinístico (mesmos argumentos = mesmo estado) e com as chaves do servidor", () => {
  for (let s = 0; s < F.CICLO_S; s += 0.5) {
    const a = em(s);
    assert.deepEqual(em(s), a);
    assert.deepEqual(F.estadoFluxo(AGORA, (s + F.CICLO_S) * 1000, 1, CFG), a, `ciclo seguinte ${s}`);
    assert.deepEqual(Object.keys(a).sort(), [...CHAVES.topo].sort());
    assert.equal(a.tasks.length <= 1, true);
    for (const t of a.tasks) {
      assert.deepEqual(Object.keys(t).sort(), [...CHAVES.tarefa].sort());
      assert.deepEqual(Object.keys(t.lead).sort(), [...CHAVES.lider].sort());
      for (const g of t.agents) assert.deepEqual(Object.keys(g).sort(), [...CHAVES.agente].sort());
      assert.equal(t.titulo, "Agenda para uma barbearia");
      assert.equal(t.squad, "dev");   // a 1.ª squad worktree, não a 1.ª da lista
      for (const r of t.working) assert.ok(r === "tech-lead" || t.agents.some((g) => g.role === r && g.active), `${s}: ${r}`);
    }
    assert.deepEqual(a.falhas_exec, []);   // sem falhas no guião
    assert.equal(a.alerts.count, 0);
    assert.equal(a.espera.n, a.espera.itens.length);
    assert.ok(a.tasks.every((t) => t.status !== "erro" && !t.fim?.erro));
  }
});

test("fluxo: cada fase acende quem trabalha e quem acabou fica feito", () => {
  assert.equal(tf(1), undefined);                                   // o pedido ainda é só um brief
  assert.equal(tf(5).status, "a preparar"); assert.deepEqual(quem(5), []);
  assert.equal(tf(8).lead.act.kind, "ler");
  assert.equal(tf(10).lead.act.kind, "delegar"); assert.deepEqual(quem(10), ["tech-lead"]);
  assert.deepEqual(activos(18), ["product-owner"]); assert.equal(tf(18).phases.SPEC, false);
  assert.deepEqual(activos(25), ["architect"]); assert.equal(tf(25).phases.SPEC, true);
  assert.ok(tf(25).agents.find((g) => g.role === "product-owner").finished);
  assert.equal(tf(31).lead.act.kind, "delegar"); assert.equal(tf(31).phases.PLAN, true);
  // construção em paralelo, com balões diferentes
  for (const s of [36, 45]) {
    assert.deepEqual(activos(s), ["backend-engineer", "frontend-engineer"]);
    const [b, f] = tf(s).agents.filter((g) => g.active).map((g) => g.act.kind);
    assert.notEqual(b, f, `${s}`);
    assert.deepEqual(new Set([b, f]), new Set(["editar", "testes"]));
  }
  assert.deepEqual(activos(52), ["test-engineer"]);
  const rev = tf(63).agents.find((g) => g.active);
  assert.equal(rev.role, "code-reviewer"); assert.equal(rev.act, null); assert.match(rev.desc, /⚠️/);   // o balão mostra o aviso
  assert.ok(em(63).feed.some((e) => e.role === "code-reviewer" && e.error));
  assert.deepEqual(activos(72), ["backend-engineer"]);
  assert.deepEqual(activos(85), ["test-engineer"]); assert.equal(tf(85).phases.QA, false);
  assert.equal(tf(93).phases.QA, true); assert.match(tf(93).pr, /\(open\)$/); assert.equal(tf(93).lead.act.kind, "pr_aberto"); assert.equal(tf(93).gh.ci, null);
  assert.equal(tf(96).gh.ci, "verde"); assert.equal(tf(96).lead.act.kind, "ci_verde");
  // aprovação chega, fica aprovada sozinha e o PR integra
  assert.equal(em(96).aprovacoes.length, 0);
  const a = em(99).aprovacoes[0];
  assert.equal(a.abertas, 1); assert.equal(a.decisoes[0].aberta, true);
  assert.equal(tf(99).running, false); assert.equal(tf(99).status, "concluída");
  assert.ok(em(99).espera.itens.some((x) => x.tipo === "aprovacao"));
  const b = em(114).aprovacoes[0];
  assert.equal(b.abertas, 0); assert.equal(b.decisoes[0].feito, "aprovado");
  assert.equal(em(117).aprovacoes.length, 0);
  assert.match(tf(117).pr, /\(merged\)$/); assert.equal(tf(117).gh.pr, "integrado"); assert.equal(em(117).espera.n, 0);
  // a sala acalma: ninguém activo e todos os que trabalharam feitos
  assert.deepEqual(quem(117), []);
  assert.ok(tf(117).agents.every((g) => g.finished && !g.active));
  // custo plausível, a crescer até ao fim
  assert.equal(tf(117).cost_usd, 2.84);
  assert.ok(tf(40).cost_usd > tf(10).cost_usd && tf(40).cost_usd < 2.84);
});

test("fluxo: Quadro só de leitura com o cartão a passar de coluna", () => {
  const col = (s) => F.quadroFluxo(AGORA, s * 1000, 1, CFG).cartoes.map((c) => [c.fonte, c.coluna]);
  const q = F.quadroFluxo(AGORA, 0, 1, CFG);
  assert.deepEqual(Object.keys(q), ["v", "agora", "versao", "escrita", "invalidos", "aviso", "token", "colunas", "projectos", "cartoes"]);
  assert.equal(q.escrita, false);
  assert.deepEqual(q.colunas.map((c) => c.chave), ["ideias", "a-fazer", "em-curso", "a-espera", "feito"]);
  assert.deepEqual(q.projectos.map((p) => p.chave), ["loja", "menu", "outro"]);
  assert.deepEqual(col(1), [["brief", "a-fazer"]]);
  assert.deepEqual(col(5), [["dev", "em-curso"]]);
  assert.deepEqual(col(40), [["dev", "em-curso"]]);
  assert.deepEqual(col(99), [["dev", "a-espera"], ["aprovacao", "a-espera"]]);
  assert.deepEqual(col(114), [["dev", "a-espera"]]);
  assert.deepEqual(col(117), [["dev", "feito"]]);
  assert.equal(F.quadroFluxo(AGORA, 117000, 1, CFG).cartoes[0].custo_usd, 2.84);
  assert.deepEqual(F.quadroFluxo(AGORA, 40000, 1, CFG), F.quadroFluxo(AGORA, 40000, 1, CFG));
});

test("fluxo: polls a 1 s (ou mais depressa com vel) só para os intervalos do estado e do Quadro", () => {
  assert.equal(D.intervaloFluxo(8000), 1000);
  assert.equal(D.intervaloFluxo(15000, 4), 250);
  assert.equal(D.intervaloFluxo(15000, 8), 200);
  assert.equal(D.intervaloFluxo(5000), 5000);
});

function janela(search) {
  const pedidos = [], dados = new Map(), intervalos = [];
  class Storage { getItem(k) { return dados.has(k) ? dados.get(k) : null; } setItem(k, v) { dados.set(k, String(v)); } removeItem(k) { dados.delete(k); } }
  const el = () => ({ insertAdjacentHTML() {}, textContent: "", append() {} });
  const w = { location: { search, href: "http://x/" + search, hash: "", pathname: "/" }, Response, Storage, localStorage: new Storage(),
    fetch: async (u) => { pedidos.push(String(u)); return new Response(JSON.stringify(CFG), { status: 200 }); },
    setInterval: (fn, ms) => { intervalos.push(ms); return 1; },
    history: { replaceState() {} }, addEventListener() {},
    document: { createElement: el, head: { append() {} }, body: { classList: { add() {} } }, querySelector: el, addEventListener() {}, title: "Squad Office" } };
  return { w, pedidos, dados, intervalos };
}

test("fluxo: instalar só faz o GET api/config; o state e o Quadro são do guião; escritas bloqueadas", async () => {
  const { w, pedidos, dados, intervalos } = janela("?demo=fluxo&t=50");
  await D.instalar(w);
  const st = await (await w.fetch("api/state")).json();
  assert.equal(st.tasks[0].titulo, "Agenda para uma barbearia");
  assert.ok(["testes", "revisao"].includes(F.faseEm(50000 + 1).fase));
  const q = await w.fetch("api/quadro");
  assert.equal(q.status, 200); assert.equal((await q.json()).escrita, false);
  assert.equal((await w.fetch("api/quadro", { method: "POST", body: "{}" })).status, 503);
  assert.equal((await w.fetch("api/aprovacoes/decidir", { method: "POST", body: "{}" })).status, 503);
  assert.deepEqual(pedidos, ["api/config"]);   // nada mais saiu
  w.setInterval(() => {}, 8000); w.setInterval(() => {}, 15000); w.setInterval(() => {}, 5000);
  assert.deepEqual(intervalos, [250, 1000, 1000, 5000]);   // 250: abrir a aprovação do guião e limpar os avisos
  w.localStorage.setItem("music", "1");
  assert.deepEqual([...dados.keys()], ["demo:music"]);
  assert.equal(w.document.title, "[demo] Squad Office");
});

test("demo=1 continua igual: sem Quadro do guião nem polls mais rápidos", async () => {
  const { w, intervalos } = janela("?demo=1");
  await D.instalar(w);
  assert.equal((await w.fetch("api/quadro")).status, 503);
  const st = await (await w.fetch("api/state")).json();
  assert.ok(st.tasks.length >= 2);
  w.setInterval(() => {}, 8000);
  assert.deepEqual(intervalos, [8000]);
});

test("fluxo.js só é carregado pelo demo.js com demo=fluxo e o selo é o mesmo", () => {
  const ler = (f) => readFileSync(new URL("../static/" + f, import.meta.url), "utf8");
  assert.match(ler("demo.js"), /q\.get\("demo"\) === "fluxo" \? await import\("\.\/fluxo\.js"\)/);
  assert.doesNotMatch(ler("index.html"), /fluxo\.js/);
  assert.match(ler("demo.js"), /DEMO · dados fictícios/);
  assert.doesNotMatch(ler("fluxo.js"), /fetch\(|localStorage|Date\.now|Math\.random/);
});

test("fluxo: avisos um de cada vez, 4 s, nenhum no Quadro nem no recomeço", () => {
  const a = (chave, visto) => ({ chave, visto });
  // aos 97 s (aprovacao) chegam 3 de uma vez: fica a aprovação
  const tres = [a("fim:t", 1000), a("apr:dev/agenda-barbearia-publicar.md", 1000), a("pr:dev/t", 1000)];
  assert.deepEqual(F.avisosAFechar(tres, 1500, false, "aprovacao"), ["fim:t", "pr:dev/t"]);
  // sem aprovação fica o mais recente
  assert.deepEqual(F.avisosAFechar([a("fim:t", 1000), a("pr:t:integrado", 2000)], 2500, false, "feito"), ["fim:t"]);
  // sai sozinho aos 4 s
  assert.deepEqual(F.avisosAFechar([a("pr:t:integrado", 2000)], 2000 + F.AVISO_MS - 1, false, "feito"), []);
  assert.deepEqual(F.avisosAFechar([a("pr:t:integrado", 2000)], 2000 + F.AVISO_MS, false, "feito"), ["pr:t:integrado"]);
  // nenhum no Quadro nem na fase «pedido» (recomeço)
  assert.deepEqual(F.avisosAFechar([a("pr:t:integrado", 2000)], 2001, true, "feito"), ["pr:t:integrado"]);
  assert.deepEqual(F.avisosAFechar([a("pr:t:integrado", 2000)], 2001, false, "pedido"), ["pr:t:integrado"]);
  assert.deepEqual(F.avisosAFechar([], 0, false, "codigo"), []);
});

test("fluxo: a aprovação do guião tem as chaves do servidor e acende o gestor da sala do fluxo (não a 1.ª sala)", async () => {
  const V = await import("../static/sala_vida.js");
  const a = em(99).aprovacoes;
  assert.equal(a.length, 1);
  assert.deepEqual(Object.keys(a[0]).sort(), [...CHAVES.aprovacao].sort());
  const por = V.aprovacoesDaSala(a, CFG.squads.map((s) => s.id));
  assert.equal(por.dev.length, 1);
  assert.equal(por.notas.length, 0);
  assert.equal(V.aprovacoesDaSala(em(114).aprovacoes, ["notas", "dev"]).dev.length, 0); // aprovada: a mão baixa
});

test("demo (ADR-028): squad de sessão com lead fora da Dev → 2 a 4 agentes inventados, um lugar cada na genérica 3/4; Dev e sessões da Dev como antes", async () => {
  const L = await import("../static/sala_cima.js");
  const cfg = { squads: [{ id: "dev", nome: "Dev", lead: "tech-lead", formato: "worktree" }, { id: "ops", nome: "Ops", lead: "tech-lead", formato: "sessao" },
    { id: "atendimento", nome: "Atendimento", lead: "responsavel", formato: "sessao" }] };
  const AG = Date.parse("2026-11-30T10:09:00Z"), vistos = new Set();
  for (const sem of [1, 2, 3, 4, 5]) {
    const st = D.estadoDemo(AG, sem, cfg), tk = (id) => st.tasks.find((t) => t.id === id);
    assert.deepEqual(D.estadoDemo(AG, sem, cfg), st);
    assert.deepEqual(tk("demo-dev-1").agents.map((a) => a.role), ["architect", "backend-engineer", "frontend-engineer"]);
    assert.deepEqual(tk("demo-ops-1").agents.map((a) => a.role), ["general"]);
    const t = tk("demo-atendimento-1"), roles = t.agents.map((a) => a.role);
    assert.ok(roles.length >= 2 && roles.length <= 4 && new Set(roles).size === roles.length && roles.every((r) => /^[a-z]+$/.test(r) && r !== "general"), roles.join());
    roles.forEach((r) => vistos.add(r));
    assert.ok(t.working.every((r) => roles.includes(r)));
    const sala = L.disp({ name: "Atendimento", lead: "responsavel", seats: {}, optional: [] }, t, {});
    assert.equal(sala.desenho, "generica");
    assert.deepEqual(Object.keys(sala.seats).sort(), ["responsavel", ...roles].sort());
    assert.equal(tk("demo-atendimento-2").agents[0].role, roles[0]);
  }
  assert.ok(vistos.size >= 4, [...vistos].join());
  // o guião do fluxo percorre-se até ao fim com uma squad genérica na config
  for (let s = 0; s < F.CICLO_S; s += 3) assert.ok(F.estadoFluxo(AG, s * 1000, 1, cfg).tasks.length <= 1);
});
