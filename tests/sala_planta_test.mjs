// Planta A+ da 3/4 no Lite (porta do sala_planta_test do Office, ADR-028; SPEC/PLAN fase 7 A+ §5.1): Dev de 10 lugares com o lead
// no topo do eixo (D-15), genérica com o lead + N (D-2′), alturas, cenário pelo nº de lugares, > 20 partilham, pose de costas.
// Passo 4: sem vagas, andar ≤ 15 s, caixas de costas, módulo (Promise.all e tectos), paleta 32.
// D-1/D-3/D-4 (planta por squad, quem ganha lugar, Avulso): as funções puras do sala_cima.js com o ROLES, o SEATS e o salasDe()
// do index.html e os leads dos modelos de squad. node --test tests/sala_planta_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
import { createHash } from "node:crypto";
import * as MD from "./medir.mjs";

const RAIZ = new URL("..", import.meta.url), ler = (f) => readFileSync(new URL(f, RAIZ), "utf8");
const el0 = () => ({ dataset: {}, style: {}, children: [], classList: { add() {}, remove() {} }, setAttribute() {}, append() {}, remove() {}, lastChild: null, innerHTML: "" });
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.document ??= { hidden: false, documentElement: { dataset: {} }, addEventListener() {}, createElementNS: el0, createElement: el0 };
const C = await import("../static/sala_cima.js"), AR = await import("../static/sala_arte.js"), PA = await import("../static/sala_planta.js");
await new Promise((ok) => C.pronto({ desenho: "dev" }, ok) && ok()); // o cenário (itens) chega com a planta
const J = (x) => JSON.stringify(x);

// os 10 lugares fixos da Dev e as salas como o disp() as entrega (os valores dos seats são indiferentes: o sala34 recalcula-os)
const DEV10 = ["product-owner", "architect", "tech-lead", "devops-engineer", "infra-engineer", "backend-engineer", "frontend-engineer",
  "test-engineer", "code-reviewer", "security-reviewer"];
const dev = (lead = "tech-lead") => ({ desenho: "dev", lead, optional: ["ajudante", "general"], seats: Object.fromEntries([...DEV10, "ajudante", "general"].map((r) => [r, [0, 0]])) });
const GEN = (n, lead = "chefe") => ({ desenho: "generica", lead, optional: [], seats: Object.fromEntries([lead, ...Array.from({ length: n }, (_, i) => "p" + i)].map((r) => [r, [0, 0]])) });
const OPC = { agents: [{ role: "ajudante" }, { role: "general" }] };
const ILHAS = [16, 48, 112, 144].flatMap((x) => [63, 84].map((y) => x + "," + y));
const pos = (s) => s.P.mesas.map((m) => m.x + "," + m.y);
// Dev sem e com apoio e genérica com 1, 3, 6, 10, 12, 13, 20 lugares (o lead + N − 1)
const CASOS = [["dev", PA.sala34(dev())], ["dev-apoio", PA.sala34(dev(), OPC)], ...[1, 3, 6, 10, 12, 13, 20].map((n) => ["g" + n, PA.sala34(GEN(n - 1))])];

test("CA-3 genérica (D-2′): lead + N para N = 0…20 — lugares N + 1, alturas 350/414/538/602, reunião ≤ 4, canto ≤ 6, arquivo ≤ 8, 2 bandas ≥ 13", () => {
  const H = (n) => (n <= 10 ? 350 : n <= 12 ? 414 : n <= 18 ? 538 : 602);
  for (let n = 0; n <= 20; n++) {
    const s = PA.sala34(GEN(n)), ks = s.P.pecas.map((p) => p[0] + p[1] + "," + p[2]);
    assert.equal(s.h, H(n), "g" + n);
    assert.equal(s.P.mesas.length, n + 1, "g" + n);
    assert.ok(s.P.mesas.every((m) => m.papel), `g${n}: secretária sem dono`);
    assert.equal(new Set(pos(s)).size, n + 1, `g${n}: lugar repetido`);
    assert.deepEqual(C.centro(s.seats.chefe), [80, n > 12 ? 251 : 157], `g${n}: o lead no topo do eixo`);
    assert.equal(ks.includes("mesaR13,62"), n <= 4, `g${n}: reunião`);
    assert.equal(ks.includes("mesa120,148"), n <= 6, `g${n}: canto pequeno`);
    assert.equal(ks.includes("armario147,132"), n <= 8, `g${n}: arquivo`);
    assert.equal(ks.includes("tapete69,134"), n >= 13, `g${n}: 2 bandas`);
  }
  // ilha da porta primeiro, de frente primeiro; depois a outra ilha, a bancada e os 2 de apoio
  const s = PA.sala34(GEN(12)), at = (r) => { const m = s.P.mesas.find((q) => q.papel === r); return [m.x, m.y, m.dir, !!m.apoio]; };
  assert.deepEqual(["p0", "p1", "p2", "p4", "p8", "p9", "p10", "p11"].map(at), [[112, 63, "b", false], [144, 63, "b", false], [112, 84, "c", false],
    [48, 63, "b", false], [112, 157, "b", false], [144, 157, "b", false], [80, 178, "c", true], [35, 178, "c", true]]);
  for (const [n, k] of [[0, 1], [2, 3], [5, 6], [9, 10]]) assert.equal(Object.keys(PA.sala34(GEN(n)).seats).length, k, "g" + n);
});

