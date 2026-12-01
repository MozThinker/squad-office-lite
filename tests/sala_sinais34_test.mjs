// Sinais da sala em 3/4 (SPEC fase 7 §4 e CA-4/5/6/7/13/15/16/18/19; ADR-028): o bloco do room() do index.html num node:vm com o
// gancho do paint() (a mesma chamada a C3.sala() e o mesmo objecto passado ao C3.pintar(), lidos do index.html), o sala_vida.js e o
// sala_cima.js reais. Uma asserção por linha da tabela §4, na Dev e na genérica, num lugar de frente e num de costas (planta A+,
// CA-17). node --test tests/sala_sinais34_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import vm from "node:vm";
import { estadoDemo } from "../static/demo.js";
await import("../static/act.js");

const RAIZ = new URL("..", import.meta.url), ler = (f) => readFileSync(new URL(f, RAIZ), "utf8");
const HTML = ler("static/index.html"), CSS = ler("static/office.css");
const AGORA = Date.parse("2026-11-30T10:09:00Z");

// DOM falso: nós com innerHTML em texto; guarda todos os criados (a camada #sala-vida do sala_vida.js também)
const criados = [];
const no = (tag) => {
  const n = { tag, at: {}, dataset: {}, style: {}, children: [], parentNode: null, _ih: "", hidden: false, classList: { add() {}, remove() {} },
    setAttribute(k, v) { this.at[k] = String(v); }, getAttribute(k) { return this.at[k] ?? null; },
    get firstChild() { return this.children[0] ?? null; }, get lastChild() { return this.children.at(-1) ?? null; }, get id() { return this.at.id; }, set id(v) { this.at.id = v; },
    set innerHTML(v) { this._ih = v; if (tag === "div") this.children = [no("svg"), no("button")]; }, get innerHTML() { return this._ih; },
    get isConnected() { let p = this; while (p.parentNode) p = p.parentNode; return p.raiz === true; },
    appendChild(c) { c.parentNode?.children.splice(c.parentNode.children.indexOf(c), 1); c.parentNode = this; this.children.push(c); return c; },
    append(...cs) { cs.forEach((c) => this.appendChild(c)); },
    insertBefore(c, ref) { c.parentNode?.children.splice(c.parentNode.children.indexOf(c), 1); c.parentNode = this; const i = ref ? this.children.indexOf(ref) : -1; i < 0 ? this.children.push(c) : this.children.splice(i, 0, c); return c; },
    remove() { this.parentNode?.children.splice(this.parentNode.children.indexOf(this), 1); this.parentNode = null; },
    replaceChildren(...cs) { this.children.forEach((c) => (c.parentNode = null)); this.children = []; this.append(...cs); },
    querySelectorAll() { return []; }, animate() { return {}; } };
  criados.push(n);
  return n;
};
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.document = { hidden: false, documentElement: { dataset: {} }, addEventListener() {}, createElementNS: (ns, tag) => no(tag), createElement: (tag) => no(tag) };

const C3 = await import("../static/sala_cima.js"), SV = await import("../static/sala_vida.js");

// o gancho do paint(): o objecto do C3.pintar() tal como está no index.html
const OBJ = HTML.match(/V \? C3\.pintar\(\$\("#sala"\), (\{[^\n]*\})\)\n/)?.[1];
assert.ok(OBJ, "C3.pintar() no paint()");
assert.match(HTML, /V = null; if \(R\(\)\.vista != "frente"\) C3 \? \(V = C3\.sala\(R\(\), t\)\)/);

