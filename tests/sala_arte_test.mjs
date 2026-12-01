// Figuras 12×19 da sala em 3/4 (porta do Office, ADR-028): dados do static/sala_arte.js (dimensões, envelopes, cores), penteado
// por papel, poses, um <path> por cor e peso. Papéis e lugares da Dev do index.html do Lite. node --test tests/sala_arte_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const RAIZ = new URL("..", import.meta.url), ler = (f) => readFileSync(new URL(f, RAIZ), "utf8");
const AR = await import("../static/sala_arte.js");
const HTML = ler("static/index.html");
const bloco = (ini, fim) => { const i = HTML.indexOf("\n" + ini); assert.ok(i >= 0, `falta ${ini}`); return HTML.slice(i, HTML.indexOf(fim, i) + fim.length); };
// ROLES e SEATS (planta da Dev) tal como estão no index.html
const { ROLES, SEATS } = vm.runInNewContext(bloco("const ROLES = {", "\n};") + bloco("const SEATS = {", "};") + "\n({ ROLES, SEATS })");
const PENS = Object.keys(AR.PENTEADOS), FIXAS = Object.keys(AR.PALETA);
const t0 = (r) => AR.tons({ c: ROLES[r].shirt, h: ROLES[r].hair, s: "#c68642" }, AR.penteadoDe(r));
// colunas ocupadas (não «.») de uma grelha
const cols = (g) => new Set(g.flatMap((l) => [...l].map((c, i) => (c === "." ? -1 : i)).filter((i) => i >= 0)));

