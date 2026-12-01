// Cenário da 3/4 (porta do Office ADR-035/036, Lite ADR-028): static/sala_cenario.js com as peças da planta A+ (sala.C) da Dev e da
// genérica. Contrato das peças e do ambiente .am, peças por sala, placa da genérica, sem vagas, cenário que não depende do estado.
// node --test tests/sala_cenario_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const RAIZ = new URL("..", import.meta.url), ler = (f) => readFileSync(new URL(f, RAIZ), "utf8");
const HTML = ler("static/index.html");
const bloco = (ini, fim) => { const i = HTML.indexOf("\n" + ini); assert.ok(i >= 0, `falta ${ini}`); return HTML.slice(i, HTML.indexOf(fim, i) + fim.length); };
const IX = vm.runInNewContext(bloco("const ROLES = {", "\n};") + bloco("const SEATS = {", "};") + bloco("function salasDe(c) {", "\n}\n") + "\n({ ROLES, salasDe })");
const ROLES = JSON.parse(JSON.stringify(IX.ROLES));
const salaCfg = (lead, nome = "Obras") => JSON.parse(JSON.stringify(IX.salasDe({ squads: [{ id: "s", nome, lead, formato: "sessao" }] }).s));

const el0 = () => ({ dataset: {}, style: {}, children: [], classList: { add() {}, remove() {} }, setAttribute() {}, append() {}, remove() {}, lastChild: null, innerHTML: "" });
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.document ??= { hidden: false, documentElement: { dataset: {} }, addEventListener() {}, createElementNS: el0, createElement: el0 };
const C = await import("../static/sala_cima.js");
const tarefa = (n) => ({ lead: { role: "lider" }, working: [], agents: Array.from({ length: n }, (_, i) => ({ role: "ag-" + String(i).padStart(2, "0") })) });
// salas como o pintar() as vê: a planta A+ (sala_planta.js) sobre o disp(); genérica com o lead e n agentes (1 banda até 12, 2 depois)
const DEV0 = C.disp(salaCfg("tech-lead", "Dev"), null, ROLES);
await new Promise((ok) => C.pronto(DEV0, ok) && ok());
const CN = await import("../static/sala_cenario.js"), PA = await import("../static/sala_planta.js");
const generica = (n, nome) => PA.sala34(C.disp(salaCfg("lider", nome), tarefa(n), ROLES), tarefa(n));
const SALAS = { dev: PA.sala34(DEV0), "dev-apoio": PA.sala34(DEV0, { agents: [{ role: "ajudante" }, { role: "general" }] }), "generica-2": generica(2),
  "generica-3": generica(11), "generica-4": generica(19) };
const RL = (r) => ROLES[r] || ROLES.general, cor = (r) => ({ h: RL(r).hair, s: "#d7a27a", e: "#212121", c: RL(r).shirt });
function estadoE(sala, { ds, t = null, sv = true } = {}) {
  return { rp: false, sala, t, id: sala.desenho + sala.h, roleOf: (r) => r, picked: null, RL, cor, aria: "Sala", st: null, hora: "10:09",
    fases: ["done", "done", "now", "", ""].map((state, i) => ({ name: "SPEC PLAN CODE QA PR".split(" ")[i], state })),
    sv: sv && { pose: () => "sentado", gesto: () => "sv-escrever" }, ds: ds ?? Object.keys(sala.seats).filter((r) => !sala.optional.includes(r)).map((r) => [r, true, true, false, "a fazer", 1]),
    bal: [], presos: new Set() };
}