test("CA-4 Dev (D-15): para cada um dos 10 leads, 10 lugares, ilhas 2 × 2 cheias, lead em [80, 157], 350 u; ajudante/general de costas por baixo da bancada, 414 u", () => {
  const OFFICE = new Set([...ILHAS, "80,157", "112,157"]); // as posições do Office menos [144, 157] (e sem os de apoio)
  for (const lead of DEV10) {
    const s = PA.sala34(dev(lead)), p = pos(s);
    assert.equal(s.P.mesas.length, 10, lead); assert.equal(s.h, 350, lead);
    assert.deepEqual(ILHAS.filter((q) => !p.includes(q)), [], `${lead}: ilha com buraco`);
    assert.deepEqual(C.centro(s.seats[lead]), [80, 157], lead);
    assert.deepEqual(new Set(p), OFFICE, lead);
    assert.deepEqual(Object.keys(s.seats).sort(), [...DEV10].sort(), lead);
    const o = PA.sala34(dev(lead), OPC), m = (r) => o.P.mesas.find((q) => q.papel === r);
    assert.equal(o.h, 414, lead);
    for (const r of ["ajudante", "general"]) assert.deepEqual([m(r).y, m(r).dir, m(r).apoio], [178, "c", 1], `${lead} ${r}`);
  }
  // tech-lead: o code-reviewer fica no lugar dele na ilha; o security-reviewer na bancada ao lado do lead
  const t = PA.sala34(dev()), c = (r) => C.centro(t.seats[r]);
  assert.deepEqual([c("tech-lead"), c("code-reviewer"), c("security-reviewer")], [[80, 157], [112, 63], [112, 157]]);
  for (const [lead, r] of [["code-reviewer", "security-reviewer"], ["security-reviewer", "code-reviewer"]]) assert.deepEqual(C.centro(PA.sala34(dev(lead)).seats[r]), [112, 157], lead);
  assert.equal(PA.sala34(dev(), { agents: [{ role: "general" }] }).h, 414, "um só chamado também abre a faixa de apoio");
  assert.equal(t.X.c.size, 4, "4 de costas nas ilhas");
});

test("CA-2 d): 22 papéis — os que passam de 20 partilham o 20.º lugar (ou o do Biscate); nenhum lugar indefinido", () => {
  const s = PA.sala34(GEN(22));
  for (let i = 0; i < 22; i++) assert.ok(Array.isArray(s.seats["p" + i]), "p" + i);
  assert.equal(J(s.seats.p21), J(s.seats.p19)); assert.equal(s.P.mesas.length, 21);
  const b = PA.sala34({ ...GEN(22), seats: { ...GEN(22).seats, general: [0, 0] } });
  assert.equal(b.seats.p21 + "", b.seats.general + "");
});

test("palmas de costas: dois tempos .sv-a/.sv-b como de frente; sentado parado não tem", () => {
  const s = PA.sala34(dev()), [cx, cy] = C.centro(s.seats["backend-engineer"]), k = s.X.k, t = AR.tons({ h: "#333", s: "#c90", c: "#36c" });
  assert.ok(s.X.c.has("backend-engineer"));
  const h = k({}, "backend-engineer", false, "palmas", 0, t, AR.penteadoDe("backend-engineer"), cx, cy);
  assert.match(h, /class="sv-a"/); assert.match(h, /class="sv-b"/);
  assert.doesNotMatch(k({}, "backend-engineer", false, "sentado", 0, t, AR.penteadoDe("backend-engineer"), cx, cy), /sv-a/);
});

const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const contraste = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
test("CA-13 realce do cabelo de costas: arco de 1 px em l nas 2 linhas de cima da cabeça (espetado: só a 1.ª; boné: em C); ≥ 1,5:1 contra o pé do monitor; nenhum pixel fora da cabeça", () => {
  const s = PA.sala34(dev()), [cx, cy] = C.centro(s.seats["backend-engineer"]), P = C.PAL, v = P.v;
  assert.ok(contraste(P.l, v) >= 1.5, `l/v ${contraste(P.l, v)}`); assert.notEqual(P.l, P.o); assert.notEqual(P.l, v);
  const px = (h) => { const m = new Map(); // SVG → pixel → cor (o último <path> fica por cima)
    for (const [, f, d] of h.matchAll(/<path fill="([^"]+)" d="([^"]+)"/g)) for (const [, x, y, w] of d.matchAll(/M(-?\d+) (-?\d+)h(\d+)v1/g)) for (let i = 0; i < +w; i++) m.set(`${+x + i},${+y}`, f);
    return m; };
  for (const pen of Object.keys(AR.PENTEADOS)) for (const a of [true, false]) {
    const t = { ...AR.tons({ h: "#000000", s: "#8d5524", c: "#8d6e63" }, pen), ...P }, n = pen === "espetado" ? 1 : 2, hl = pen === "bone" ? t.C : P.l, m = px(s.X.k({}, "backend-engineer", a, "sentado", 0, t, pen, cx, cy)), G = AR.PENTEADOS[pen].c;
    const cel = (i, j) => G[j]?.[i] ?? ".", cor = (i, j) => m.get(`${cx - 6 + i},${cy - 3 + j}`), pe = (i) => i >= 1 && i <= 10 && cel(i, 0) === ".";
    for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) {
      const c = cel(i, j);
      if (c === "o") assert.equal(cor(i, j), j < n ? hl : P.o, `${pen} contorno ${i},${j}`);
      else if (c !== ".") assert.equal(cor(i, j), t[c], `${pen} ${c} ${i},${j}`);
      const toca = j === 0 ? pe(i - 1) || pe(i + 1) : j === 1 && pe(i);
      if (c === "." || !toca) continue;
      if (pen !== "bone" && j < n) assert.ok(contraste(cor(i, j), v) >= 1.5, `${pen} ${i},${j}: ${cor(i, j)} contra o pé ${contraste(cor(i, j), v).toFixed(2)}`);
    }
    for (let i = 1; i <= 10; i++) assert.equal(m.get(`${cx - 6 + i},${cy - 3}`), cel(i, 0) === "." ? v : cel(i, 0) === "o" ? hl : t[cel(i, 0)], `${pen}: linha do pé ${i}`);
  }
});

