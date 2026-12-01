// Andar e copa da vista 3/4 no motor da vida (porta do Office sala_andar/sala_copa, ADR-028): linhaAndar/andarSvg do
// sala_arte.js sobre caminhos H/V, e o sala_vida.js com uma planta G (stub com a forma da planta() do sala_cima.js) contra o
// mesmo motor sem G (de frente, igual ao main). As listas brancas medidas da planta real ficam no sala_cima_test (passo 7).
// node --test tests/sala_andar_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const AR = await import("../static/sala_arte.js"), SV = await import("../static/sala_vida.js");
const MOD = readFileSync(new URL("../static/sala_vida.js", import.meta.url), "utf8");
const ANDA = (q) => typeof q === "number", DUR = (q) => (ANDA(q) ? 125 : q === "pe" ? 150 : 120);
const SEATS = { "product-owner": [27, 62], "architect": [91, 62], "tech-lead": [155, 62], "devops-engineer": [219, 62], "infra-engineer": [283, 62],
  "backend-engineer": [27, 140], "frontend-engineer": [91, 140], "test-engineer": [155, 140], "code-reviewer": [219, 140], "security-reviewer": [283, 140],
  "ajudante": [219, 210], "general": [283, 210] };
const DEV = { name: "Dev", lead: "tech-lead", seats: SEATS, optional: ["general", "ajudante"] };

// planta de teste: caminhos só H/V (os de frente), pés na secretária; a fila de baixo (y > 150) sem caminho limpo (directo)
const C0 = SV.copaDe("dev");
const G0 = { ...C0, ce: (s) => (s[1] > 150 ? null : SV.caminho(s)), pe: AR.peSecretaria, rc: (s) => [AR.recorte(s, 258), s[1] + 31],
  cc: (s, i) => (s[1] > 150 ? null : [...SV.caminho(s).slice(2).reverse(), [SV.pe(C0, i)[0], 200], SV.pe(C0, i)]),
  sc: (i) => [[19, 246], [SV.pe(C0, i)[0], 246], SV.pe(C0, i)], andam: () => undefined, parte() {},
  ex: (x, y) => `<rect class="ex34" x="${x}" y="${y}"/><g><rect/></g>` };
const D34 = { ...DEV, desenho: "dev", G: G0 };

// linhas de andar como o andar34() as monta (entrar, sair, ir-copa, voltar, sair da copa)
const LINHAS = [];
for (const [r, s] of Object.entries(SEATS)) {
  const D = G0.pe(s), c = G0.ce(s);
  if (!c) continue;
  LINHAS.push({ seat: s, k: `${r} entrar`, pts: [...c, D], o: { sentar: true, corte: "inicio" } });
  LINHAS.push({ seat: s, k: `${r} sair`, pts: [D, ...[...c].reverse()], o: { de: "sentado", corte: "fim" } });
  for (let i = 0; i < G0.n; i++) {
    const cc = G0.cc(s, i);
    LINHAS.push({ seat: s, k: `${r} ir-copa ${i}`, pts: [D, ...cc], o: { de: "sentado", sentar: "sofa", corte: "inicio" } });
    LINHAS.push({ seat: s, k: `${r} voltar ${i}`, pts: [...cc].reverse().concat([D]), o: { de: "sentado", sentar: true, corte: "fim" } });
  }
}
for (let i = 0; i < G0.n; i++) LINHAS.push({ seat: SEATS.architect, k: `sair da copa ${i}`, pts: G0.sc(i).reverse(), o: { de: "sentado", corte: "fim" } });
for (const l of LINHAS) l.f = AR.linhaAndar(l.pts, l.o);

