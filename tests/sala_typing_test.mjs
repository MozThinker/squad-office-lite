// Mãos a escrever de volta na sala (adenda ao ADR-026, excepção do dono do produto a 29/11/2026: «quem trabalha vê-se a trabalhar»).
// Porta do Office #78. desk() e person() do index.html em node:vm com o gesto do sala_vida.js; CSS do typing; separador
// escondido na camada; quem está na copa não escreve. node --test tests/sala_typing_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const HTML = readFileSync(new URL("../static/index.html", import.meta.url), "utf8");
const CSS = readFileSync(new URL("../static/office.css", import.meta.url), "utf8");
const SV = await import("../static/sala_vida.js");

const corte = (de, ate) => { const i = HTML.indexOf(de); assert.ok(i >= 0, de); return HTML.slice(i, HTML.indexOf(ate, i)); };
// SPRITE/SKIN, rc, cor/person/DESK/desk tal como estão no index.html
const SRC = corte("const SPRITE = [", "const $ = ") + corte("const rc = ", "\n") + "\n" + corte("const cor = (role)", "\nconst cut = ");

// vida = null (antes do import() do sala_vida.js) ou { pose, gesto, monitor } com o kind e a pose dados; rp = Replay
function mesa({ active = true, kind, vida = true, pose = "sentado", used = false, rp = null } = {}) {
  const ctx = vm.createContext({
    R: () => ({ seats: { "tech-lead": [100, 60] } }), rl: () => ({ name: "Ana", full: "Tech lead", short: "TL", hair: "#000", shirt: "#111" }),
    esc: String, rp, picked: null,
    vida: vida && { pose: () => pose, gesto: () => "sv-" + SV.gestoDe(kind), monitor: () => "", figura: () => "" },
  });
  vm.runInContext(SRC, ctx);
  return ctx.desk("tech-lead", active, used, false, "", true);
}

test("gesto por ferramenta: editar/terminal = escrever; ler = cabeça; testes e resto = devagar", () => {
  for (const k of ["editar", "terminal"]) assert.equal(SV.gestoDe(k), "escrever", k);
  assert.equal(SV.gestoDe("ler"), "ler");
  for (const k of ["testes", "web", "pensar", "delegar", "pr_aberto", "", undefined, null]) assert.equal(SV.gestoDe(k), "devagar", String(k));
  // Write e NotebookEdit dão «editar» no server.py (não há kind «escrever» à parte)
  assert.match(readFileSync(new URL("../server.py", import.meta.url), "utf8"), /"Write": "editar", "NotebookEdit": "editar"/);
});