test("módulo: sem salas desenhadas nem o director do Office; animação só por CSS; tecto 13 824 B", () => {
  const M = ler("static/sala_planta.js");
  assert.ok(Buffer.byteLength(M) <= 13824, `sala_planta.js ${Buffer.byteLength(M)} B`);
  assert.doesNotMatch(M, new RegExp("jarvi" + "s|SALAS|sala_cima_salas|ecras|ilhaOp|tapR|topo \\?", "i"));
  assert.doesNotMatch(M, /setTimeout|setInterval|requestAnimationFrame|\.animate\(|Math\.random|Date/);
  assert.match(M, /sv-t\$\{"ab"\[i\]\}/);
});

test("CA-5 sem vagas (D-17): itens() da Dev e da genérica sem kv:/v:; a cadeira vazia de quem está na copa (de costas) continua", () => {
  const RL = (r) => ({ name: r, full: r }), cor = () => ({ h: "#111111", s: "#d7a27a", c: "#333333" });
  for (const [id, s] of CASOS) {
    const vaz = [...s.X.c].slice(0, 1);
    const E = { rp: false, sala: s, t: null, id, roleOf: (r) => r, picked: null, RL, cor, fases: [], hora: "10:09",
      sv: { pose: (r) => (vaz.includes(r) ? "copa" : "sentado"), gesto: () => "" }, ds: Object.keys(s.seats).map((r) => [r, false, true, 1, "", 1]), bal: [], presos: new Set() };
    const it = C.itens(E);
    assert.ok(!it.some((i) => /^k?v:/.test(i.k)), id);
    assert.equal(it.filter((i) => i.k.startsWith("l:")).length, Object.keys(s.seats).length, `${id}: uma secretária por quem lá está`);
    for (const r of vaz) { const h = it.find((i) => i.k === "l:" + r).html;
      assert.ok(h.includes(C.pinta(PA.COSTAS.cad, ...C.centro(s.seats[r]).map((v, j) => v + [-6, 8][j]))) && !/class="(work|idle)"/.test(h), `${id} ${r}: cadeira vazia`); }
  }
});

test("CA-7 andar: todos os percursos (entrar, sair, copa ida/volta, sair da copa) ≤ 15 s, ≤ 8 u por fotograma, da porta ao lugar; de costas senta-se com «c»", () => {
  let max = 0;
  for (const [id, s] of CASOS) {
    const G = s.G;
    for (const [r, q] of Object.entries(s.seats)) {
      const D = G.pe(q), ce = G.ce(q), L = [[[...ce, D], { sentar: true, corte: "inicio" }], [[D, ...[...ce].reverse()], { de: "sentado", corte: "fim" }]];
      if (r !== s.lead) for (let i = 0; i < G.n; i++) { const cc = G.cc(q, i); L.push([[D, ...cc], { de: "sentado", sentar: "sofa", corte: "inicio" }], [[...cc].reverse().concat([D]), { de: "sentado", sentar: true, corte: "fim" }]); }
      for (let i = 0; i < G.n; i++) L.push([G.sc(i).reverse(), { de: "sentado", corte: "fim" }]);
      for (const [pts, o] of L) {
        const f = AR.linhaAndar(pts, o), ms = AR.fimAndar(f), passos = pts.slice(1).reduce((n, p, i) => n + Math.ceil((Math.abs(p[0] - pts[i][0]) + Math.abs(p[1] - pts[i][1])) / 8), 0);
        max = Math.max(max, ms);
        assert.ok(ms <= 15e3, `${id} ${r}: ${ms} ms`);
        assert.equal(f.filter((x) => typeof x.quadro === "number").length, passos, `${id} ${r}: fotograma cortado`);
        assert.deepEqual([f.at(-1).x, f.at(-1).y], pts.at(-1).slice(0, 2), `${id} ${r}: acaba fora do sítio`);
        f.forEach((x, i) => i && assert.ok(Math.abs(x.x - f[i - 1].x) + Math.abs(x.y - f[i - 1].y) <= 8, `${id} ${r}: salto`));
      }
      assert.deepEqual([ce[0], ce.at(-1)], [[192, 46], D.slice(0, 2)], `${id} ${r}: da porta ao lugar`);
      assert.equal(D[2], s.X.c.has(r) ? "c" : undefined);
    }
  }
  assert.ok(max > 5000, "o tecto antigo (5 s) cortava estes percursos");
});

test("caixas de costas e sinais por cima de quem anda: faixa/«preso?» por baixo do lugar, de costas a 21 px da frente; #andam no fim da #ordem", () => {
  const Cc = (m) => m.dir === "c", nomeBx = (m) => [m.x - 11, m.y + (Cc(m) ? 15 : 4), m.x + 11, m.y + (Cc(m) ? 20 : 9)], presoBx = (m) => [m.x - 11, m.y + (Cc(m) ? 20 : 9), m.x + 11, m.y + (Cc(m) ? 25 : 14)];
  for (const [id, s] of CASOS) {
    const K = C.caixas(s);
    for (const m of s.P.mesas) {
      assert.deepEqual(K.faixa[m.papel], nomeBx(m).map((v) => 2 * v), `${id} ${m.papel}`); assert.deepEqual(K.preso[m.papel], presoBx(m).map((v) => 2 * v), `${id} ${m.papel}`);
      if (Cc(m) && !m.apoio) assert.ok(s.P.mesas.some((q) => q.x === m.x && m.y - q.y === 21 && !Cc(q)), `${id} ${m.papel}: frente a 21 px`);
    }
    assert.equal(s.X.Y, 999);
  }
  const M = ler("static/sala_cima.js");
  assert.match(M, /\{ k: "andam", y: X\.Y \}/);
  assert.doesNotMatch(M, /const B =|\|\| B\b|X\.Y \|\||Q\.v \?|\?\? "fora"|fora: \["",|62\.4, html|andam2|parte\(/);
});

test("módulo (CA-24/CA-25): sala_planta.js no mesmo import() do cenário (Promise.all), só no sala_cima.js; os 7 tectos", () => {
  const cima = ler("static/sala_cima.js");
  assert.match(cima, /Promise\.all\(\[import\("\.\/sala_cenario\.js"\), import\("\.\/sala_planta\.js"\)\]\)/);
  for (const f of ["static/index.html", "static/sw.js", "static/sala_vida.js", "static/sala_cenario.js", "static/demo.js"]) assert.doesNotMatch(ler(f), /["'(]\.\/sala_planta\.js/, f);
  assert.doesNotMatch(ler("static/index.html"), /sala_planta|sala_cenario/);
  const B = (f) => Buffer.byteLength(ler("static/" + f));
  for (const [f, t] of [["sala_planta.js", 13824], ["sala_cima.js", 22528], ["sala_cenario.js", 11264], ["sala_arte.js", 14336], ["sala_vida.js", 25246],
    ["index.html", 80869], ["office.css", 32072]]) assert.ok(B(f) <= t, `${f}: ${B(f)} B > ${t}`);
});

test("CA-12 paleta 37 → 32: fusões 1–5 por valor, a Dev conta 32 cores; L, sinais (y A 1 i) iguais; nenhum dos 5 valores antigos em static/sala_*.js", () => {
  const P = C.PAL, T = PA.sala34(dev()).X.tons;
  assert.deepEqual([P.g, T.h, P.n, P.N, P.M], ["#5b607f", "#52577a", "#875a30", "#5f3b1c", "#262d66"]);
  assert.deepEqual([P.g, T.h, P.n, P.N, P.M], [P.f, P.F, P.d, P.D, P.m], "cada um igual à letra de destino");
  assert.equal(Object.keys(P).length, 37);
  assert.equal(new Set([...Object.values(P), T.h, T.H]).size, 32);
  assert.deepEqual([P.L, P.z], ["#8791aa", "#8b9aa6"], "a 6.ª fusão (L → z) não entra");
  assert.deepEqual([P.y, P.A, P[1], P.i], ["#ffd866", "#ffb74d", "#4c9a63", "#7df0a4"]);
  for (const f of ["sala_cima.js", "sala_planta.js", "sala_cenario.js", "sala_vida.js", "sala_arte.js"]) assert.doesNotMatch(ler("static/" + f), /#(5a6080|555a78|8a5a36|6a4226|1c2250)/i, f);
});

// ---- planta por squad (D-1/D-3/D-4, Lite ADR-028): desenhoDe, proprio, ordenar, disp do sala_cima.js; ficha, corDe, rotulo do sala_cenario.js
const L = C, LF = await import("../static/sala_cenario.js"), { centro } = C, HTML = ler("static/index.html");
const bloco = (ini, fim) => { const i = HTML.indexOf("\n" + ini); assert.ok(i >= 0, `falta ${ini}`); return HTML.slice(i, HTML.indexOf(fim, i) + fim.length); };
// ROLES, rl(), SEATS e salasDe() tal como estão no index.html (R() = a sala dada)
const IX = vm.runInNewContext(bloco("const ROLES = {", "\n};") + bloco("const rl = ", "b; };") + bloco("const SEATS = {", "};") + bloco("function salasDe(c) {", "\n}\n")
  + "\nconst R = () => null;\n({ ROLES, rl, SEATS, salasDe })");
const { ROLES, SEATS } = IX, ORDEM = Object.keys(ROLES);
const sala = (lead, o = {}) => JSON.parse(JSON.stringify(IX.salasDe({ squads: [{ id: "s", nome: "S", lead, formato: "sessao", ...o }] }).s)); // fora do realm do vm
const ag = (role, o = {}) => ({ role, active: false, finished: false, ...o });
const tarefa = (lead, roles) => ({ id: "t", lead: { role: lead }, working: [], agents: roles.map((r) => ag(r)) });
const MODELOS = readdirSync(new URL("modelos/squads/", RAIZ)).map((m) => [m, ler(`modelos/squads/${m}/README.md`).match(/^lead: ([a-z0-9-]+)$/m)?.[1]]);

test("P-1: os 10 lugares fixos da Dev são as chaves do SEATS do index.html menos o Ajudante e o Biscate", () => {
  assert.deepEqual(L.DEV, Object.keys(SEATS).filter((r) => !["ajudante", "general"].includes(r)));
});

test("CA-1: lead da Dev → «dev»; leads dos 6 modelos do Lite e outros → «generica»", () => {
  for (const r of L.DEV) assert.equal(L.desenhoDe(r), "dev", r);
  assert.equal(MODELOS.length, 6);
  assert.deepEqual([...new Set(MODELOS.map(([, l]) => l))].sort(), ["comercial", "editor", "lider", "plantao", "responsavel"]);
  for (const [m, l] of MODELOS) assert.equal(L.desenhoDe(l), "generica", m);
  for (const r of ["ajudante", "general", "cmo", "lider-rnd", "sre", "", undefined, "constructor"]) assert.equal(L.desenhoDe(r), "generica", String(r));
  // a Dev (P-1): os 10 lugares fixos sempre (o tech-lead também quando o lead é outro) + Faz-Tudo e Biscate opcionais
  const d = L.disp(sala("architect"), null, ROLES), ks = [...L.DEV, "ajudante", "general"].sort();
  assert.deepEqual([d.desenho, Object.keys(d.seats).sort(), d.optional], ["dev", ks, ["ajudante", "general"]]);
  assert.deepEqual(Object.keys(L.disp(sala("tech-lead"), tarefa("tech-lead", ["Explore"]), ROLES).seats).sort(), ks);
});

const presentes = (n) => ["triagem", "redactor", "revisor", "vigia", "analista", "faturas", "agenda", "arquivo", "respostas"].slice(0, n);
test("CA-2: genérica com lead + 2, + 5 e + 9 → 3, 6 e 10 secretárias com dono (planta A+, 350 u, o lead no topo do eixo)", () => {
  for (const n of [2, 5, 9]) {
    const t = tarefa("responsavel", presentes(n)), d = L.disp(sala("responsavel"), t, ROLES), s = PA.sala34(d, t), xs = Object.values(s.seats).map(String);
    assert.deepEqual([d.desenho, d.optional], ["generica", []]);
    assert.equal(xs.length, n + 1, String(n));
    assert.equal(new Set(xs).size, n + 1, "duas secretárias no mesmo sítio");
    assert.equal(s.h, 350, String(n));
    assert.deepEqual(centro(s.seats.responsavel), [80, 157]);
    assert.deepEqual(Object.keys(d.seats), ["responsavel", ...L.ordenar(presentes(n), ORDEM)]); // ROLES primeiro, depois alfabética
  }
});

const nomes = (n) => Array.from({ length: n }, (_, i) => "p" + String(i).padStart(2, "0"));
test("CA-2: 19 presentes → 2 bandas, 602 u, cada um com a sua; 24 → 21 secretárias e os 4 a mais partilham a 20.ª", () => {
  const t = tarefa("chefe", nomes(19)), s = PA.sala34(L.disp(sala("chefe"), t, ROLES), t), xs = Object.values(s.seats).map(String);
  assert.equal(xs.length, 20); assert.equal(new Set(xs).size, 20); assert.equal(s.h, 602);
  const t2 = tarefa("chefe", nomes(24)), d = L.disp(sala("chefe"), t2, ROLES), g = PA.sala34(d, t2);
  assert.equal(Object.keys(d.seats).length, 25);
  assert.equal(new Set(Object.values(g.seats).map(String)).size, 21);
  for (const r of nomes(24).slice(20)) assert.deepEqual(g.seats[r], g.seats.p19, r);
  assert.equal(g.h, 602);
});

test("CA-3: Explore, Plan e general-purpose → «Biscate»; triagem, vigia e lider → secretária própria; vigia mostra «Sentinela»", () => {
  const d = L.disp(sala("responsavel"), tarefa("responsavel", ["Explore", "Plan", "general-purpose", "triagem", "vigia", "lider", "statusline-setup"]), ROLES);
  assert.deepEqual(Object.keys(d.seats).sort(), ["general", "lider", "responsavel", "triagem", "vigia"]);
  for (const r of ["Explore", "Plan", "general-purpose", "statusline-setup"]) assert.ok(!Object.hasOwn(d.seats, r), r);
  const rl = (r, s) => IX.rl(r, s);
  assert.equal(LF.ficha("vigia", rl, ROLES, d).name, "Sentinela");
  assert.equal(LF.ficha("general", rl, ROLES, d).name, "Biscate");
  assert.deepEqual([LF.ficha("triagem", rl, ROLES, d).name, LF.ficha("triagem", rl, ROLES, d).short], ["triagem", "Avulso"]);
  // o lead: a ficha de hoje (personagem; sem ela a do tech-lead com o nome do papel)
  assert.equal(LF.ficha("responsavel", rl, ROLES, d).name, "responsavel");
  assert.equal(LF.ficha("responsavel", rl, ROLES, { ...d, personagem: "Clara" }).name, "Clara");
});

test("D-3: quem ganha secretária própria — ids minúsculos até 40, nunca tipos internos nem nomes do protótipo", () => {
  for (const id of ["triagem", "a1", "x".repeat(40), "redaccao-2"]) assert.ok(L.proprio(id, ROLES, "lead"), id);
  for (const id of ["Explore", "Plan", "general-purpose", "claude-code-guide", "output-style-setup", "statusline-setup", "a", "x".repeat(41), "-a", "a_b", "á", "constructor", "", null, undefined, 3])
    assert.ok(!L.proprio(id, ROLES, "lead"), String(id));
  assert.ok(L.proprio("Chefe", ROLES, "Chefe")); // o lead, seja qual for o id
  assert.ok(L.proprio("tech-lead", ROLES));
});

test("D-4: ficha e cor dos avulsos — id na placa, «Avulso», nome completo «Agente genérico (Biscate)», camisola da paleta fixa", () => {
  const d = L.disp(sala("editor"), tarefa("editor", ["redactor", "revisor", "zeta"]), ROLES), rl = (r, s) => IX.rl(r, s);
  const f = LF.ficha("redactor", rl, ROLES, d);
  assert.deepEqual([f.name, f.short, f.full, f.hair], ["redactor", "Avulso", "Agente genérico (Biscate)", ROLES.general.hair]);
  assert.ok(LF.PAL8.includes(f.shirt));
  assert.equal(LF.ficha("redactor", rl, ROLES, d).shirt, f.shirt); // determinista
  assert.equal(LF.ficha("revisor", rl, ROLES, d).name, "Vírgula"); // papel do ROLES: a ficha de hoje
  assert.equal(LF.PAL8.length, 8);
  assert.equal(new Set(LF.PAL8).size, 8);
  // sem o âmbar dos avisos, o verde do ✓ nem o vermelho do CI
  for (const c of ["#ffb74d", "#ffa726", "#ffd54f", "#66bb6a", "#43a047", "#ef5350", "#ff1744", "#e53935"]) assert.ok(!LF.PAL8.includes(c), c);
  const cor0 = (r) => ({ h: "#111111", s: "#ffcc80", e: "#212121", c: "#bdbdbd", r });
  assert.deepEqual(LF.corDe("redactor", cor0, ROLES, d), { ...cor0("redactor"), c: f.shirt });
  assert.deepEqual(LF.corDe("revisor", cor0, ROLES, d), cor0("revisor"));
  assert.deepEqual(LF.corDe("Explore", cor0, ROLES, d), cor0("Explore"));
  // na Dev ninguém é avulso (os desconhecidos estão no Biscate)
  const dev = L.disp(sala("tech-lead"), null, ROLES);
  assert.equal(LF.ficha("triagem", rl, ROLES, dev).name, "Biscate");
});

test("genérica: ordem do ROLES e depois alfabética, determinista (ilha da porta primeiro); protótipo sem herança", () => {
  const t = tarefa("chefe", ["zeta", "ajudante", "alfa", "tech-lead"]), a = L.disp(sala("chefe"), t, ROLES);
  assert.deepEqual(Object.keys(a.seats), ["chefe", "tech-lead", "ajudante", "alfa", "zeta"]);
  assert.deepEqual(L.disp(sala("chefe"), tarefa("chefe", ["alfa", "tech-lead", "zeta", "ajudante"]), ROLES), a);
  assert.equal(Object.getPrototypeOf(a.seats), null);
  const s = PA.sala34(a, t);
  assert.deepEqual(["tech-lead", "ajudante", "alfa", "zeta", "chefe"].map((r) => centro(s.seats[r])), [[112, 63], [144, 63], [112, 84], [144, 84], [80, 157]]);
  const d = L.disp(sala("chefe"), null, ROLES);
  assert.deepEqual([Object.keys(d.seats), PA.sala34(d).h], [["chefe"], 350]);
  assert.equal(L.disp(null), null);
});

test("CA-9: sala_lugares.js e o teste dele saíram; sem sala_cima_salas.js", () => {
  for (const f of ["static/sala_lugares.js", "tests/sala_lugares_test.mjs", "static/sala_cima_salas.js"]) assert.throws(() => ler(f), /ENOENT/, f);
});

// ---- referência do Office (fixture gerada do sala_planta.js do Office 3e33010, o director → «topo») e régua medir() (tests/medir.mjs)
const REF = JSON.parse(ler("tests/fixtures/sala_planta/aplus.json")).casos, CN = await import("../static/sala_cenario.js");
const sha = (x) => createHash("sha256").update(J(x)).digest("hex"), perc = (P, m) => [PA.ent(P, m), ...Array.from({ length: P.copa.n }, (_, i) => PA.irCopa(P, m, i))];
const said = (P) => sha(Array.from({ length: P.copa.n }, (_, i) => PA.saida(P, i)));
const norm = (P) => J({ h: P.h, rota: P.rota, copa: P.copa, pecas: P.pecas.map(J).sort() });
test("CA-2 a): genérica (lead + N, N = 0…22) = referência do Office com N papéis (lugares, altura, copa, rota, peças e percursos)", () => {
  for (let n = 0; n <= 22; n++) {
    const R = REF["g" + n], P = PA.plantaA("generica", ["topo", ...Array.from({ length: n }, (_, i) => "p" + i)], "topo");
    assert.equal(norm(P), norm(R), "g" + n);
    assert.equal(J(P.mesas.map(({ papel, x, y, dir, apoio }) => [papel, x, y, dir, !!apoio])), J(R.mesas.map(({ papel, x, y, dir, apoio }) => [papel, x, y, dir, !!apoio])), "g" + n);
    for (const [i, m] of P.mesas.entries()) assert.equal(sha(perc(P, m)), R.mesas[i].sha, `g${n} ${m.papel}`);
    assert.equal(said(P), R.saida, "g" + n);
  }
});

test("CA-4 c): Dev (± apoio) = Office sem o lugar [144, 157]: altura, copa, rota, peças iguais; percursos iguais aos do Office na mesma posição", () => {
  for (const [id, t] of [["dev", null], ["dev-opc", OPC]]) {
    const R = REF[id];
    for (const lead of DEV10) {
      const P = PA.sala34(dev(lead), t).P, em = (m) => R.mesas.find((q) => q.x === m.x && q.y === m.y);
      // revisão do diretor-arte-jogos: candeeiro 1 px para dentro e arquivo no canto vazio da bancada (sem o lugar [144, 157])
      assert.equal(norm(P), norm({ ...R, pecas: [...R.pecas.map((p) => (p[0] === "cand" ? ["cand", 154, 59] : p)), ["armario", 147, 132]] }), `${id} ${lead}`);
      assert.deepEqual(R.mesas.filter((q) => !P.mesas.some((m) => m.x === q.x && m.y === q.y)).map((q) => [q.x, q.y]), [[144, 157]], `${id} ${lead}`);
      for (const m of P.mesas) { const q = em(m); assert.deepEqual([m.dir, !!m.apoio], [q.dir, !!q.apoio], `${id} ${lead} ${m.papel}`); assert.equal(sha(perc(P, m)), q.sha, `${id} ${lead} ${m.papel}`); }
      assert.equal(said(P), R.saida);
    }
  }
});

// a planta no formato do medir(): sólidos e kit da copa como caixas, sofá à parte (como no teste do Office)
const PISA = new Set(["tapete", "tap2", "tapD"]), tam = ([k, , , w, h]) => (k === "espinha" ? [w, 15] : k === "tapete" ? [w, h] : [CN.GR[k][0].length, CN.GR[k].length]);
const caixaP = (p) => ["caixa", p[1], p[2], ...tam(p)];
const paraMedir = (P, estado = "parado") => { const c = P.copa;
  return { hoje: true, h: P.h, copa: { x: c.x, y: c.y, w: c.w, h: c.h, s: c.s, mw: c.w }, mesas: P.mesas.map((m) => ({ ...m, estado, nome: m.papel })), andar: [],
    pecas: [...P.pecas.filter((p) => !PISA.has(p[0])).map(caixaP), ...c.sol.filter((p) => !PISA.has(p[0])).map(caixaP), ["caixa", c.s[0] - 1, c.s[1] - 2, 10 * c.n + 4, 13]] }; };
const percursos = (s) => s.P.mesas.flatMap((m) => [["entrar", m, PA.ent(s.P, m)], ...(m.papel === s.lead ? [] : Array.from({ length: s.P.copa.n }, (_, i) => ["copa" + i, m, PA.irCopa(s.P, m, i)]))]);
test("CA-6 e): circulação (medir() do parecer) — corredor ≥ 1,0 figura em todos os percursos, entrada da copa ≥ 1,5, chão livre ≥ 50 %", () => {
  for (const [id, s] of CASOS) {
    const P = s.P, B = paraMedir(P, "preso"), base = MD.medir(B);
    assert.ok(base.chaoLivre >= 50, `${id}: chão livre ${base.chaoLivre} %`);
    assert.equal(base.sobrepostos.nomeNome, 0, id);
    for (const [k, m, pts] of percursos(s)) {
      const e = k === "entrar", R = MD.medir({ ...B, andar: [e ? { quem: m.papel, de: "porta", para: m.papel, pts } : { quem: m.papel, de: m.papel, para: "copa", pts }] });
      const w = e ? R.corredorPx.lugar : R.corredorPx.copa;
      assert.ok(w >= 12, `${id} ${m.papel} ${k}: corredor ${w} px`);
    }
    const c = P.copa, mk = MD.medir({ ...B, andar: [{ quem: "x", de: "x", para: "copa", pts: [[57, P.rota.yT], [57, c.yW], [c.s[0] + 6, c.yW]] }],
      mesas: [...B.mesas, { x: -99, y: -99, papel: "x", dir: "b", estado: "parado" }] });
    assert.ok(mk.corredorPx.copa >= 18, `${id}: entrada da copa ${mk.corredorPx.copa} px`);
  }
});

test("CA-6 e): toques — com todos em «preso?», a escrever e em aprovação, 0 cabeças de quem anda em nomes, «preso?», alvos, balões e «!» de outros", () => {
  const Cc = (m) => m.dir === "c", balao = (m) => [m.x + 6, m.y - (Cc(m) ? 7 : 23), m.x + 15, m.y - (Cc(m) ? 7 : 23) + 9],
    excl = (m) => (Cc(m) ? [m.x + 8, m.y + 3, m.x + 15, m.y + 12] : [m.x - 15, m.y - 25, m.x - 8, m.y - 16]);
  for (const [id, s] of CASOS) {
    const maus = [];
    for (const [k, m, pts] of percursos(s)) for (const f of MD.trajecto(pts).f) {
      const b = [f.x - 6, f.y - 19, f.x + 6, f.y];
      for (const z of s.P.mesas) if (z !== m) for (const [t, x] of [["nome", MD.nomeBx(z)], ["preso", MD.presoBx(z)], ["alvo", MD.alvo(z)], ["balão", balao(z)], ["«!»", excl(z)]]) if (MD.toca(b, x)) maus.push(`${m.papel} ${k} × ${t} ${z.papel}`);
    }
    assert.deepEqual([...new Set(maus)], [], id);
  }
});

// ---- revisões (diretor-arte-jogos, artista-jogos, ajudante): placas distintas e camisolas dos inventados
test("placas ≤ 8 glifos com «…»: ids com número no fim ficam com o número; nunca «-» antes do «…»; rotulos() desempata quem lá está", () => {
  const PARES = [["suporte-nivel-1", "suporte-nivel-2"], ["redaccao-2", "redaccao"], ["atendimento-vendas", "atendimento-suporte"]];
  for (const [a, b] of PARES) {
    const m = LF.rotulos([a, b]), ra = m.get(a), rb = m.get(b);
    assert.notEqual(ra, rb, `${a} × ${b}`);
    for (const [n, r] of [[a, ra], [b, rb]]) {
      assert.ok([...r].length <= 8, r); assert.doesNotMatch(r, /-…/, r);
      assert.equal(r.includes("…"), [...n].length > 8, `${n} → ${r}`);
    }
  }
  assert.deepEqual(["suporte-nivel-1", "redaccao-2", "atendimento-vendas", "Extraordinário", "x".repeat(40)].map(LF.rotulo), ["suport…1", "redacc…2", "atendim…", "Extraor…", "xxxxxxx…"]);
  assert.deepEqual(["Zé Bastidores", "Chico Cabos", "Planta", "abcdef-ghij"].map(LF.rotulo), ["Zé B.", "C. Cabos", "Planta", "abcdef…"]);
  assert.deepEqual([...LF.rotulos(["atendimento-vendas", "atendimento-suporte", "Planta"]).values()], ["aten…das", "aten…rte", "Planta"]);
});

test("camisolas dos inventados: distintas entre os presentes (até 8), deterministas; tons claros com contraste ≥ 2,5:1 no chão da genérica", () => {
  const ids = ["vendas", "apoio", "contas", "agenda", "arquivo", "faturas", "respostas", "triagem", "envios", "stock"];
  const t = tarefa("chefe", ids), d = L.disp(sala("chefe"), t, ROLES), rl = (r, s) => IX.rl(r, s);
  const cs = ids.map((r) => LF.ficha(r, rl, ROLES, d).shirt);
  assert.equal(new Set(cs).size, 8, cs.join());
  assert.deepEqual(ids.map((r) => LF.ficha(r, rl, ROLES, d).shirt), cs);
  assert.ok(!LF.PAL8.includes("#78909c") && !LF.PAL8.includes("#8d6e63"));
  for (const c of ["#b0bec5", "#bcaaa4"]) { assert.ok(LF.PAL8.includes(c)); assert.ok(contraste(c, "#625e5b") >= 2.5, `${c} ${contraste(c, "#625e5b")}`); }
});

test("Dev: chávena na secretária do revisor da bancada [112, 157], arquivo no canto vazio, candeeiro em x 154", () => {
  for (const s of [PA.sala34(dev()), PA.sala34(dev(), OPC)]) {
    const p = s.C.p.map((q) => q.slice(0, 3).join());
    assert.ok(p.includes("chavena,118,153") && !p.includes("chavena,150,153"), p.join(" "));
    assert.ok(p.includes("armario,147,132") && p.includes("cand,154,59"));
    assert.deepEqual(C.centro(s.seats["security-reviewer"]), [112, 157]);
  }
});

test("quem anda tem o contorno dos sentados (a paleta da sala em G.t, não a do sala_arte.js)", () => {
  const s = PA.sala34(dev()), r = "architect", q = s.seats[r], pen = AR.penteadoDe(r), t = { ...AR.tons({ h: "#333333", s: "#c90000", c: "#3366cc" }, pen), ...s.G.t };
  assert.equal(s.G.t.o, C.PAL.o);
  const a = AR.andarSvg(AR.linhaAndar([...s.G.ce(q), s.G.pe(q)], { sentar: true }), t, pen, q, s.h, "x", s.G.rc(q)).html;
  assert.ok(a.includes(`fill="${C.PAL.o}"`) && !a.includes(AR.PALETA.o), "contorno");
  assert.match(ler("static/sala_vida.js"), /\{ \.\.\.tons\(\(S\.cor \|\| A\.cor\)\(r\), pen\), \.\.\.G\.t \}/);
});

test("palmas na 3/4: .sv-a/.sv-b trocam ≤ 1×/s (2 s, steps(1), 1 volta); a regra de frente fica", () => {
  const CSS = ler("static/office.css");
  assert.match(CSS, /\nsvg \.sv-a \{ animation: sv-alt \.3s steps\(1\) 4; \}\nsvg \.sv-b \{ opacity: 0; animation: sv-alt2 \.3s steps\(1\) 4; \}/);
  const [, d, n] = CSS.match(/\n\.v34 :is\(\.sv-a, \.sv-b\) \{ animation-duration: (\d+)s; animation-iteration-count: (\d+); \}/);
  assert.ok(2 / +d <= 1 && +d * +n <= 3, `${d} s × ${n}`); // 2 trocas por volta (50 % e 100 %); ≤ 3 s
});