test("dados — 7 penteados × 3 vistas de 9×12, corpos de 12 colunas, letras permitidas, contorno escuro ≠ #000", () => {
  assert.deepEqual(PENS, ["auscultadores", "carrapito", "barba", "espetado", "afro", "bone", "longo"]);
  assert.ok(FIXAS.length <= 6 + 4 && !FIXAS.some((l) => "cChHsSk".includes(l)));
  for (const v of Object.values(AR.PALETA)) assert.match(v, /^#[0-9a-f]{6}$/);
  assert.notEqual(AR.PALETA.o, "#000000");
  const letras = new RegExp(`^[.cChHsSk${FIXAS.join("")}]{12}$`);
  for (const [p, P] of Object.entries(AR.PENTEADOS)) {
    assert.ok(P.k === null || /^#[0-9a-f]{6}$/.test(P.k), p);
    for (const v of "bcl") { assert.equal(P[v].length, 9, p + v); for (const l of P[v]) assert.match(l, letras, p + v); }
  }
  assert.deepEqual(Object.keys(AR.CORPOS), ["pe", "passo", "lado", "ladoA", "ladoB", "dobra", "sentado", "sofa", "mao", "palmasA", "palmasB"]);
  for (const [c, g] of Object.entries(AR.CORPOS)) for (const l of g) assert.match(l, letras, c);
  for (const l of AR.BRACO) assert.match(l, new RegExp(`^[.cChHsSk${FIXAS.join("")}]{4}$`));
  assert.ok(AR.MAO.length <= 2 && AR.MAO.every((l) => /^[.so]{2}$/.test(l)));
});

test("envelopes: cabeças e corpos de andar em fx 1–10, nada acima de fy 0; sofá ≤ 15 linhas; braço em fx 8–11", () => {
  const dentro = (g, a, b, k) => { for (const i of cols(g)) assert.ok(i >= a && i <= b, `${k}: coluna ${i}`); };
  for (const [p, P] of Object.entries(AR.PENTEADOS)) for (const v of "bcl") dentro(P[v], 1, 10, p + v);
  for (const c of ["pe", "passo", "lado", "ladoA", "ladoB", "dobra", "sofa"]) dentro(AR.CORPOS[c], 1, 10, c);
  for (const [q, [c, dy]] of Object.entries(AR.QUADROS)) if (q !== "cai") assert.equal(dy + 9 + AR.CORPOS[c].length, 19, q);
  for (const c of ["passo", "ladoA", "ladoB"]) assert.equal(1 + 9 + AR.CORPOS[c].length, 19, c);
  assert.equal(AR.CORPOS.lado.length, 10);
  assert.ok(9 + AR.CORPOS.sofa.length <= 15);
  assert.equal(AR.BRACO.length, 10);
  // a figura de andar (cada direcção e fotograma) cabe em 10×19
  for (const pen of PENS) for (const d of "bcde") for (const q of [0, 1, 2, 3, "pe"]) {
    const xs = [...AR.figuraSvg(t0("architect"), pen, q, d).matchAll(/M(\d+) (\d+)h(\d+)/g)].map((m) => m.slice(1).map(Number));
    assert.ok(Math.min(...xs.map((m) => m[0])) >= 3 && Math.max(...xs.map((m) => m[0] + m[2])) <= 13, `${pen} ${d} ${q}`);
    assert.ok(Math.min(...xs.map((m) => m[1])) >= 4 && Math.max(...xs.map((m) => m[1])) <= 22, `${pen} ${d} ${q}`);
  }
});

test("7 silhuetas distintas; penteadoDe determinístico, também para ids desconhecidos (agentes das squads do Lite)", () => {
  const mascara = (p) => AR.PENTEADOS[p].b.map((l) => l.replace(/[^.]/g, "#")).join("|");
  assert.equal(new Set(PENS.map(mascara)).size, 7);
  for (const id of [...Object.keys(ROLES), "Explore", "triagem", "responsavel", "constructor", "__proto__", "toString", "", "çãõ"]) {
    assert.ok(PENS.includes(AR.penteadoDe(id)), id);
    assert.equal(AR.penteadoDe(id), AR.penteadoDe(String(id)));
  }
  assert.equal(AR.penteadoDe("frontend-engineer"), "espetado");
  assert.deepEqual(["architect", "tech-lead", "sre", "vigia"].map(AR.penteadoDe), ["carrapito", "longo", "longo", "afro"]);
});

test("Dev do Lite: pares (penteado, camisola) únicos e ≥ 6 penteados; repetições só boné (camisolas ≠) e afro (cabelos ≠)", () => {
  const dev = Object.keys(SEATS), pares = dev.map((r) => AR.penteadoDe(r) + ROLES[r].shirt);
  assert.equal(new Set(pares).size, pares.length);
  assert.ok(new Set(dev.map(AR.penteadoDe)).size >= 6);
  const conta = {};
  for (const r of dev.filter((r) => !["ajudante", "general"].includes(r))) (conta[AR.penteadoDe(r)] ||= []).push(r);
  for (const [p, rs] of Object.entries(conta)) if (rs.length > 1) {
    assert.ok(["bone", "afro"].includes(p), `${p}: ${rs}`);
    assert.equal(new Set(rs.map((r) => (p === "bone" ? ROLES[r].shirt : ROLES[r].hair))).size, rs.length, p);
  }
  assert.equal(dev.length, 12);
});

const POSES = { trabalhar: ["sentado", true], parado: ["sentado"], "de-pe": ["pe"], "mao-no-ar": ["mao"], palmasA: ["palmasA"], palmasB: ["palmasB"],
  copa: ["sofa"], andar: [0, 1] };
test("cada papel do ROLES em cada pose — SVG não vazio e diferente entre poses; um <path> por cor por parte, sem <rect>", () => {
  for (const r of Object.keys(ROLES)) {
    const t = t0(r), pen = AR.penteadoDe(r), vistos = new Set();
    for (const [nome, [q, cab]] of Object.entries(POSES)) {
      let s = nome === "andar" ? AR.figuraSvg(t, pen, 0, "b", 10, 20) + AR.figuraSvg(t, pen, 1, "b", 10, 20) : AR.figuraSvg(t, pen, q, "b", 10, 20, cab);
      if (nome === "trabalhar") s += AR.maosSvg(t, 13, 28);
      assert.ok(s.length > 200 && !s.includes("<rect") && !/undefined|NaN/.test(s), `${r} ${nome}`);
      assert.ok(!vistos.has(s), `${r} ${nome} repetida`);
      vistos.add(s);
      for (const parte of nome === "andar" ? [] : AR.figuraSvg(t, pen, q, "b", 10, 20, cab).split(/<g class="[^"]*"[^>]*>|(?=<path class="ev-o")/)) {
        const fills = [...parte.matchAll(/fill="([^"]+)"/g)].map((m) => m[1]);
        assert.equal(new Set(fills).size, fills.length, `${r} ${nome}: cor repetida numa parte`);
      }
      for (const [, d] of s.replace(/<path fill="#37474f" d="M\d+ \d+h8v2h-8z"\/><path fill="#8ea0cf" d="M\d+ \d+h4v1h-4z"\/>(?=<g class="sv-ta">)/, "").matchAll(/ d="([^"]+)"/g))
        assert.match(d, /^(M-?\d+ -?\d+h(\d+)v1h-\2z)+$/);
    }
    assert.match(AR.figuraSvg(t, pen, "sentado", "b", 0, 0, true), /^(<path [^>]+\/>)+<g class="cab">(<path [^>]+\/>)+<\/g>$/);
    // teclado 8×2 escuro por baixo e mãos 2×2 de pele por cima, com as classes do typing (sv-ta/sv-tb)
    assert.equal(AR.maosSvg(t, 0, 0), `<path fill="#37474f" d="M1 9h8v2h-8z"/><path fill="#8ea0cf" d="M3 9h4v1h-4z"/>`
      + `<g class="sv-ta"><path fill="${t.s}" d="M1 8h2v1h-2zM1 9h2v1h-2z"/></g><g class="sv-tb"><path fill="${t.s}" d="M7 8h2v1h-2zM7 9h2v1h-2z"/></g>`);
  }
  const t = AR.tons({ c: "#ffa726", h: "#000000", s: "#ffcc80" }, "barba");
  assert.deepEqual([t.C, t.H, t.S, t.k], ["#bd7c1c", "#2c2c2c", "#d1a769", "#000000"]);
  assert.equal(AR.tons({ h: "#f9a825" }, "afro").k, AR.PENTEADOS.afro.k);
  assert.equal(AR.tons({ c: "#123456", h: "#f9a825" }, "bone").k, "#123456");
});

test("sala_arte.js: ES module sem DOM nem imports, igual ao do Office (só dados nossos entre // <dados> e // </dados>)", () => {
  const A = ler("static/sala_arte.js");
  assert.doesNotMatch(A, /\bimport\b|document|window|globalThis|prototipos/);
  assert.match(A, /\/\/ <dados>[\s\S]*\/\/ <\/dados>/);
});

test("sala_arte.js ≤ 14 336 B (SPEC CA-23)", () => {
  assert.ok(Buffer.byteLength(ler("static/sala_arte.js")) <= 14336, `${Buffer.byteLength(ler("static/sala_arte.js"))} B`);
});