test("activo + editar: mãos com a classe de typing (sv-ta/sv-tb alternadas); a cabeça só mexe a ler", () => {
  const g = mesa({ kind: "editar" });
  assert.match(g, /<g class="sv-escrever"><rect [^>]*class="sv-ta"\/><rect [^>]*class="sv-tb"\/><\/g>/);
  assert.doesNotMatch(g, /typeA|typeB/);
  assert.match(CSS, /\nsvg \.work:has\(~ \.sv-ler\) \.cab \{ animation: sv-cab /);
  assert.doesNotMatch(CSS, /\nsvg \.work \.cab \{|\.typeA|\.typeB/);
  assert.match(mesa({ kind: "terminal" }), /<g class="sv-escrever">/);
  assert.match(mesa({ kind: "testes" }), /<g class="sv-devagar">/);
  // antes do import() do sala_vida.js e no Replay: mãos paradas na pose de escrever
  assert.match(mesa({ vida: false }), /<g class=""><rect [^>]*class="sv-ta"/);
  assert.match(mesa({ rp: {} }), /<g class=""><rect [^>]*class="sv-ta"/);
});

test("activo + ler: cabeça (sv-cab) e mãos paradas", () => {
  const g = mesa({ kind: "ler" });
  assert.match(g, /<g class="work"><g class="cab">.*<g class="sv-ler"><rect /);
  assert.doesNotMatch(g, /sv-escrever|sv-devagar/);
  assert.doesNotMatch(CSS, /\.sv-ler \.sv-t/);
});

test("inactivo ou na copa (#46): sem mãos a escrever nem cabeça a mexer", () => {
  for (const used of [false, true]) {
    const g = mesa({ active: false, kind: "editar", used });
    assert.doesNotMatch(g, /sv-ta|sv-tb|sv-escrever|sv-devagar|sv-ler|class="cab"/);
    assert.match(g, /<g class="idle">/);
  }
  // na copa a secretária fica vazia (pose "copa"), mesmo que o papel ainda conte como activo; o boneco do sofá é estático
  for (const active of [false, true]) assert.doesNotMatch(mesa({ pose: "copa", kind: "editar", active }), /sv-t[ab]|sv-escrever|sv-devagar|class="cab"|class="work"/);
  assert.doesNotMatch(SV.copaSvg(["tech-lead", null, null, null], () => ({ h: "#000", s: "#fc8", e: "#212121", c: "#111" })), /class=/);
});

const regras = () => [...CSS.replace(/\/\*[^]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, s, d]) => [s.trim(), d]);
const DUR_LONGA = Number(readFileSync(new URL("../static/estado.css", import.meta.url), "utf8").match(/--dur-longa: (\d+)ms/)[1]);

test("CSS: só as mãos de quem escreve têm ciclo infinito < 1 s, com transform + steps(1), nunca > 4 trocas/s", () => {
  const anim = regras().filter(([s, d]) => /\.sv-t[ab]/.test(s) && /animation:\s*sv-/.test(d));
  assert.deepEqual(anim.map(([s]) => s), ["svg .sv-escrever .sv-ta", "svg .sv-escrever .sv-tb", "svg .sv-devagar .sv-ta", "svg .sv-devagar .sv-tb"]);
  const ms = { "var(--dur-longa)": DUR_LONGA, "calc(var(--dur-longa) * 2)": DUR_LONGA * 2 };
  for (const [s, d] of anim) {
    const [, nome, t] = d.match(/animation: (sv-t[ab]) (var\(--dur-longa\)|calc\(var\(--dur-longa\) \* 2\)) steps\(1\) infinite;/) || assert.fail(s);
    const kf = CSS.match(new RegExp(`@keyframes ${nome} \\{((?:[^{}]*\\{[^{}]*\\})*)[^{}]*\\}`))[1];
    assert.deepEqual([...new Set([...kf.matchAll(/([\w-]+)\s*:/g)].map((m) => m[1]))], ["transform"], s);
    assert.match(kf, /translateY\(-1px\)/);
    // 2 trocas por ciclo (steps(1) em 2 segmentos): ≤ 4/s ⇔ ciclo ≥ 500 ms
    assert.ok(2 / (ms[t] / 1000) <= 4, `${s}: ${ms[t]} ms`);
  }
  assert.ok(ms["calc(var(--dur-longa) * 2)"] > ms["var(--dur-longa)"], "testes e resto mais lentos");
  // o resto dos ciclos infinitos da sala continua ≥ 1 s (3/4: espera viva e ambiente por variável, ≥ 3 s e ≥ 2 s nos sala_cima/cenario_test)
  for (const [s, d] of regras()) if (/svg|#office|#sala-vida/.test(s) && /infinite/.test(d) && !/\.sv-t[ab]/.test(s) && !/^(svg \.ev-[ro]|\.v34 \.am)$/.test(s)) assert.match(d, /\b(\d*\.?\d+)s\b/, s);
});

test("CSS: reduzir movimento, data-anim=off e separador escondido = mãos paradas na pose de escrever", () => {
  // reduzir movimento: o office.css anula tudo no svg; o estado.css anula tudo com reduzir e com data-anim=off
  assert.match(CSS, /@media \(prefers-reduced-motion: reduce\) \{ svg \*, \.dot\.run \{ animation: none !important; \} \}/);
  const E = readFileSync(new URL("../static/estado.css", import.meta.url), "utf8");
  assert.match(E, /\[data-anim="off"\] \*, [^{]*\{ animation: none !important;/);
  const off = regras().find(([s]) => s.startsWith('[data-anim="off"] svg .sv-ta'));
  assert.ok(off && /animation: none/.test(off[1]));
  for (const x of ['[data-anim="off"] svg .sv-tb', "#office[data-oculto] .sv-ta", "#office[data-oculto] .sv-tb", "#office[data-oculto] .cab"]) assert.ok(off[0].includes(x), x);
  // parado: as mãos ficam no sítio (y + 8), que é a pose de escrever, sem opacidade a mudar
  assert.doesNotMatch(CSS, /\.sv-t[ab][^{]*\{[^}]*opacity/);
  assert.match(HTML, /rc\(x \+ 1, y \+ 8, 2, 1, SKIN\[0\], "sv-ta"\) \+ rc\(x \+ 7, y \+ 8, 2, 1, SKIN\[0\], "sv-tb"\)/);
});

test("camada: separador escondido põe data-oculto no #office; ao voltar tira", async () => {
  const M = await import(`../static/sala_vida.js?oculto=${Math.random()}`);
  const ouvintes = {}, el = () => ({ dataset: {}, style: {}, children: [], hidden: false, setAttribute() {}, append(...c) { this.children.push(...c); } });
  const antes = globalThis.document;
  globalThis.document = { hidden: true, documentElement: { dataset: {} }, addEventListener: (n, f) => (ouvintes[n] = f),
    createElement: () => { const d = el(); Object.defineProperty(d, "innerHTML", { set() { d.children = [el(), el()]; } }); return d; } };
  try {
    const raiz = el();
    M.iniciar({ raiz, cor: () => ({}), salas: () => [], repintar() {}, abrir() {} });
    assert.equal(raiz.dataset.oculto, "");
    document.hidden = false;
    ouvintes.visibilitychange();
    assert.ok(!("oculto" in raiz.dataset));
    document.hidden = true;
    ouvintes.visibilitychange();
    assert.equal(raiz.dataset.oculto, "");
  } finally { globalThis.document = antes; }
});
