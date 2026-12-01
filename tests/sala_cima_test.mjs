// Sala em vista 3/4 (porta do Office, ADR-028; SPEC fase 7 A+): static/sala_cima.js com o sala_cenario.js e a planta A+
// (sala_planta.js), Dev e genérica. Geometria,
// camadas montadas uma vez, portátil, mãos, rótulos e caixas sem sobreposição, quadro das squads de sessão, Replay, nós e peso.
// Papéis e lugares do index.html do Lite. node --test tests/sala_cima_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const RAIZ = new URL("..", import.meta.url), ler = (f) => readFileSync(new URL(f, RAIZ), "utf8");
const HTML = ler("static/index.html");
const bloco = (ini, fim) => { const i = HTML.indexOf("\n" + ini); assert.ok(i >= 0, `falta ${ini}`); return HTML.slice(i, HTML.indexOf(fim, i) + fim.length); };
const IX = vm.runInNewContext(bloco("const ROLES = {", "\n};") + bloco("const rl = ", "b; };") + bloco("const SEATS = {", "};") + bloco("function salasDe(c) {", "\n}\n")
  + "\nconst R = () => null;\n({ ROLES, rl, SEATS, salasDe })");
const ROLES = JSON.parse(JSON.stringify(IX.ROLES));
const salaCfg = (lead, o = {}) => JSON.parse(JSON.stringify(IX.salasDe({ squads: [{ id: "s", nome: "Dev", lead, formato: "worktree", ...o }] }).s));

// DOM mínimo para o sala_vida.js real (importado pelo sala_cima.js)
const el0 = () => ({ dataset: {}, style: {}, children: [], classList: { add() {}, remove() {} }, setAttribute() {}, append() {}, remove() {}, lastChild: null, innerHTML: "" });
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.document = { hidden: false, documentElement: { dataset: {} }, addEventListener() {}, createElementNS: el0,
  createElement: () => { const d = el0(); Object.defineProperty(d, "innerHTML", { set() { d.children = [el0(), el0(), el0()]; } }); return d; } };

const C = await import("../static/sala_cima.js"), SV = await import("../static/sala_vida.js"), AR = await import("../static/sala_arte.js");
const DEV0 = C.disp(salaCfg("tech-lead"), null, ROLES);
await new Promise((ok) => C.pronto(DEV0, ok) && ok());
// a Dev em 3/4 é a da planta A+ com os 12 lugares (Faz-Tudo e Biscate chamados), como o pintar() e o sala_vida.js a vêem
const CN = await import("../static/sala_cenario.js"), PA = await import("../static/sala_planta.js");
const DEV = PA.sala34(DEV0, { agents: [{ role: "ajudante" }, { role: "general" }] });
const toca = (a, b) => Math.min(a[2], b[2]) > Math.max(a[0], b[0]) && Math.min(a[3], b[3]) > Math.max(a[1], b[1]);
const RL = (r) => ROLES[r] || ROLES.general, cor = (r) => ({ h: RL(r).hair, s: "#d7a27a", e: "#212121", c: RL(r).shirt });
const FASES = [["done"], ["done"], ["now"], [""], [""]].map(([state], i) => ({ name: "SPEC PLAN CODE QA PR".split(" ")[i], state }));
// E como o index.html o passa ao pintar() (ds do lugaresDe(): [papel, a trabalhar, usado, entregou, o que faz, parado]); sv = poses fixas
function estadoE({ sala = DEV, ds, bal = [], presos = [], poses = {}, kinds = {}, t = null, rp = false, sv = true, hora = "10:09" } = {}) {
  return { rp, sala, t, id: "dev", roleOf: (r) => r, picked: null, RL, cor, aria: "Escritório pixel art da sala Dev", fases: FASES, st: null, hora,
    sv: sv && { pose: (r) => poses[r] ?? "sentado", gesto: (r) => "sv-" + SV.gestoDe(kinds[r]) },
    ds: ds ?? Object.keys(sala.seats).filter((r) => !sala.optional.includes(r)).map((r) => [r, true, true, false, "a fazer", 1]), bal, presos: new Set(presos) };
}