test("CA-20: 4 direcções × 4 fotogramas, só H/V, 125 ms e ≤ 8 u por passo, ≤ 15 000 ms", () => {
  assert.ok(LINHAS.length >= 10 * 2 + 40, String(LINHAS.length));
  const dirs = new Set();
  for (const { k, f } of LINHAS) {
    assert.ok(AR.fimAndar(f) <= 15e3, `${k}: ${AR.fimAndar(f)} ms`);
    for (let i = 1; i < f.length; i++) {
      const [a, b] = [f[i - 1], f[i]], dx = b.x - a.x, dy = b.y - a.y;
      assert.ok(!dx || !dy, `${k}: diagonal em ${i}`);
      assert.equal(b.t - a.t, DUR(a.quadro), `${k} ${i}: tempo`);
      if (!ANDA(b.quadro)) { assert.equal(Math.abs(dx) + Math.abs(dy), 0, `${k} ${i}: ${b.quadro} a mexer`); continue; }
      assert.ok(Math.abs(dx) + Math.abs(dy) <= 8, `${k} ${i}`);
      dirs.add(b.dir);
      if (ANDA(a.quadro) && a.dir === b.dir) assert.equal(b.quadro, (a.quadro + 1) % 4, `${k} ${i}`);
    }
  }
  assert.deepEqual([...dirs].sort(), ["b", "c", "d", "e"]);
});

test("sentar no fim (dobra, cai, sentado/sofá) e levantar no início (cai, dobra, ergue) quando não há corte desse lado", () => {
  const q = (f) => f.map((x) => x.quadro);
  for (const { k, f, o } of LINHAS) {
    if (o.sentar && o.corte === "inicio") assert.deepEqual(q(f).slice(-3), ["dobra", "cai", o.sentar === "sofa" ? "sofa" : "sentado"], k);
    if (o.de && o.corte === "fim") assert.deepEqual(q(f).slice(0, 3), ["cai", "dobra", "ergue"], k);
  }
});

test("andarSvg: só transform/opacity em degrau (step-end); recorte da planta (7.º parâmetro); sem espera viva", () => {
  const t = AR.tons({ c: "#ffa726", h: "#f9a825", s: "#ffcc80" }, "espetado");
  for (const { k, f, seat } of LINHAS) {
    const a = AR.andarSvg(f, t, "espetado", seat, 258, "sv-r1", G0.rc(seat));
    assert.equal(a.ms, AR.fimAndar(f), k);
    assert.doesNotMatch(a.html, /ev-/, k);
    for (const kf of a.vis) kf.forEach((x, i) => {
      assert.deepEqual(Object.keys(x).filter((p) => !["offset", "easing", "transform", "opacity"].includes(p)), [], k);
      if (i < f.length) assert.equal(x.easing, "step-end", k);
    });
  }
});

// ---- camada (DOM falso, como no sala_vida_test.mjs)
const ag = (role, o = {}) => ({ role, active: false, finished: false, stuck: false, act: null, desc: "", ...o });
const tarefa = (o = {}) => ({ id: "t1", squad: "dev", running: true, status: "a correr", working: [], agents: [], lead: { act: null, stuck: false }, gh: { pr: null, ci: null }, ...o });
const entra = (...rs) => tarefa({ working: rs, agents: rs.map((r) => ag(r, { active: true })) });
async function camada(sala, { reduz = false } = {}) {
  const M = await import(`../static/sala_vida.js?andar=${Math.random()}`), efeitos = [], ouvintes = {};
  const el = () => { const e = { dataset: {}, style: {}, children: [], hidden: false, attrs: {}, classList: { add() {}, remove() {} }, lastChild: { classList: { add() {}, remove() {} } }, remove() {},
    querySelectorAll() { return (this.qs ||= [document.createElementNS()]); }, setAttribute(k, v) { this.attrs[k] = v; }, append(...c) { this.children.push(...c); } };
  e.animate = (kf, o) => { e.kf = kf; e.o = o; }; return e; };
  const svg = el(), btn = el();
  svg.append = (g) => efeitos.push(g);
  globalThis.matchMedia = () => ({ matches: reduz });
  globalThis.document = { hidden: false, documentElement: { dataset: {} }, addEventListener: (n, f) => (ouvintes[n] = f),
    createElement: () => { const d = el(); Object.defineProperty(d, "innerHTML", { set() { d.children = [svg, btn]; } }); return d; }, createElementNS: el };
  const raiz = el();
  M.iniciar({ raiz, cor: () => ({ c: "#ffa726", h: "#f9a825", s: "#ffcc80" }), nome: (r) => r, salas: () => ["dev"], repintar() {}, abrir() {} });
  const render = (t, o = {}) => M.render(t, "dev", sala, o.aprovacoes || [], o.animate ?? true);
  return { M, efeitos, ouvintes, render, btn, raiz };
}

