// ?demo=fluxo na sala 3/4 sem saltos (SPEC 0.7.1 ronda 2: CA-1…6, 16, 20). Corre o guião do fluxo.js com sondagens de 1 s e
// posições a 15 fps; o laço é o do render()/andar34() do sala_vida.js sobre as puras dele (transicoes, muda, emCurso, vez,
// passos34, lugarCopa), não uma cópia. Efeito = { visível desde, início, fim, fotogramas }: com fill «forwards» nada se vê
// antes do delay (opacity:0); a espera na origem é o 1.º fotograma mais longo (passos34). Corre contra outra árvore com
// SALTOS_STATIC=/pasta/static (ex.: a da 7a949ac, sem vez/passos34: o 3.º vai directo, a substituída é cortada e o
// fill é «both», como era).
// node --test tests/demo_fluxo_saltos_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const DIR = process.env.SALTOS_STATIC ? pathToFileURL(process.env.SALTOS_STATIC.replace(/\/?$/, "/")).href : new URL("../static/", import.meta.url).href;
const el0 = () => ({ dataset: {}, style: {}, children: [], classList: { add() {}, remove() {} }, setAttribute() {}, append() {}, remove() {}, lastChild: null, innerHTML: "" });
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.document ??= { hidden: false, documentElement: { dataset: {} }, addEventListener() {}, createElementNS: el0, createElement: el0 };
const C = await import(DIR + "sala_cima.js"), AR = await import(DIR + "sala_arte.js"), SV = await import(DIR + "sala_vida.js"), F = await import(DIR + "fluxo.js");
await new Promise((ok) => C.pronto({ desenho: "dev" }, ok) && ok());

const NOVO = !!SV.vez;
// 7a949ac: o linhaAndar estava dentro do andar34()
const passos = SV.passos34 ?? ((x, V, Pa) => {
  const r = x.alvo, t = x.transicao, s = V.xy[r], G = V.G, p = x.poseFinal, pts = x.lugar == null ? G.ce(s) : t === "sair" ? G.sc(x.lugar) : G.cc(s, x.lugar);
  if (t === "sair" || t === "voltar") pts.reverse();
  return AR.linhaAndar(t === "entrar" || t === "voltar" ? [...pts, G.pe(s)] : t === "sair" && x.lugar != null ? pts : [G.pe(s), ...pts],
    { de: ["sentado", "copa"].includes(Pa[r]), sentar: p === "sentado" || (p === "copa" && "sofa"), corte: t === "entrar" || t === "ir-copa" ? "inicio" : "fim" });
});
const DEV10 = ["product-owner", "architect", "tech-lead", "devops-engineer", "infra-engineer", "backend-engineer", "frontend-engineer", "test-engineer", "code-reviewer", "security-reviewer"];
const BASE = { desenho: "dev", lead: "tech-lead", optional: ["ajudante", "general"], seats: Object.fromEntries([...DEV10, "ajudante", "general"].map((r) => [r, [0, 0]])) };
const AGORA = Date.parse("2026-12-01T10:30:00Z"), FPS = 15, SALTO = 8, ANDA = new Set(["entrar", "sair", "ir-copa", "voltar"]);
// zona da porta (SPEC: x 175–209, y 0–50) mais 1 passo para dentro: o 1.º fotograma de quem entra já está a 8 u da porta (192,54)
const porta = ([x, y]) => x >= 175 && x <= 209 && y >= 0 && y <= 50 + SALTO;
// quem faz cada fase de trabalho (CA-3)
const TRABALHO = { spec: ["product-owner"], plan: ["architect"], codigo: ["backend-engineer", "frontend-engineer"], testes: ["test-engineer"],
  revisao: ["code-reviewer"], correcao: ["backend-engineer"], verde: ["test-engineer"] };