test("planta A+: Dev = 10 lugares fixos + Faz-Tudo e Biscate; centro = lugar da regra, secretária de 20 px e vãos ≥ 12 px na mesma fila", () => {
  assert.equal(DEV0.desenho, "dev"); assert.equal(PA.sala34(DEV0).h, 350); assert.equal(DEV.h, 414);
  assert.deepEqual(Object.keys(DEV0.seats).sort(), Object.keys(IX.SEATS).sort());
  assert.ok(C.MOVEIS.sec.every((l) => l.length === 20));
  const cs = Object.values(DEV.seats).map(C.centro);
  for (const m of DEV.P.mesas) assert.deepEqual(C.centro(DEV.seats[m.papel]), [m.x, m.y]);
  assert.deepEqual([...new Set(cs.map((c) => c[0]))].sort((a, b) => a - b), [16, 35, 48, 80, 112, 144]);
  assert.deepEqual([...new Set(cs.map((c) => c[1]))].sort((a, b) => a - b), [63, 84, 157, 178]);
  for (const a of cs) for (const b of cs) if (a !== b && a[1] === b[1]) assert.ok(Math.abs(a[0] - b[0]) - 20 >= 12, `${a} ${b}`);
  const h = C.itens(estadoE()).find((i) => i.k === "l:architect").html;
  assert.match(h, /fill="#c98f52" d="M39 58h18v1h-18z"/);
});

test("pronto(): só Dev e genérica; outro desenho nunca (frente); cenário pedido uma vez", () => {
  assert.equal(C.pronto(DEV0, () => assert.fail()), true);
  assert.equal(C.pronto({ ...DEV0, desenho: "marketing" }, () => assert.fail()), false);
  assert.equal(C.pronto(C.disp(salaCfg("responsavel", { formato: "sessao" }), null, ROLES), () => assert.fail()), true);
  const M = ler("static/sala_cima.js");
  assert.equal(M.match(/import\("\.\/sala_cenario\.js"\)/g).length, 1);
  assert.match(M, /Promise\.all\(\[import\("\.\/sala_cenario\.js"\), import\("\.\/sala_planta\.js"\)\]\)/);
  assert.doesNotMatch(M, /sala_cima_salas/);
});