async function harness(cfg) {
  const i = HTML.indexOf("const ROLES = {"), j = HTML.indexOf("\n// separador de salas", i), bloco = HTML.slice(i, j);
  const decl = (n) => new RegExp(`(let|const|function)\\s[^;=]*\\b${n}\\b`).test(bloco);
  const FORA = { topo: "null", lat: "null", fab: "null", amb: "null", rp: "null", vida: "null", vidaP: "null", AJ: "null", rot: "(s) => s", hA: "() => rp?.agora() ?? __agora" };
  const pre = Object.entries(FORA).filter(([n]) => !decl(n)).map(([n, v]) => `let ${n} = ${v};`).join("");
  const q = no("div"), raiz = no("section");
  raiz.raiz = true;
  const ctx = vm.createContext({ location: { hash: "", search: "" }, document: { querySelector: () => q, activeElement: null }, CSS: { escape: String }, console,
    ACTIVIDADE: globalThis.ACTIVIDADE, localStorage: { getItem: () => null }, __cfg: cfg, __agora: AGORA, __C3: C3 });
  vm.runInContext(pre + bloco + `;aplicarCfg(__cfg); C3 = __C3; C3.iniciar({ ROLES, rl, cor, rot, paint() {} });
    globalThis.__h = { vida: (v) => (vida = v), cor, nome: (r) => esc(rl(r).name), salas: () => SQS, rp: (x) => (rp = x), ariaSala: (t) => ariaSala(t), fmtT, hA: () => hA(),
      pinta: (k, t, aprs, el) => { roomKey = k; V = null; if (R().vista != "frente") C3 ? (V = C3.sala(R(), t)) : 0;
        rp ? vida?.parar() : vida?.render(t, k, R(), aprs, false); return V ? (C3.pintar(el, ${OBJ}), V.G.A(V, t, roleOf)) : room(t); } };`, ctx); // a sala com a planta A+
  const h = ctx.__h;
  SV.iniciar({ raiz, cor: h.cor, nome: h.nome, salas: h.salas, repintar() {}, abrir() {} });
  h.vida(SV);
  await new Promise((ok) => C3.pronto(C3.disp({ lead: "tech-lead", seats: {} }), ok) && ok());
  // pinta a sala k e devolve o SVG em texto (aria, #fundo, #ordem e #sinais) e o que a camada #sala-vida tem
  h.svg = (k, t, aprs = []) => {
    const el = no("div"), r = h.pinta(k, t, aprs, el);
    if (typeof r === "string") return { frente: r };
    const svg = el.firstChild, [f, o, s] = svg.children, btn = raiz.children[0].children[1];
    const vida = criados.filter((n) => n.dataset.k && n.parentNode).map((n) => n._ih).join("");
    return { sala: r, aria: svg.at["aria-label"], fundo: f._ih, ordem: o.children.map((c) => c._ih).join(""), sinais: s._ih, luz: raiz.dataset.luz, btn, vida,
      tudo: f._ih + o.children.map((c) => c._ih).join("") + s._ih };
  };
  return h;
}

// Dev e uma squad de sessão com lead fora da Dev (genérica 3/4, agentes inventados do demo), mais Ops (sessão com lead da Dev)
const CFG = { marca: "Squad Office", fuso: "Europe/Lisbon", utilizador: { nome: "Ana" }, projectos: [{ id: "exemplo", nome: "Exemplo" }],
  squads: [{ id: "dev", nome: "Dev", lead: "tech-lead", personagem: "Maestro", formato: "worktree" },
    { id: "atendimento", nome: "Atendimento", lead: "responsavel", personagem: "Clara", formato: "sessao" },
    { id: "ops", nome: "Operações", lead: "tech-lead", personagem: null, formato: "sessao" }] };