// ciclos inteiros do guião: posições por fotograma e o que falhou
function correr(ciclos, parado = false, desvio = 0) {
  const N = ciclos * F.CICLO_S, gs = [], andam = new Map(), fora = new Set(), erros = [], quadros = [], seguidos = {}, melhor = {};
  let ant = null, V = null, P = {}, Pa = {}, nv = 0;
  // fim de um efeito (timer ou corte): também o antecessor; só o último do papel liberta o lugar
  const acabar = (g) => { if (g.feito) return; g.feito = true; if (g.q) acabar(g.q); if (andam.get(g.r) === g) { andam.delete(g.r); fora.delete(g.r); } };
  const andar34 = (x, ms) => {
    const r = x.alvo, q = andam.get(r);
    const dl = NOVO ? SV.vez([...andam].map(([k, g]) => (k != r && g.t) || 0), ms, q?.t, nv++) : nv++ ? 700 : 0;
    const w = !NOVO ? dl : x.transicao == "entrar" ? dl : (q?.t || ms) - ms, f = passos(x, V, Pa, dl - w), d = AR.fimAndar(f);
    if (!NOVO && q) acabar(q);
    const g = { r, tr: x.transicao, desde: NOVO ? ms + w : ms, ini: ms + w, anda: ms + dl, fim: ms + w + d, t: ms + w + d, f, q: NOVO ? q : null };
    gs.push(g); andam.set(r, g); fora.add(r);
  };
  const render = (b, ms) => {
    if (ant && JSON.stringify(ant) === JSON.stringify(b)) return;
    const tr = SV.transicoes(ant, b, { parado, aAndar: SV.emCurso(ant, b, andam.keys()) }), velha = ant;
    if (tr[0]?.transicao === "pose") gs.forEach(acabar);
    V = b; Pa = P; P = SV.poses(b); ant = b; nv = 0;
    for (const x of tr) if (andam.has(x.alvo) && SV.muda(velha, b, x.alvo) && !(x.ms && ANDA.has(x.transicao))) acabar(andam.get(x.alvo));
    for (const x of tr) if (x.ms && ANDA.has(x.transicao)) andar34(x, ms);
  };
  const onde = (r, ms) => {
    const vis = gs.filter((g) => g.r === r && !g.feito && ms >= g.desde), n = vis.length + (!fora.has(r) && P[r] !== undefined && P[r] !== "ausente");
    if (n > 1) erros.push(`${(ms / 1000).toFixed(2)} s ${r}: ${n} bonecos`); // andarilhos visíveis e o desenhado no SVG
    if (vis.length) { const g = vis[0]; let q = g.f[0]; for (const x of g.f) if (g.ini + x.t <= ms) q = x; return [q.x, q.y, "a"]; }
    if (fora.has(r) || !V) return null;
    const p = P[r];
    return p === "ausente" ? null : p === "copa" ? [...V.G.pc(0, SV.lugarCopa(V, r)).slice(0, 2), p] : [...V.G.pe(V.xy[r]).slice(0, 2), p];
  };
  for (let k = 0; k < N * FPS; k++) {
    const ms = Math.round((k * 1000) / FPS), s = ms / 1000; // ms inteiros: o 2.º ciclo dá exactamente o mesmo
    for (const g of gs.filter((g) => !g.feito && g.fim <= ms).sort((a, b) => a.fim - b.fim)) acabar(g);
    if (k % FPS === desvio) { // sondagem: o mesmo caminho do paint() → render()
      const st = F.estadoFluxo(AGORA + ms, ms, 1, {}), t = st.tasks[0] || null, s0 = { ...BASE, G: C.planta(BASE) };
      const ro = (r) => (Object.hasOwn(s0.seats, r ?? "") ? r : "general"), sala = s0.G.A(s0, t, ro);
      const aprs = (SV.aprovacoesDaSala(st.aprovacoes, ["dev"]).dev || []).map(({ fonte, ficheiro, titulo }) => ({ fonte, ficheiro, titulo }));
      render(SV.vista(t, "dev", sala, ro, aprs), ms);
    }
    const fr = Object.fromEntries(DEV10.map((r) => [r, onde(r, ms)])), a = quadros.at(-1);
    quadros.push(fr);
    // CA-3: quem faz a fase sentado à secretária (sem andarilho), a trabalhar e com o sinal (o revisor não tem act: o balão diz o aviso)
    const { fase, ciclo } = F.faseEm(ms);
    for (const r of TRABALHO[fase] || []) {
      const ok = fr[r]?.[2] === "sentado" && V.working.includes(r) && (V.kinds[r] != null || r === "code-reviewer"), c = `${ciclo} ${fase} ${r}`;
      seguidos[c] = ok ? (seguidos[c] || 0) + 1 : 0;
      melhor[c] = Math.max(melhor[c] || 0, seguidos[c]);
    }
    const n = gs.filter((g) => !g.feito && ms >= g.anda).length;
    if (n > 2) erros.push(`${s.toFixed(2)} s: ${n} a andar`);
    if (!a || parado) continue;
    for (const r of DEV10) {
      const [p, q] = [a[r], fr[r]], u = p && q && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
      if (u > SALTO) erros.push(`${s.toFixed(2)} s ${r}: salta ${u} u (${p.slice(0, 2)} → ${q.slice(0, 2)})`);
      else if (!p && q && !porta(q)) erros.push(`${s.toFixed(2)} s ${r}: aparece em ${q.slice(0, 2)} (${q[2]})`);
      else if (p && !q && !porta(p)) erros.push(`${s.toFixed(2)} s ${r}: desaparece de ${p.slice(0, 2)} (${p[2]})`);
    }
  }
  for (let c = 0; c < ciclos; c++) for (const [fase, rs] of Object.entries(TRABALHO)) for (const r of rs)
    if ((melhor[`${c} ${fase} ${r}`] || 0) < 3 * FPS) erros.push(`ciclo ${c + 1} ${fase}: ${r} sentado a trabalhar só ${((melhor[`${c} ${fase} ${r}`] || 0) / FPS).toFixed(2)} s`);
  return { erros, quadros, gs, P };
}