const RESERVADAS = ["#ffb74d", "#d2473f", "#ef5350"], N = ["sobe", "cai", "luz", "abana", "barra"];
test("contrato: peças com grelha, pés e .am válidos — t ≥ 2 s, atraso negativo, pares (t, d) únicos, sem cores dos sinais, ≤ 12 px² e ≤ 12 mudanças/s", () => {
  assert.equal(CN.CENA, undefined, "as peças vêm da planta A+ (sala.C)");
  const usadas = new Set(["sofa", "sofaB", "relogio"]);
  for (const [d, { C: c }] of [...Object.entries(SALAS), ...Array.from({ length: 21 }, (_, n) => ["g" + n, generica(n)])]) {
    const td = new Map();
    let mud = 0;
    for (const [k, x, y, pe, ...am] of c.p) {
      usadas.add(k);
      assert.ok(Object.hasOwn(CN.GR, k), `${d}: ${k}`);
      assert.ok([x, y, pe].every(Number.isFinite) && pe >= 0, `${d}: ${k}`);
      for (const l of CN.GR[k]) for (const ch of l) assert.ok(ch === "." || Object.hasOwn(CN.PC, ch), `${d} ${k}: «${ch}»`);
      for (const [g, , , n, t, dl, s, q] of am) {
        usadas.add(g);
        assert.ok(Object.hasOwn(CN.GR, g) && N.includes(n) && t >= 2 && dl > 0 && s >= 1 && [undefined, "p", "j"].includes(q), `${d} ${k}: ${[g, n, t, dl, s, q]}`);
        // a mesma peça pode repetir o ritmo da sua grelha se não for vizinha (≥ 40 px: vasos de cantos opostos), nunca outra
        const o = td.get(t + "|" + dl);
        assert.ok(!o || (o.k === k && Math.hypot(x - o.x, y - o.y) >= 40), `${d}: (${t}, ${dl}) repetido`); o || td.set(t + "|" + dl, { k, x, y });
        const px = CN.GR[g].join("").replace(/\./g, "");
        assert.ok(px.length <= 12, `${d} ${g}: ${px.length} px²`);
        assert.ok(![...px].some((ch) => RESERVADAS.includes(CN.PC[ch].toLowerCase())), `${d} ${g}: cor dos sinais`);
        mud += s / t;
      }
    }
    assert.ok(mud <= 12, `${d}: ${mud} mudanças/s`);
    for (const q of c.p.filter((q) => q[0] === "planta")) assert.deepEqual([q[4][0], q[4][3], q[4][7]], ["folhas", "abana", "p"]);
  }
  // só grelhas usadas pela Dev, pela genérica (0–20) e pelo relógio (sem as das vagas nem as das salas do Office)
  assert.deepEqual(Object.keys(CN.GR).filter((k) => !usadas.has(k)), []);
});

const AM = { dev: 11, "generica-2": 6 }; // .am no html (com a luz da janela): Dev = máquina, bebedouro, vaso, 3 LED do bastidor, 2 × 2 vapores
test("por sala: peças da planta A+, sofá encostado à meia-parede, máquina no nicho da copa, vapor, sombras e .am no html", () => {
  for (const [d, nam] of Object.entries(AM)) {
    const sala = SALAS[d], c = sala.C, G = C.planta(sala), sy = G.s[1] / 2, [, my] = c.meia;
    assert.ok(sy - 2 === my + 6, `${d}: sofá encostado (encosto y ${sy - 2})`);
    const mq = c.p.find((q) => q[0] === "maquina"), f = c.p.find((q) => q[0] === "frig");
    assert.ok(mq[1] >= f[1] && mq[2] < f[2] && mq[3] > 0 && mq[3] < f[3], `${d}: máquina no nicho, por trás do frigorífico`);
    assert.ok(c.p.some((q) => q.slice(4).some((a) => a[0] === "vap" && a[3] === "sobe")), `${d}: vapor`);
    assert.ok(c.som.length >= 3, `${d}: sombras`);
    const h = C.fundo(sala) + C.itens(estadoE(sala)).map((i) => i.html ?? "").join("");
    assert.equal((h.match(/class="am[ "]/g) || []).length, nam, `${d}: .am`);
  }
});