const ST = estadoDemo(AGORA, 1, CFG), tk = (id) => structuredClone(ST.tasks.find((x) => x.id === id));
const H = await harness(CFG), PA = await import("../static/sala_planta.js"), CN = await import("../static/sala_cenario.js");
const A0 = tk("demo-dev-1").agents[1];
const ag = (role, o = {}) => ({ ...structuredClone(A0), role, desc: "tarefa de " + role, active: false, finished: false, stuck: false, act: null, end: null, ...o });
const kind = (k) => ({ kind: k, tool: "Edit", error: false, at: "2026-11-30T10:08:30.000Z" });
// as duas salas com a mesma tarefa-base: um a escrever, um a ler, um parado, um preso, um que entregou, o lead a coordenar
// (resto: agentes parados a mais, para a genérica ter lugares de costas que cheguem)
function tarefa(sala, papeis, resto = []) {
  const t = tk(sala === "dev" ? "demo-dev-1" : "demo-atendimento-1"), [esc, le, par, pre, ent] = papeis;
  t.working = [esc, le];
  t.agents = [ag(esc, { active: true, act: kind("editar") }), ag(le, { active: true, act: kind("ler") }), ag(par), ag(pre, { stuck: true }),
    ag(ent, { finished: true, end: "2026-11-30T10:00:00Z" }), ...resto.map((r) => ag(r))];
  return t;
}
// 2 variantes por sala: cada papel (a escrever, a ler, parado, preso, entregou) uma vez de frente e outra de costas
const DEVP = ["frontend-engineer", "architect", "backend-engineer", "code-reviewer", "devops-engineer"], GENP = ["triagem", "redaccao", "agenda", "vigia", "arquivo"];
const DEVP2 = ["architect", "frontend-engineer", "product-owner", "backend-engineer", "test-engineer"], GENP2 = ["arquivo", "agenda", "contas", "respostas", "faturas"];
const CASOS = [["dev", DEVP, "Maestro", []], ["dev", DEVP2, "Maestro", []], ["atendimento", GENP, "Clara", []], ["atendimento", GENP2, "Clara", ["vigia", "redaccao", "triagem"]]];
const LADO = { dev: [new Set(), new Set()], atendimento: [new Set(), new Set()] }; // [de frente, de costas]: sinais vistos
const lugar = (P, r) => P.ordem.match(new RegExp(`<g class="seat[^"]*" data-role="${r}"[^>]*>.*?(?=<g class="seat|$)`))?.[0] ?? assert.fail("sem lugar " + r);

test("a sala é 3/4: Dev com a planta da Dev e a de lead fora da Dev genérica, um lugar por agente da tarefa (CA-1/CA-14)", () => {
  const d = H.svg("dev", tarefa("dev", DEVP)), g = H.svg("atendimento", tarefa("atendimento", GENP));
  assert.equal(d.sala.desenho, "dev"); assert.equal(g.sala.desenho, "generica");
  assert.deepEqual(Object.keys(g.sala.seats).sort(), ["responsavel", ...GENP].sort());
  const demo = tk("demo-atendimento-1"), gd = H.svg("atendimento", demo);
  assert.deepEqual(Object.keys(gd.sala.seats).sort(), ["responsavel", ...demo.agents.map((a) => a.role)].sort());
});