// a sondagem real cai em qualquer ponto do segundo do guião: 0, 7/15 e 14/15 s depois
const RS = [0, 7, 14].map((d) => [d, correr(2, false, d)]), por = F.CICLO_S * FPS, APROVADA = F.FASES.findIndex((f) => f[1] === "aprovada");
const erros = (f) => RS.flatMap(([d, R]) => R.erros.filter(f).map((x) => (d ? `[sondagem +${d}/15 s] ` : "") + x));
const listar = (l) => `${l.length} falhas:\n` + l.slice(0, 40).join("\n");

test("CA-1/CA-2/CA-9/CA-10: 2 ciclos sem saltos (> 8 u em 1/15 s), ≤ 2 a andar, 1 boneco por papel, ninguém aparece nem some fora da porta", () => {
  const e = erros((x) => !x.startsWith("ciclo"));
  assert.deepEqual(e, [], listar(e));
});

test("CA-3: em cada fase de trabalho quem a faz está sentado a trabalhar ≥ 3 s seguidos", () => {
  const e = erros((x) => x.startsWith("ciclo"));
  assert.deepEqual(e, [], listar(e));
});

test("CA-4/CA-5: Pixel e Lupa entram pela porta a andar; o Maestro sai a andar pela porta depois da aprovação", () => {
  for (const [d, R] of RS) {
    for (const r of ["frontend-engineer", "code-reviewer"]) assert.ok(R.gs.some((g) => g.r === r && g.tr === "entrar" && porta([g.f[0].x, g.f[0].y])), `${d} ${r}`);
    const sai = R.gs.filter((g) => g.r === "tech-lead" && g.tr === "sair");
    assert.equal(sai.length, 2, String(d)); // uma vez por ciclo
    for (const g of sai) assert.ok(F.faseEm(g.anda).i >= APROVADA && porta([g.f.at(-1).x, g.f.at(-1).y]), `${d} ${g.anda}`);
  }
});

test("CA-6/CA-7: ciclo ≤ 120 s; sala vazia antes do recomeço e o 2.º ciclo igual ao 1.º", () => {
  assert.ok(F.CICLO_S <= 120, String(F.CICLO_S));
  for (const [d, R] of RS) {
    for (const c of [1, 2]) assert.deepEqual(Object.entries(R.quadros[c * por - 1]).filter(([, p]) => p), [], `${d}: fim do ciclo ${c}`);
    assert.deepEqual(R.quadros.slice(por), R.quadros.slice(0, por), String(d));
  }
});

test("CA-20: parado (reduzir movimento, separador escondido…): nenhum andarilho, só poses finais", () => {
  const p = correr(1, true);
  assert.equal(p.gs.length, 0);
  assert.equal(Object.values(p.P).filter((x) => x !== "ausente").length, 0);
});