test("3/4: entrar usa a linha do tempo nova (≤ 15 s, recorte, senta-se em G.pe); de frente fica o andar de 1 500 ms em steps(12)", async () => {
  const c = await camada(D34);
  c.render(tarefa());
  c.render(entra("architect"));
  assert.equal(c.efeitos.length, 1);
  const g = c.efeitos[0], m = g.qs[0];
  assert.match(g.innerHTML, /^<clipPath id="sv-r\d+">/);
  assert.ok(m.kf.length > 8 && m.o.duration <= 15e3 && m.o.duration > 1500, `${m.kf.length} ${m.o.duration}`);
  assert.equal(m.kf.at(-1).transform, `translate(${G0.pe(SEATS.architect).join("px,")}px)`);
  assert.equal(c.M.pose("architect"), "fora");
  c.M.concluir();
  assert.equal(c.M.pose("architect"), "sentado");
  const d = await camada(DEV);
  d.render(tarefa());
  d.render(entra("architect"));
  assert.equal(d.efeitos.length, 1);
  assert.deepEqual([d.efeitos[0].o.easing, d.efeitos[0].o.duration], ["steps(12)", 1500]);
  assert.match(d.efeitos[0].innerHTML, /^<g transform="translate\(-10 -32\) scale\(2\)"><g class="sv-a">/);
  d.M.concluir();
});

test("CA-20/CA-9: 3/4 — máx. 2 a andar: o 2.º do mesmo render() arranca 700 ms depois, o 3.º espera (fora da sala) que o 1.º acabe; render seguinte sem atraso", async () => {
  const c = await camada(D34);
  c.render(tarefa());
  c.render(entra("architect", "product-owner", "devops-engineer"));
  assert.equal(c.efeitos.length, 3);
  const [a, b, e] = c.efeitos.map((g) => g.qs[0].o);
  assert.deepEqual([a.delay, b.delay, a.fill, b.fill, e.fill], [0, 700, "forwards", "forwards", "forwards"]); // a entrar: invisível até à vez
  assert.ok(b.duration <= 15e3);
  assert.ok(Math.abs(e.delay - a.duration) < 50, `${e.delay} ≠ ${a.duration}`);
  assert.ok(e.delay > 700 + 1500);
  c.M.concluir();
  const d = await camada(D34);
  d.render(tarefa());
  d.render(entra("architect"));
  d.render(entra("architect", "product-owner"));
  assert.equal(d.efeitos.length, 2);
  assert.equal(d.efeitos[1].qs[0].o.delay, 0);
  d.M.concluir();
});

// posição (u) de um keyframe do andar 3/4: translate(xpx,ypx)
const xy = (k) => k.transform.match(/-?[\d.]+/g).map(Number);
test("CA-10: 3/4 — caminhada substituída a meio: a nova espera que a anterior acabe (invisível) e começa onde ela acaba", async () => {
  const c = await camada(D34), fe = tarefa({ agents: [ag("architect", { finished: true, end: "2026-12-01T10:00" })] });
  c.render(tarefa());
  c.render(entra("architect"));
  c.render(fe); // acabou antes de chegar: vai para a copa
  assert.equal(c.efeitos.length, 2);
  const [a, b] = c.efeitos.map((g) => g.qs[0]);
  assert.equal(b.o.fill, "forwards");
  assert.ok(Math.abs(b.o.delay - a.o.duration) < 50, `${b.o.delay} ≠ ${a.o.duration}`);
  const [p, q] = [xy(a.kf.at(-1)), xy(b.kf[0])];
  assert.ok(Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) <= 8, `${p} → ${q}`);
  assert.equal(c.M.pose("architect"), "fora");
  c.M.concluir();
  assert.equal(c.M.pose("architect"), "copa");
});