for (const [k, P, lead, resto] of CASOS) {
  const nome = k === "dev" ? "Dev" : "genérica", [esc, le, par, pre, ent] = P;
  test(`§4 [${nome} ${P.join(" ")}]: nome, balão, typing, portátil/ícone, «zZ», «preso?», ✓, cadeira vazia, quadro, aria-label`, () => {
    const t = tarefa(k, P, resto), S = H.svg(k, t);
    for (const [r, x] of [[esc, "balão/typing/aceso"], [le, "ler"], [par, "zZ/repouso"], [pre, "preso?"], [ent, "✓/cadeira vazia/nome verde"]]) LADO[k][+S.sala.X.c.has(r)].add(x);
    // nome na secretária: activo com fundo, parado (não chamado) em cinza (pastilha «fora» da planta A+)
    assert.match(S.sinais, new RegExp(`fill="#1b1c2e" fill-opacity=".88"[^>]*/><text[^>]*fill="#fff">${CN.rotulo(lead)}</text>`), "nome do lead");
    if (k === "dev") assert.match(S.sinais, /font-weight="600"[^>]*fill="#b4bccd">Cadeado<\/text>/, "não chamado");
    // balão: texto igual ao de frente (actText), no <title>, e ícone do kind
    assert.match(S.tudo, new RegExp(`<title>${globalThis.ACTIVIDADE.actText(kind("editar")).replace(/[.*+?()[\]]/g, "\\$&")}</title>`));
    // typing: mãos 8×2 (2 grelhas de mãos) com sv-escrever; quem lê com sv-ler
    assert.match(lugar(S, esc), /<g class="sv-escrever"><g class="sv-ta">.*<g class="sv-tb">/);
    assert.match(lugar(S, le), /<g class="sv-ler">/);
    // portátil aceso em quem escreve; parado em repouso; quem entregou com ✓ (ptOk) e nome verde
    const pt = (e, r) => { const [cx, cy] = C3.centro(S.sala.seats[r]); // de costas: o ecrã visto de trás (planta A+)
      return S.sala.X.c.has(r) ? C3.pinta(PA.COSTAS.ecra[e], cx - 5, cy - 7) : C3.pinta(C3.MOVEIS[C3.PT[e]], cx - 10 + C3.LUGAR.pt[0], cy - 26 + C3.LUGAR.pt[1]); };
    assert.ok(lugar(S, esc).includes(pt("aceso", esc)), "aceso"); assert.ok(lugar(S, par).includes(pt("repouso", par)), "repouso");
    assert.ok(S.ordem.includes(pt("ok", ent)), "✓ no portátil");
    assert.match(S.sinais, new RegExp(`fill="#9be7b0">${CN.rotulo(H.nome(ent) === "Biscate" ? ent : H.nome(ent))}<`));
    // «zZ» de parado (lat.parado; sem lateral.js = parado)
    const zz = C3.pinta(C3.MOVEIS.z, ...C3.caixas(S.sala).balao[par].slice(0, 2).map((v) => v / 2));
    assert.ok(S.tudo.includes(zz), "zZ");
    // «preso?» por baixo do nome, âmbar (na caixa do lugar: de costas mais abaixo)
    const [px0, py0] = C3.caixas(S.sala).preso[pre].map((v) => v / 2);
    assert.match(S.sinais, new RegExp(`<path fill="#ffb74d" d="M${px0 + 1} ${py0}h[^>]*/><text[^>]*>preso\\?</text>`));
    // cadeira vazia: quem entregou sai da secretária (sem figura) e o portátil fica com ✓
    assert.doesNotMatch(lugar(S, ent), /class="(work|idle|fig)"/);
    // quadro na parede: fases (Dev) ou modo e estado (sessão), como de frente
    if (k === "dev") assert.match(S.sinais, /fill="#4c9a63" d="M36 6h4v1h-4z/); else assert.match(S.sinais, />sessao<\/text><path fill="#66bb6a"[^>]*\/><text[^>]*>a correr<\/text>/);
    // aria-label da sala: o mesmo do de frente (ariaSala), em texto
    assert.equal(S.aria, H.ariaSala(t).replace(/&amp;/g, "&"));
    assert.match(S.aria, new RegExp(`Escritório pixel art da sala ${k === "dev" ? "Dev" : "Atendimento"}`));
  });

  if (P === DEVP || P === GENP) test(`§4 [${nome}]: «!» do lead e «precisa de ti» (camada, botão nunca recriado), CI vermelho/verde com o Testes de pé, apagada, copa, noite`, () => {
    const t = tarefa(k, P), apr = [{ ...ST.aprovacoes[0], squad: k }];
    const S = H.svg(k, t, apr), btn = S.btn;
    assert.equal(btn.hidden, false); assert.match(btn.getAttribute("aria-label"), /^Abrir aprovação: /);
    assert.match(S.vida, /^<rect [^>]*stroke="#ffb74d"[^>]*\/><g transform="scale\(2\)">/, "«!» e contorno âmbar fixo no #sala-vida");
    assert.match(lugar(S, k === "dev" ? "tech-lead" : "responsavel"), /<g class="fig" transform="matrix/, "lead de mão no ar");
    assert.deepEqual(C3.centro(S.sala.seats[k === "dev" ? "tech-lead" : "responsavel"]), [80, 157], "CA-11: o lead no topo do eixo");
    assert.equal(S.vida, S.sala.G.ex(...S.sala.seats[k === "dev" ? "tech-lead" : "responsavel"]), "«!» na caixa do topo");
    assert.equal(H.svg(k, t, apr).btn, btn, "o mesmo botão");
    assert.match(S.aria, /precisa de ti: 1 aprovação/);
    // CI vermelho: placa, pastilha e o Testes de pé (Dev); CI verde: pastilha
    const ci = tarefa(k, P); ci.gh.ci = "vermelho";
    if (k === "dev") { ci.working.push("test-engineer"); ci.agents.push(ag("test-engineer", { active: true, act: kind("testes") })); }
    const V = H.svg(k, ci);
    assert.match(V.sinais, />CI vermelho<\/text>/); assert.match(V.aria, / · CI vermelho/);
    if (k === "dev") assert.match(lugar(V, "test-engineer"), /<g class="fig">/);
    const vd = tarefa(k, P); vd.gh.ci = "verde";
    assert.match(H.svg(k, vd).sinais, />CI verde<\/text>/);
    // apagada (sem tarefa a correr): véu por cima das secretárias e por baixo dos balões; luz apagada no #office
    const ap = tarefa(k, P); ap.running = false; ap.status = "concluída";
    const A = H.svg(k, ap);
    assert.equal(A.luz, "apagada"); assert.match(A.sinais, /class="sv-veu"/); assert.match(A.aria, /sala apagada/);
    // copa: quem entregou com a tarefa a correr senta-se no sofá; «Já entregaram» no painel calculado da tarefa
    assert.match(S.ordem, /— já entregou<\/title>/);
    assert.match(SV.entreguesH(t, (r) => r, k === "dev" ? "tech-lead" : "responsavel"), /Já entregaram: /);
    // noite: janela, céu e candeeiros da 3/4 com as classes do ambiente.js (CSS por #office[data-fase] e [data-luz])
    assert.match(S.fundo, /class="amb-e"/); assert.match(S.fundo, /class="amb-n"/); assert.match(S.fundo, /<g class="luz">/);
    assert.match(CSS, /#office\[data-luz="apagada"\] \.v34 \.luz \{ opacity: 0; \}/);
  });
}

test("CA-17: cada sinal do §4 visto num lugar de frente e num de costas, na Dev e na genérica", () => {
  for (const [k, [f, c]] of Object.entries(LADO)) for (const x of ["balão/typing/aceso", "ler", "zZ/repouso", "preso?", "✓/cadeira vazia/nome verde"]) assert.ok(f.has(x) && c.has(x), `${k} ${x}: ${f.has(x) ? "" : "frente"} ${c.has(x) ? "" : "costas"}`);
});

test("§4: palmas, confete, faixa do PR e feixe do CI vermelho continuam na 3/4 (transições do motor com a planta G)", () => {
  const S = H.svg("dev", tarefa("dev", DEVP)), G = S.sala.G, v = (o) => SV.vista({ ...tarefa("dev", DEVP), ...o }, "dev", S.sala, (r) => r);
  const a = v({ gh: { pr: null, ci: null } }), b = v({ gh: { pr: "aberto", ci: "vermelho" } }), c = v({ gh: { pr: "integrado", ci: null } });
  assert.ok(G && a.G === G);
  const tr = SV.transicoes(a, b).map((x) => x.transicao);
  for (const x of ["confete", "feixe", "veu-ci"]) assert.ok(tr.includes(x), x);
  assert.ok(SV.transicoes(b, c).some((x) => x.transicao === "faixa"));
  assert.ok(SV.transicoes(a, b).every((x) => x.ms <= SV.MAX_MS));
});

test("CA-4/CA-8: placa de um id de 40 caracteres (de frente e de costas) e de uma personagem de 24 cabem na caixa do lugar sem tocar a vizinha; nome inteiro no <title> e no aria-label", () => {
  const id = "a" + "b".repeat(38) + "c", pers = "Maria Antonieta Bonifácia".slice(0, 24);
  const h = H, cfg = structuredClone(CFG); cfg.squads[1].personagem = pers;
  return harness(cfg).then((h2) => {
    const lados = [];
    for (const antes of [[], ["aa", "ab"]]) { // o id no 1.º lugar da ilha (de frente) ou no 3.º (de costas)
      const t = tk("demo-atendimento-1"); t.working = [id]; t.agents = [ag(id, { active: true, act: kind("editar") }), ...antes.map((r) => ag(r))];
      const S = h2.svg("atendimento", t), K = C3.caixas(S.sala);
      lados.push(S.sala.X.c.has(id));
      for (const [r, nome] of [[id, id], ["responsavel", pers]]) {
        const curto = CN.rotulo(nome);
        assert.ok([...curto].length <= 8, curto);
        assert.ok(S.sinais.includes(`>${curto.replace(/&/g, "&amp;")}</text>`), curto);
        assert.equal(K.faixa[r][2] - K.faixa[r][0], 44); // 22 px: 8 letras de 4 px a 600 cabem (≈ 2,2 px cada)
        assert.match(lugar(S, r), new RegExp(`aria-label="${nome}, [^"]+"><title>${nome} — `));
      }
      const rs = Object.keys(S.sala.seats);
      for (const a of rs) for (const b of rs) if (a !== b) assert.ok(!(K.faixa[a][0] < K.faixa[b][2] && K.faixa[b][0] < K.faixa[a][2] && K.faixa[a][1] < K.faixa[b][3] && K.faixa[b][1] < K.faixa[a][3]), `${a} × ${b}`);
      assert.match(lugar(S, id), /Agente genérico \(Biscate\): /); // D-4: «Avulso» só na sala; o rl() global continua «Biscate»
    }
    assert.deepEqual(lados, [false, true]);
    assert.equal(h.nome(id), "Biscate");
  });
});

test("CA-5: personagem, nome da squad e texto dos agentes com <, \", & saem escapados na 3/4", async () => {
  const cfg = structuredClone(CFG), mau = `<img src=x onerror="1">&`;
  cfg.squads[1].personagem = mau; cfg.squads[1].nome = `<b>"&`;
  const h = await harness(cfg), t = tk("demo-atendimento-1");
  t.agents[0].desc = mau; t.agents[0].active = true; t.agents[0].act = null; t.mode = mau;
  const S = h.svg("atendimento", t);
  assert.doesNotMatch(S.tudo, /<img|<b>|onerror="1"/);
  assert.match(S.tudo, /&lt;img src=x onerror=&quot;1&quot;&gt;&amp;/);
  assert.match(S.fundo, />&lt;b&gt;&quot;&amp;</); // placa da genérica
});

test("CA-7: aprovação sem squad → «!» e «precisa de ti» no lead da 1.ª sala, na 3/4 e de frente", async () => {
  const apr = [{ ...ST.aprovacoes[0], squad: null }];
  for (const vista of ["cima", "frente"]) {
    const cfg = structuredClone(CFG); cfg.squads.forEach((s) => (s.vista = vista));
    const h = await harness(cfg), S = h.svg("dev", tk("demo-dev-1"), apr);
    if (vista === "cima") { assert.equal(S.btn.hidden, false); assert.match(S.vida, /stroke="#ffb74d"/); assert.match(S.aria, /precisa de ti: 1 aprovação/); }
    else assert.match(S.frente, /precisa de ti: 1 aprovação/);
    const o = h.svg("atendimento", tk("demo-atendimento-1"), apr);
    assert.doesNotMatch(o.aria ?? o.frente, /precisa de ti/, "só na 1.ª sala");
  }
});

test("CA-5 (0.7.1): tarefa parada sem aprovações — o gestor saiu (ausente) e o balão de fim não fica sobre a cadeira vazia; com aprovação fica", () => {
  const t = tk("demo-dev-1");
  Object.assign(t, { running: false, status: "concluída", working: [] });
  const fora = H.svg("dev", t), [x, y] = C3.caixas(fora.sala).balao["tech-lead"].slice(0, 2).map((v) => v / 2), bal = C3.pinta(C3.MOVEIS.balao, x, y);
  assert.equal(SV.pose("tech-lead"), "ausente");
  assert.ok(!fora.sinais.includes(bal), "balão na cadeira vazia");
  assert.ok(H.svg("dev", t, [{ ...ST.aprovacoes[0], squad: "dev" }]).sinais.includes(bal), "mão no ar: balão");
});

test("CA-15/CA-16: Replay — pose final sem andar, sem espera viva nem foco; relógio = hora do quadro no fuso; muda ao minuto", () => {
  const t = tarefa("dev", DEVP), ver = (ms) => { H.rp({ agora: () => ms, sufixo: () => " · replay" }); try { return H.svg("dev", t); } finally { H.rp(null); } };
  const R1 = ver(Date.parse("2026-11-30T08:15:20Z"));
  assert.match(R1.ordem, />08:15<\/text>/); // Lisboa no inverno = UTC
  assert.equal(ver(Date.parse("2026-11-30T08:15:59Z")).ordem, R1.ordem);
  assert.match(ver(Date.parse("2026-11-30T08:16:00Z")).ordem, />08:16<\/text>/);
  assert.doesNotMatch(R1.ordem, /class="ev-r"|class="cab" style|sv-escrever/); // sem espera viva nem mãos a mexer
  assert.match(R1.ordem, /tabindex="-1"/);
  assert.match(R1.aria, / · replay$/);
  assert.match(CSS, /main:has\(#replay\) \.v34 \.am/); // ambiente parado
  assert.match(H.svg("dev", t).ordem, />10:09<\/text>/); // ao vivo: hA()
  assert.ok(!/setInterval|setTimeout/.test(ler("static/sala_cima.js") + ler("static/sala_cenario.js")));
});

test("CA-18/CA-19: animações da 3/4 só transform/opacity (e steps()); opacidade nunca > 1×/s; paradas nas pausas", () => {
  const kf = (n) => CSS.match(new RegExp(`@keyframes ${n} \\{(.*)\\}\\n`))?.[1] ?? assert.fail(n);
  for (const n of ["am-sobe", "am-luz", "am-abana", "ev-r", "ev-o", "spin34"]) for (const [, p] of kf(n).matchAll(/([\w-]+):/g)) assert.ok(["transform", "opacity"].includes(p), `${n}: ${p}`);
  // .am: trocas de opacidade por segundo = passos × segmentos / duração (luz: 2 segmentos), ≤ 1
  {
    for (const c of [H.svg("dev", null).sala.C, H.svg("atendimento", null).sala.C]) for (const q of c.p) for (const [, , , n, t, , s] of q.slice(4))
      if (/luz|sobe/.test(n)) assert.ok(s * (n === "luz" ? 2 : 1) / t <= 1, `${q[0]} ${n}: ${s}/${t}`);
    assert.match(CSS, /\.v34 \.am \{ animation: var\(--n\) var\(--t\) steps\(var\(--s\)\)/);
    assert.match(CSS, /animation: spin34 1\.5s steps\(8\) 2;/); // finito: 2 voltas
    assert.match(CSS, /svg \.ev-o \{ opacity: 0; animation: ev-o var\(--o\) steps\(1\)/); // ≥ 3 s (sala_cima_test)
    for (const p of ['[data-anim="off"]', "#office[data-oculto]", "main:has(#replay)"]) {
      assert.ok(CSS.includes(`${p} .v34 .am`), p); assert.ok(CSS.includes(`${p} ${p === '[data-anim="off"]' ? "svg " : ""}:is(.ev-r, .ev-o)`), p);
    }
    assert.match(CSS, /@media \(prefers-reduced-motion: reduce\) \{ svg \*, \.dot\.run \{ animation: none !important; \} \}/);
  }
});

test("CA-6: nenhum director geral do Office (git grep sem distinção de maiúsculas) em static/, tests/, tools/, docs/, README e CHANGELOG", (t) => {
  let r;
  try { r = execFileSync("git", ["grep", "-nIi", "jarvi" + "s", "--", "static", "tests", "tools", "docs", "README*", "CHANGELOG.md"], { cwd: RAIZ, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
  catch (e) { if (e.status === 1) r = ""; else return t.skip("sem git"); }
  assert.equal(r, "");
});