test("fundo puro (parede, janela, porta, mosaico, candeeiros, noite); quadro de fases e CI nos sinais; copa W da planta A+", () => {
  const f = C.fundo(DEV);
  assert.equal(C.fundo({ ...DEV }), f);
  for (const [k, [x, y]] of [["janela", C.POS.janela], ["porta", C.POS.porta]]) assert.ok(f.includes(`M${x} ${y}h${C.MOVEIS[k][0].length}v1`), k);
  assert.match(f, /fill="#8b9aa6" d="M0 135h46v37h-46z"/); // mosaico da copa W
  assert.match(f, /class="amb-e"/); assert.match(f, /class="amb-n"/); assert.match(f, /<g class="luz">/);
  assert.doesNotMatch(f, /<text|seat/);
  const it = C.itens(estadoE());
  assert.ok(it.find((i) => i.k === "sofa").html.includes("M3 141h40v1"), "sofá encostado à parede da copa W");
  assert.ok(it.some((i) => /^n\d/.test(i.k) && i.html.includes("M2 123h7v1")), "máquina no nicho da copa W");
  const s = C.sinais(estadoE({ t: { gh: { pr: "integrado", ci: "vermelho" } } }));
  assert.match(s, /fill="#4c9a63" d="M36 6h4v1h-4zM41 6h4v1h-4zM36 7h4v1h-4zM41 7h4v1h-4zM36 8h4v1h-4zM41 8h4v1h-4z"/);
  assert.match(s, /fill="#2f6e48" d="M56 6h3v1h-3z/);
  assert.match(s, />CI vermelho<\/text>/);
  assert.match(C.sinais(estadoE({ t: { gh: { ci: "verde" } } })), />CI verde<\/text>/);
  assert.doesNotMatch(C.sinais(estadoE({ t: { gh: { ci: "pendente" } } })), /CI /);
});

test("P-3: squad de sessão — quadro com o modo e a pastilha do estado (cor do statusClass), sem células de fases", () => {
  const ses = PA.sala34(C.disp(salaCfg("tech-lead", { formato: "sessao", nome: "Operações" }), null, ROLES));
  assert.equal(ses.fases, false);
  C.iniciar({ ROLES, rl: (r) => RL(r), cor, rot: (s) => "«" + s + "»" });
  const t = { status: "a correr", mode: "sessao<x>", gh: {} }, s = C.sinais({ ...estadoE({ sala: ses, t }), st: "s-run" });
  assert.match(s, /fill="#1b1c2e">sessao&lt;x&gt;<\/text><path fill="#66bb6a" d="M36 6\.5h24v3h-24z"\/><text[^>]*>«a correr»<\/text>/);
  assert.doesNotMatch(s, /fill="#4c9a63"/);
  assert.match(C.sinais(estadoE({ sala: ses })), />operações<\/text><path fill="#cfd8dc"[^>]*\/><text[^>]*>sem trabalho<\/text>/);
  // Dev (worktree): como de frente, «projecto · modo» (ou «sem trabalho») no quadro e o nome de cada fase na casa
  const dv = C.sinais(estadoE({ t: { project: "loja<x>", mode: "goal", gh: {} } }));
  assert.match(dv, /font-size="1\.8"[^>]*>loja&lt;x&gt; · goal<\/text>/); assert.doesNotMatch(dv, /#66bb6a/);
  for (const [i, n] of ["SPEC", "PLAN", "CODE", "QA", "PR"].entries()) assert.match(dv, new RegExp(`<text x="${38 + 5 * i}" y="8\\.8"[^>]*>${n}</text>`), n);
  assert.match(C.sinais(estadoE()), />sem trabalho<\/text>/);
});

// DOM falso que conta o que o pintar() faz
function domFalso() {
  const conta = { cria: 0, html: 0, insere: 0, tira: 0 };
  const no = (tag) => {
    const n = { tag, at: {}, children: [], parentNode: null, _ih: "",
      setAttribute(k, v) { this.at[k] = String(v); }, getAttribute(k) { return this.at[k] ?? null; },
      get firstChild() { return this.children[0] ?? null; }, get id() { return this.at.id; },
      set innerHTML(v) { conta.html++; this._ih = v; }, get innerHTML() { return this._ih; },
      get isConnected() { let p = this; while (p.parentNode) p = p.parentNode; return p.raiz === true; },
      appendChild(c) { c.parentNode?.children.splice(c.parentNode.children.indexOf(c), 1); c.parentNode = this; this.children.push(c); return c; },
      append(...cs) { cs.forEach((c) => this.appendChild(c)); },
      insertBefore(c, ref) { conta.insere++; c.parentNode?.children.splice(c.parentNode.children.indexOf(c), 1); c.parentNode = this; const i = ref ? this.children.indexOf(ref) : -1; i < 0 ? this.children.push(c) : this.children.splice(i, 0, c); return c; },
      remove() { conta.tira++; this.parentNode?.children.splice(this.parentNode.children.indexOf(this), 1); this.parentNode = null; },
      replaceChildren(...cs) { this.children.forEach((c) => (c.parentNode = null)); this.children = []; this.append(...cs); } };
    return n;
  };
  globalThis.document = { ...globalThis.document, createElementNS: (ns, tag) => { conta.cria++; return no(tag); } };
  const el = no("div");
  el.raiz = true;
  return { el, conta };
}

test("3 camadas montadas uma vez (fundo, ordem com #andam, sinais); a sondagem seguinte só mexe no que mudou", () => {
  const { el, conta } = domFalso();
  const a = estadoE(), b = estadoE({ poses: { architect: "ausente", "code-reviewer": "mao-no-ar" }, bal: [["tech-lead", "a delegar", "delegar"]] });
  C.pintar(el, a);
  const svg = el.firstChild, [f, o, s] = svg.children;
  assert.deepEqual(svg.children.map((c) => c.id), ["fundo", "ordem", "sinais"]);
  assert.deepEqual([svg.at.class, svg.at.viewBox, f.at.transform, o.at.transform, s.at.transform], ["v34", "0 0 320 414", "scale(2)", "scale(2)", "scale(2)"]);
  assert.equal(s.at["pointer-events"], "none");
  assert.equal(el._h, null); // o setHtml volta a pintar a frente
  // planta A+: #andam no fim da ordem (quem anda por cima da mobília, por baixo dos sinais)
  const ks = o.children.map((c) => c.at["data-k"] ?? c.id), ia = ks.indexOf("andam");
  assert.equal(ia, ks.length - 1, ks.join());
  assert.equal(C.andam(), o.children[ia]); assert.equal(o.children[ia].at.transform, "scale(.5)");
  const fh = f.innerHTML, n0 = { ...conta };
  C.pintar(el, a);
  assert.deepEqual(conta, n0);
  C.pintar(el, b);
  assert.equal(el.firstChild, svg); assert.equal(f.innerHTML, fh);
  assert.equal(conta.html - n0.html, 4, "3 lugares (o lead ganha o kind no <title>) e os sinais"); assert.equal(conta.insere, n0.insere); assert.equal(conta.cria, n0.cria);
  // sai um lugar → remove() da cadeira e do lugar (sem vagas); outra sala/altura/Replay → remonta
  const n1 = { ...conta };
  C.pintar(el, { ...b, ds: b.ds.filter((d) => d[0] !== "devops-engineer") });
  assert.equal(conta.tira, n1.tira + 2);
  C.pintar(el, { ...b, rp: true });
  assert.notEqual(el.firstChild, svg);
});

test("portátil com um estado por estado do lugar; mãos a escrever num irmão do .work com a classe do gesto; balão e «zZ»", () => {
  const T = [["sentado", true, 0, "aceso"], ["sentado", false, 0, "repouso"], ["palmas", false, 0, "repouso"], ["mao-no-ar", true, 0, "repouso"], ["de-pe", false, 0, "repouso"],
    ["ausente", false, 1, "ok"], ["copa", false, true, "ok"], ["ausente", false, 0, "desligado"], ["fora", false, 0, "desligado"]];
  for (const [p, a, f, e] of T) assert.equal(C.portatil(p, a, f), e, `${p} ${a} ${f}`);
  const lug = (o) => C.itens(estadoE(o)).find((i) => i.k === "l:architect").html, ds = (a = true) => [["architect", a, true, false, "a desenhar", 1]];
  for (const [k, g] of [["editar", "escrever"], ["terminal", "escrever"], ["ler", "ler"], ["testes", "devagar"], [undefined, "devagar"]]) {
    const h = lug({ ds: ds(), kinds: { architect: k }, bal: [["architect", "x", k]] });
    assert.match(h, new RegExp(`<g class="work">.*<g class="sv-${g}"><g class="sv-ta">(?:<path [^>]*/>)+</g><g class="sv-tb">(?:<path [^>]*/>)+</g></g></g>$`), String(k));
    assert.ok(h.includes(k ? `a desenhar (${k}) — agora: x</title>` : "a desenhar — agora: x</title>"), String(k)); // o texto do balão também no <title>
    assert.match(h, /aria-label="Planta, [^"]*: x"/);
  }
  assert.match(lug({ ds: ds(), sv: false }), /<g class=""><g class="sv-ta">/); // Replay: mãos paradas
  assert.match(lug({ ds: ds(false) }), /<g class="idle">/);
  assert.match(lug({ ds: ds(false), poses: { architect: "mao-no-ar" } }), /<g class="fig" transform="matrix\(-1 0 0 1 96 0\)">/);
  assert.doesNotMatch(lug({ ds: ds(false), poses: { architect: "ausente" } }), /class="(work|idle|fig)"/); // cadeira vazia
  for (const k of ["terminal", "editar", "ler", "testes"]) assert.ok(C.sinais(estadoE({ ds: ds(), bal: [["architect", "a ler", k]] })).includes(AR.paths(C.ICO[k], C.PAL, 56, 42)), k);
  assert.ok(C.sinais(estadoE({ ds: ds(false) })).includes(AR.paths(C.MOVEIS.z, C.PAL, 54, 40)), "zZ");
});

test("rótulos ≤ 8 caracteres para os nomes do ROLES; nome do lead a trabalhar, «preso?» por baixo, entregue a verde, fora em cinza (foraA)", () => {
  for (const r of Object.values(ROLES)) assert.ok([...CN.rotulo(r.name)].length <= 8, r.name);
  assert.equal(CN.rotulo("Zé Bastidores"), "Zé B."); assert.equal(CN.rotulo("Chico Cabos"), "C. Cabos");
  const s = C.sinais(estadoE({ ds: [["architect", false, true, false, "", 1], ["tech-lead", false, true, false, "", 1], ["product-owner", false, false, false, "", 1], ["devops-engineer", false, true, true, "", 1]],
    poses: { "tech-lead": "mao-no-ar", "product-owner": "ausente", "devops-engineer": "ausente" }, presos: ["architect"] }));
  assert.match(s, /fill="#ffb74d" d="M38 67h20.*fill="#1b1c2e"[^>]*>Planta<\/text><path fill="#ffb74d" d="M38 72h20[^"]*"\/><text[^>]*>preso\?<\/text>/);
  assert.match(s, /fill="#1b1c2e"[^>]*>Maestro</); assert.match(s, /fill="#9be7b0">Esteira</); assert.match(s, /fill="#b4bccd">D\. Ideia</);
});

test("faixas, «preso?», balões e «!» de lugares diferentes não se tocam (Dev com apoio e genérica de 20)", () => {
  const t20 = { lead: { role: "responsavel" }, working: [], agents: Array.from({ length: 19 }, (_, i) => ({ role: "ag-" + i })) };
  const g20 = PA.sala34(C.disp({ ...salaCfg("responsavel", { formato: "sessao" }) }, t20, ROLES), t20);
  assert.equal(g20.h, 602);
  for (const sala of [DEV, g20]) {
    const K = C.caixas(sala), l = [];
    for (const t of ["faixa", "preso", "balao", "excl"]) for (const [r, b] of Object.entries(K[t])) l.push([t + ":" + r, r, b]);
    for (const [a, ra, ba] of l) for (const [b, rb, bb] of l) if (ra !== rb) assert.ok(!toca(ba, bb), `${a} × ${b}`);
    for (const [a, , b] of l) assert.ok(b[0] >= 0 && b[2] <= 320 && b[1] >= 0 && b[3] <= sala.h - 6, a);
  }
});

test("Replay (sem sv): pose final, sem véu nem foco, aria já escapado como texto; texto escapado; «!» com contorno fixo", () => {
  const { el } = domFalso();
  const E = estadoE({ rp: true, sv: false, ds: [["architect", true, true, false, "x", 1], ["tech-lead", false, true, true, "", 1]] });
  E.aria = "Sala R&amp;D · sala apagada";
  C.pintar(el, E);
  const it = C.itens(E), s = C.sinais(E);
  assert.equal(el.firstChild.at["aria-label"], "Sala R&D · sala apagada");
  assert.match(it.find((i) => i.k === "l:architect").html, /tabindex="-1"[^>]*><title>Planta — Arquitecto: x<\/title>.*<g class="work">/);
  assert.doesNotMatch(it.find((i) => i.k === "l:tech-lead").html, /class="(work|idle|fig)"/);
  assert.doesNotMatch(s, /sv-veu/);
  assert.ok(!it.some((i) => i.k.startsWith("c:")), "copa vazia no Replay");
  assert.match(C.planta(DEV).ex(...DEV.seats["tech-lead"]), /^<rect [^>]*stroke="#ffb74d"[^>]*\/><g transform="scale\(2\)">(?:<path [^>]*\/>)+<\/g>$/);
  const x = C.itens(estadoE({ ds: [["architect", true, true, false, '<img src=x onerror="1">', 1]], bal: [["architect", "<b>", "<i>"]] }));
  assert.doesNotMatch(x.map((i) => i.html).join("") + C.sinais(estadoE({ bal: [["architect", "<b>", "x"]] })), /<img|<b>|<i>/);
});

test("um item novo a meio da «ordem» cria e insere só esse (sem vagas); ao sair só ele é removido", () => {
  const { el, conta } = domFalso();
  const sem = estadoE(), com = estadoE({ ds: [...sem.ds, ["ajudante", false, true, false, "", 1]] });
  C.pintar(el, sem);
  const o = el.firstChild.children[1], ks = () => o.children.map((c) => c.at["data-k"] ?? c.id), antes = ks(), n0 = { ...conta };
  C.pintar(el, com);
  const depois = ks();
  assert.deepEqual(depois.filter((k) => !/^[kl]:ajudante$/.test(k)), antes);
  assert.ok(!antes.some((k) => /^k?v:/.test(k)));
  assert.deepEqual([conta.cria - n0.cria, conta.insere - n0.insere, conta.tira - n0.tira], [2, 2, 0]);
  C.pintar(el, sem);
  assert.deepEqual(ks(), antes);
});

test("relógio = a hora dada pelo index.html (hA() no fuso), escapada; sem Date nem timers no cenário", () => {
  const rel = (h) => C.itens(estadoE({ hora: h })).find((i) => i.k === "relogio").html;
  assert.match(rel("10:09"), />10:09<\/text>$/);
  assert.equal(rel("10:09"), rel("10:09")); assert.notEqual(rel("10:10"), rel("10:09"));
  assert.match(rel("<b>"), />&lt;b&gt;<\/text>$/);
  for (const f of ["sala_cenario.js", "sala_cima.js"]) assert.doesNotMatch(ler("static/" + f), /new Date|setTimeout|setInterval|requestAnimationFrame/, f);
});

// ---- nós do <svg> (CA-21): 3/4 < frente do main (fixtures do sala_frente_test, estado da demo de referência)
const nos = (E) => { const it = C.itens(E); return 4 + it.length + [C.fundo(E.sala), ...it.map((i) => i.html ?? ""), C.sinais(E)].join("").match(/<[a-zA-Z]/g).length; };
test("CA-21: nós da 3/4 < nós da mesma sala de frente no main (Dev e genérica 3, 6, 10)", () => {
  for (const n of ["dev", "generica-3", "generica-6", "generica-10"]) {
    const fx = JSON.parse(ler(`tests/fixtures/sala_frente/${n}.json`)), t = fx.tarefa;
    const sala = PA.sala34(n === "dev" ? DEV0 : C.disp(salaCfg("responsavel", { formato: "sessao", nome: "Atendimento" }), t, ROLES), t);
    const ds = Object.keys(sala.seats).filter((r) => !sala.optional.includes(r)).map((r) => [r, t.working.includes(r), true, false, "x", 1]);
    const bal = t.agents.filter((a) => a.active).map((a) => [a.role, a.desc, a.act?.kind]);
    const k = nos(estadoE({ sala, ds, bal, t }));
    assert.ok(k < fx.nos, `${n}: ${k} ≥ ${fx.nos}`);
  }
});

test("peso e nomes: sala_cima.js ≤ 22 528 B, sala_cenario.js ≤ 11 264 B; só Dev e genérica; sem o director geral do Office", () => {
  const M = readFileSync(new URL("static/sala_cima.js", RAIZ)), N = readFileSync(new URL("static/sala_cenario.js", RAIZ));
  assert.ok(M.length <= 22528, `${M.length} B`); assert.ok(N.length <= 11264, `${N.length} B`);
  assert.equal(CN.CENA, undefined); assert.deepEqual(Object.keys(CN.REL).sort(), ["dev", "generica"]);
  for (const s of [M, N]) { assert.doesNotMatch(String(s), new RegExp("jarvi" + "s|jv-|marketing|support", "i")); }
});

// ---- CSS da 3/4 (office.css) e ritmo da espera viva
const CSS = ler("static/office.css");
test("espera viva: ritmo por lugar com respirar e pestanejar ≥ 3 s (o CSS usa var(--r)/var(--o)); parada no oculto e no Replay", () => {
  const t19 = { working: [], agents: Array.from({ length: 19 }, (_, i) => ({ role: "a-" + i })) };
  for (const s of [...Object.values(DEV.seats), ...Object.values(PA.sala34(C.disp(salaCfg("lider"), t19, ROLES), t19).seats)]) {
    const [r, , o] = AR.ritmo(...C.centro(s));
    assert.ok(r >= 3 && o >= 3, `${s}: ${r} ${o}`);
  }
  assert.match(CSS, /\nsvg \.ev-r \{ animation: ev-r var\(--r\) steps\(1\) var\(--rd\) infinite; \}/);
  assert.match(CSS, /\[data-anim="off"\] svg :is\(\.ev-r, \.ev-o\), #office\[data-oculto\] :is\(\.ev-r, \.ev-o\), main:has\(#replay\) :is\(\.ev-r, \.ev-o\) \{ animation: none; \}/);
});

test("escala: a 3/4 a 320 px de 352 a 699 px e em múltiplos de 160 px a partir de 700 px, num x inteiro; a frente não muda", () => {
  const m = [...CSS.matchAll(/@media ([^{]+) \{\n  ([^{]+) \{([^}]*)\}\n\}/g)].map((x) => [x[1].trim(), x[2], x[3]]);
  const e = m.find(([q]) => q === "(min-width: 352px) and (max-width: 699px)"), g = m.find(([q]) => q === "(min-width: 700px)");
  assert.equal(e?.[1], "#office:has(> #sala svg.v34)"); assert.equal(g?.[1], "#office:has(> #sala svg.v34)");
  assert.match(e[2], /width: 322px; margin-inline: auto; margin-inline-start: round\(down, \(100% - 322px\) \/ 2, 1px\);/);
  assert.match(g[2], /round\(down, 100% - 2px, 160px\)/);
  assert.match(CSS, /\n\.v34 \.idle \{ opacity: 1; \}/);
  assert.match(CSS, /#office:has\(svg\.v34\) #sala-vida \.sv-feixe \{ transform: translate\(197px, -170px\); animation: spin34 1\.5s steps\(8\) 2; \}/);
});

test("balão escondido enquanto o dono ainda anda («fora» no sala_vida.js); o «preso?» fica; no Replay o balão volta", () => {
  const ds = [["architect", true, true, false, "a desenhar", 1]], bal = [["architect", "a ler o PLAN", "ler"]];
  assert.match(C.sinais(estadoE({ ds, bal })), /<title>a ler o PLAN<\/title>/);
  const f = C.sinais(estadoE({ ds, bal, poses: { architect: "fora" }, presos: ["architect"] }));
  assert.doesNotMatch(f, /a ler o PLAN/); assert.match(f, />preso\?<\/text>/);
  assert.match(C.sinais(estadoE({ ds, bal, sv: false })), /<title>a ler o PLAN<\/title>/);
});