test("CA-10: 3/4 — cortar a caminhada que continua outra corta também a anterior (nunca 2 bonecos do mesmo papel)", async () => {
  const APRS = [{ fonte: "geral", ficheiro: "a.md", titulo: "Pedido", criado: "2026-11-30", abertas: 1, squad: "dev" }];
  const c = await camada(D34), parada = tarefa({ running: false, status: "concluída" });
  c.render(parada);
  c.render(tarefa()); // o gestor entra
  c.render(parada); // e sai (encadeada)
  assert.deepEqual(c.efeitos.map((g) => g.qs[0].o.fill), ["forwards", "forwards"]);
  const fora = c.efeitos.map((g) => () => (g.saiu = true));
  c.efeitos.forEach((g, i) => (g.remove = fora[i]));
  c.render(parada, { aprovacoes: APRS }); // levanta a mão: sem andar, corta
  assert.deepEqual(c.efeitos.slice(0, 2).map((g) => !!g.saiu), [true, true]);
  assert.equal(c.M.pose("tech-lead"), "mao-no-ar");
  c.M.concluir();
});

test("CA-20 (0.7.1): 3/4 — concluir() a meio da fila (separador escondido, Replay): quem espera e quem anda acabam já, na pose final", async () => {
  const c = await camada(D34), rs = ["architect", "product-owner", "devops-engineer"];
  c.render(tarefa());
  c.render(entra(...rs));
  assert.equal(c.efeitos.length, 3);
  c.efeitos.forEach((g) => (g.remove = () => (g.saiu = true)));
  assert.equal(c.M.pose("devops-engineer"), "fora"); // o 3.º espera fora da sala
  c.M.concluir();
  assert.deepEqual(c.efeitos.map((g) => !!g.saiu), [true, true, true]);
  assert.deepEqual(rs.map((r) => c.M.pose(r)), ["sentado", "sentado", "sentado"]);
});

test("V2: no fim da tarefa a luz apaga quando acaba o último que sai (3/4, com fila); de frente 1 500 ms depois", async (t) => {
  let agora = 0;
  const pn = Object.getOwnPropertyDescriptor(globalThis, "performance");
  Object.defineProperty(globalThis, "performance", { value: { now: () => agora }, configurable: true });
  t.after(() => Object.defineProperty(globalThis, "performance", pn));
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const passo = (ms) => { agora += ms; t.mock.timers.tick(ms); };
  const ags = [ag("product-owner", { finished: true, end: "2026-12-01T10:00" }), ag("architect", { finished: true, end: "2026-12-01T10:01" }),
    ag("devops-engineer", { finished: true, end: "2026-12-01T10:02" })], fim = tarefa({ agents: ags, running: false, status: "concluída" });
  for (const [sala, n] of [[D34, 4], [DEV, 2]]) {
    const c = await camada(sala);
    c.render(tarefa({ agents: ags }), { animate: false });
    assert.equal(c.raiz.dataset.luz, "acesa");
    c.render(fim); // 3 do sofá e o gestor saem
    const ws = c.efeitos.filter((g) => g.qs?.[0]?.o || g.o), fins = ws.map((g) => { const o = g.qs?.[0]?.o?.duration ? g.qs[0].o : g.o; return (o.delay || 0) + o.duration; });
    assert.equal(ws.length, n, sala === D34 ? "3/4: todos andam" : "frente: 2 andam");
    const ultimo = sala === D34 ? Math.max(...fins) : 1500;
    assert.ok(sala !== D34 || ultimo > 1500 + 3000, String(ultimo)); // na fila, bem depois do atraso fixo
    passo(ultimo - 1);
    assert.equal(c.raiz.dataset.luz, "acesa", `${sala === D34 ? "3/4" : "frente"}: ainda há quem ande`);
    passo(2);
    assert.equal(c.raiz.dataset.luz, "apagada");
    c.M.concluir();
  }
});

test("3/4: sem caminho limpo na planta (G.ce null) entra directo e não conta para os 2; de frente anda", () => {
  const t0 = tarefa(), t1 = entra("ajudante", "architect", "product-owner"), v = (s, t) => SV.vista(t, "dev", s, (r) => (SEATS[r] ? r : "general"));
  const ms = (s) => Object.fromEntries(SV.transicoes(v(s, t0), v(s, t1)).filter((x) => x.transicao === "entrar").map((x) => [x.alvo, x.ms]));
  assert.deepEqual(ms(D34), { "product-owner": 1500, architect: 1500, ajudante: 0 });
  assert.deepEqual(Object.values(ms(DEV)).sort(), [0, 1500, 1500]); // de frente: os 2 primeiros andam, sem lista branca
});