test("placa da genérica com o nome da sala escapado (> 8 letras comprimido, > 16 cortado); a Dev não tem placa", () => {
  const g = SALAS["generica-2"], placa = (name) => C.fundo({ ...g, name }).match(/<text x="75\.5"[^>]*>[^<]*<\/text>/)?.[0];
  assert.match(placa("Obras"), />Obras<\/text>$/); assert.doesNotMatch(placa("Obras"), /textLength/);
  assert.match(placa("Atendimento"), /textLength="21"[^>]*>Atendimento</);
  assert.match(placa("Um nome muito comprido demais"), />Um nome muito c…</);
  assert.match(placa('<b>"&'), />&lt;b&gt;&quot;&amp;</);
  assert.equal(C.fundo(SALAS.dev).match(/<text x="75\.5"/), null);
});

test("sem vagas (D-17): nenhum item kv:/v: na Dev nem na genérica, com quem quer que esteja", () => {
  for (const [id, sala] of Object.entries(SALAS)) for (const ds of [undefined, []]) assert.ok(!C.itens(estadoE(sala, { ds })).some((i) => /^k?v:/.test(i.k)), id);
  assert.doesNotMatch(ler("static/sala_cenario.js"), /VAGA|caneca|casaco/);
});

test("o html do cenário (#fundo e peças) não depende do estado, salvo o relógio", () => {
  for (const [id, s] of Object.entries(SALAS)) {
    const pecas = (E) => C.itens(E).filter((i) => /^(n\d|sofa)/.test(i.k)).map((i) => i.k + i.html).join("");
    const a = estadoE(s), b = estadoE(s, { ds: [], sv: false, t: { gh: { ci: "vermelho" } } });
    assert.equal(pecas(a), pecas(b), id);
    assert.ok(pecas(a).length > 100, id);
  }
});

const CSS = ler("static/office.css");
test(".am só por CSS (transform/opacity, ≤ 1 px; sobe ≤ 4 px), parada nas 4 pausas; apagada só plantas e luz; luz da janela só de dia", () => {
  assert.match(CSS, /\n\.v34 \.am \{ animation: var\(--n\) var\(--t\) steps\(var\(--s\)\) var\(--d\) infinite; transform-box: fill-box; \}/);
  const kf = Object.fromEntries([...CSS.matchAll(/@keyframes (am-[\w-]+) \{(.*)\}\n/g)].map((m) => [m[1], m[2]]));
  const usadas = new Set(Object.values(SALAS).flatMap((s) => s.C.p.flatMap((q) => q.slice(4).map((a) => "am-" + a[3]))));
  assert.deepEqual(Object.keys(kf).sort(), [...usadas, "am-luz"].filter((v, i, a) => a.indexOf(v) === i).sort());
  for (const [k, v] of Object.entries(kf)) {
    for (const [, p] of v.matchAll(/([\w-]+):/g)) assert.ok(["transform", "opacity"].includes(p), `${k}: ${p}`);
    for (const [, n] of v.matchAll(/translate[XY]?\((-?[\d.]+)px\)/g)) assert.ok(Math.abs(n) <= (/sobe/.test(k) ? 4 : 1), `${k}: ${n}px`);
  }
  assert.match(CSS, /@media \(prefers-reduced-motion: reduce\) \{ \.v34 \.am \{ animation: none; \} \}/);
  const pausa = CSS.match(/\n([^\n{]*\.v34 \.am[^\n{]*) \{ animation: none; \}/g).join("");
  for (const s of ['[data-anim="off"] .v34 .am', "#office[data-oculto] .v34 .am", "main:has(#replay) .v34 .am", '#office[data-luz="apagada"] .v34 .am:not(.am-p, .am-j)']) assert.ok(pausa.includes(s), s);
  assert.match(CSS, /\n\.v34 \.am-j \{ display: none; \}\n#office\[data-fase="dia"\] \.v34 \.am-j \{ display: inline; \}/);
  for (const c of RESERVADAS) assert.doesNotMatch(CSS.match(/\.v34 \.am[^}]*\}/g).join(""), new RegExp(c, "i"));
});