test("reduzir movimento, data-anim=off, separador escondido e carregar: zero andarilhos em 3/4", async () => {
  for (const caso of ["reduz", "off", "oculto", "carga"]) {
    const c = await camada(D34, { reduz: caso === "reduz" });
    if (caso === "off") document.documentElement.dataset.anim = "off";
    c.render(tarefa(), { animate: caso !== "carga" });
    document.hidden = caso === "oculto";
    c.render(entra("architect"), { animate: caso !== "carga" });
    assert.equal(c.efeitos.length, 0, caso);
    assert.equal(c.M.pose("architect"), "sentado", caso);
  }
});

test("copa 3/4: lugares do sofá da planta (G.n); genérica ancorada ao fundo; pés no sofá; sem G, 4 lugares como no main", () => {
  assert.deepEqual(SV.copaDe("dev"), { s: [50, 224], n: 4, m: [34, 216], t: 1, k: 2, a: [128], sai: 1 });
  assert.deepEqual([SV.copaDe("generica", 414).s, SV.copaDe("generica", 414).m, SV.copaDe("generica").a], [[50, 380], [34, 372], []]);
  assert.equal(SV.copaDe("marketing"), undefined);
  assert.equal(SV.copaDe(undefined), undefined);
  assert.deepEqual([0, 1, 2, 3].map((i) => SV.pe(C0, i)), [[62, 244], [82, 244], [102, 244], [122, 244]]);
  const cinco = ["architect", "product-owner", "devops-engineer", "infra-engineer", "frontend-engineer"];
  const t = tarefa({ working: ["backend-engineer"], agents: [ag("backend-engineer", { active: true }), ...cinco.map((r, i) => ag(r, { finished: true, end: "2026-11-30T10:0" + i }))] });
  const v = (s) => SV.vista(t, "dev", s, (r) => (SEATS[r] ? r : "general"));
  assert.deepEqual(v(DEV).copa, cinco.slice(0, 4));
  assert.equal(v(DEV).G, undefined);
  assert.deepEqual(v({ ...D34, G: { ...G0, n: 2 } }).copa, cinco.slice(0, 2));
  assert.equal(SV.poses(v({ ...D34, G: { ...G0, n: 2 } }))["infra-engineer"], "ausente");
  // o sala_cima.js chama vista() com a sala sem G (desenho e altura): copa do COPAS
  assert.deepEqual(v({ ...DEV, desenho: "generica", h: 336 }).copa, cinco.slice(0, 4));
});

test("«precisa de ti» em 3/4: «!» da planta (G.ex) e botão por cima dele; recriado ao passar de frente a 3/4", async () => {
  const APRS = [{ fonte: "geral", ficheiro: "a.md", titulo: "Pedido", criado: "2026-11-30", abertas: 1, squad: "dev" }];
  const c = await camada(D34);
  c.render(null, { aprovacoes: APRS, animate: false });
  const [x, y] = SEATS["tech-lead"], ex = c.efeitos.find((g) => /ex34/.test(g.innerHTML));
  assert.ok(ex, "sem «!» 3/4");
  assert.equal(c.btn.hidden, false);
  assert.deepEqual([c.btn.style.left, c.btn.style.width], [`${((x - 8) / 320) * 100}%`, `${(40 / 320) * 100}%`]);
  assert.match(MOD, /k = `\$\{x\},\$\{y\},\$\{!G\}`/); // a chave muda com a vista: o «!» de frente não fica na 3/4
});

test("sala_vida.js importa o sala_arte.js e fica no tecto (≤ 25 246 B, SPEC CA-23); sem o director do Office", () => {
  assert.match(MOD, /^import \{ [^}]+ \} from "\.\/sala_arte\.js";$/m);
  assert.ok(Buffer.byteLength(MOD) <= 25246, `${Buffer.byteLength(MOD)} B`);
  assert.doesNotMatch(MOD, /gerais|\bjv\b|\bjc\b|MAOS/);
});
