// Planta A+ da 3/4 (Office ADR-036; Lite ADR-028: Dev e genérica, o lead no topo do eixo): pose de costas e peças; import() no
// pronto() do sala_cima.js. px; u = 2 px
import { _g, PAL, MOVEIS, PAST, pinta, rq, centro, portatil, andam } from "./sala_cima.js";
PAST.foraA = ["#1b1c2e", "#b4bccd"]; // «fora» na A+: pastilha escura, texto cinza (≠ ocupado, ≥ 4,5:1)
import { GR, MQ, CH, PL, BB } from "./sala_cenario.js";
import { PENTEADOS, figuraSvg, vivo } from "./sala_arte.js";
// <dados>  (artista-jogos: pose de costas; diretor-arte-jogos: peças e regra)
export const COSTAS = { ecra: { aceso: _g("o{10} oj{8}o*3"), repouso: _g("o{10} oQ{8}o oQQqqqqQQo oQ{8}o"), desligado: _g("o{10} oL{8}o oLLGGGGLLo oL{8}o"),
  ok: _g("o{10} o111111aao o1a11aa11o o11aa1111o") }, base: _g("v{10}"), cod: _g("iii"),
  tronco: _g("..ocCCCCco.. .ocCccccCco. oCCCccccCCCo*3"), costas: _g("..ocCCCCco.. ..cCccccCc..*4"),
  braco: _g("..occ .occc occCC oCCo. .oo.."), cad: _g("..o{8}.. .og{8}o. oGg{8}Go oG{10}o*2 .o{10}.") };
const f = (a, c, w, b = a) => a + c.repeat(w - 2) + b;
Object.assign(GR, { vasoAlto: _g("...1.... ..121.1. .12121.. 1212121. .1221221 12122121 .212212. ..1221.. ...22...*2 .o{6}. .o3333o. .o3553o.*2 ..o55o.. ..oooo.."),
  mesaR: _g(".o{34}. oT{34}o ot{34}o ot{5}aaaat{16}jjjt{6}o ot{5}aLLat{16}jjjt{6}o ot{34}o*3 od{34}o od{16}DDd{16}o oD{34}o o{36} .od.{30}do.*2"),
  bastidorE: _g("o{8} oG{6}o ov{6}o ovLLv2vo ov{6}o oG{6}o ov{6}o ovLLvv2o ov{6}o oG{6}o ovLLv2vo ov{6}o oG{6}o o{8}") });
// tampo da ilha com a calha larga (nomes de frente sobre d/D: «fora» ≥ 4,5:1); tapete pisável (passadeira ≤ 24 com 2 riscas)
export const espinha = (w) => [3, 3, 3, 0, 0, 0, 1, 1, 1, 0, 0, 0, 3, 3, 3].map((k) => f("o", "dDxt"[k], w)),
  tapete = (w, h) => Array.from({ length: h }, (_, j) => (j % (h - 1) ? [...f("3", "5", w)].map((c, i) => (w <= 24 && (i == 2 || i == w - 3) ? "3" : c)).join("") : "3".repeat(w)));
// colunas das ilhas, topo (o lead) e apoio; 1.ª fila, costas = +21, passo entre bandas; porta; coluna da copa
const XL = [16, 48], XR = [112, 144], XJ = 80, XA = 35, YF = 63, DY = 21, BANDA = 94, D0 = [96, 23], xL = 57;
// Dev: [x, y, 1 = costas | 2 = de apoio (+64 u)]; o lead vai para o topo [80, 157] (D-15): se deixa um lugar de ilha, o code-reviewer
// ocupa-o (ilhas sempre cheias) e o revisor que sobra senta-se em [112, 157]
const DEV = { "product-owner": [16, 63], architect: [48, 63], "backend-engineer": [16, 84, 1], "frontend-engineer": [48, 84, 1], "tech-lead": [112, 63],
  "devops-engineer": [144, 63], "test-engineer": [112, 84, 1], "infra-engineer": [144, 84, 1], "code-reviewer": [112, 157],
  "security-reviewer": [144, 157], ajudante: [80, 178, 2], general: [35, 178, 2] };
const devT = (lead, T = { ...DEV }) => { if (!T[lead]) return T;
  const s = T[lead][1] < 157 ? ((T["code-reviewer"] = T[lead]), "security-reviewer") : ["code-reviewer", "security-reviewer"].find((r) => r != lead);
  T[s] = [112, 157]; T[lead] = [XJ, 157]; return T; };
export const APOIO = [["tap2", 109, 186], ["mesa", 114, 183], ["banco", 100, 185], ["banco", 136, 185], ["vasoAlto", 148, 182], ["vasoAlto", 3, 184]],
  REUNIAO = [["tv", 19, 23], ["tapete", 8, 48, 46, 44], ["mesaR", 13, 62], ["banco", 18, 54], ["banco", 36, 54], ["banco", 18, 78], ["banco", 36, 78], ["vasoAlto", 1, 86]],
  CANTO = [["tap2", 115, 151], ["mesa", 120, 148], ["banco", 105, 150], ["banco", 143, 150]], ARQUIVO = [["armario", 147, 132], ["vasoAlto", 135, 130], ["planta", 104, 160]];
// genérica: ilha do lead e depois a outra, de frente primeiro
const ILHA = [[XR[0]], [XR[1]], [XR[0], 1], [XR[1], 1], [XL[1]], [XL[0]], [XL[1], 1], [XL[0], 1]];
const PISA = new Set(["tapete", "tap2", "tapD"]);
const TONS = { dev: { h: "#52577a", H: "#4b5070" }, generica: { w: "#b9c2c9", W: "#a3adb6", B: "#55606a", f: "#625e5b", F: "#585451", h: "#5c5855", H: "#504c49",
  z: "#a8a59c", Z: "#99968d", x: "#6b6860" } };
// .am das peças e LED do bastidor estreito
const AM = { maquina: MQ(0, 0).slice(4), bebedouro: BB(0, 0).slice(4), planta: PL(0, 0, 7, 1.9).slice(4),
  bastidorE: [["i", 5, 3, "luz", 2.6, .4, 1], ["j", 6, 7, "luz", 3.4, 1.9, 1], ["i", 5, 10, "luz", 4.6, 2.7, 1]] };
// </dados>

// ---- regra (pura): desenho, papéis com lugar, lead → { desenho, h, copa, rota, mesas: [{ papel, x, y, dir, apoio }], pecas }
const F = (x, y, papel, o) => ({ x, y, dir: "b", papel, ...o }), C = (x, y, papel, o) => ({ x, y, dir: "c", papel, ...o });
export function plantaA(d, papeis = [], lead) {
  let mesas, yb = YF + BANDA, B = 1, N, tras, T = d == "dev" && devT(lead), pecas = [["tapete", 69, 40, 22, 62], ["vasoAlto", 1, 18], ["vasoAlto", 151, 110]];
  if (T && papeis.every((r) => T[r])) {
    mesas = papeis.map((r, _, __, [x, y, k] = T[r]) => (k ? C : F)(x, y, r, k > 1 && { apoio: 1 }));
    tras = mesas.some((m) => m.apoio);
    pecas.push(["bastidorE", 151, 17], ["planta", 1, 111], ["cand", 154, 59], ["armario", 147, 132]);
  } else { // N ≤ 20 (sem o lead, que fica no topo): 1 banda até 12; os 2 últimos de cada banda de apoio
    const ps = papeis.filter((r) => r != lead).slice(0, 20), sl = [];
    N = ps.length; B = N > 12 ? 2 : 1; yb = YF + BANDA * B; tras = N - 8 * B > 2;
    for (let b = 0; b < B; b++) for (const [x, c] of ILHA) sl.push(c ? C(x, YF + BANDA * b + DY) : F(x, YF + BANDA * b));
    sl.push(F(XR[0], yb), F(XR[1], yb), C(XJ, yb + DY, 0, { apoio: 1 }), C(XA, yb + DY, 0, { apoio: 1 }));
    mesas = [...ps.map((r, i) => ({ ...sl[i], papel: r })), F(XJ, yb, lead)];
    // blocos vazios: reunião (N ≤ 4), canto pequeno (≤ 6), arquivo (≤ 8)
    if (B < 2) pecas.push(...(N <= 4 ? REUNIAO : []), ...(N <= 6 ? CANTO : []), ...(N <= 8 ? ARQUIVO : []));
    else pecas.push(["tapete", 69, 134, 22, 62], ["vasoAlto", 151, 204]);
  }
  if (tras) pecas.push(...APOIO.map(([k, x, y]) => [k, x, y + yb - 157]));
  // espinha só nas colunas com alguém de frente e de costas
  const g = {};
  for (const m of mesas) { const yf = m.dir == "c" ? m.y - DY : m.y, k = (m.x < 64 ? "e" : m.x < 100 ? "j" : "d") + yf; ((g[k] ||= { yf, x: {} }).x[m.x] ||= new Set()).add(m.dir); }
  for (const v of Object.values(g)) { const xs = Object.keys(v.x).map(Number).filter((x) => v.x[x].size > 1), a = Math.min(...xs);
    if (xs.length) pecas.unshift(["espinha", a - 10, v.yf + 1, Math.max(...xs) - a + 20]); }
  const yc = yb - 22;
  return { desenho: d, h: 2 * (yb + 18 + (tras ? 32 : 0)), mesas, pecas, rota: { xE: XJ, y0: 35, yT: yb - 28 },
    copa: { x: 0, y: yc, w: 46, h: 37, s: [2, yc + 8], n: 4, yW: yc + 23, sol: [["maquina", 1, yc - 12], ["frig", 1, yc - 4], ["ilha", 11, yc + 25], ["bebedouro", 1, yc + 23], ["tapD", 2, yc + 16]] } };
}
// ---- percursos (pés, H/V, px): de frente de cima, de costas de baixo pelo lado do eixo (sem atravessar a cadeira), de apoio de lado
const linha = (m) => (m.dir == "c" ? m.y + 45 : m.y - 28), pe = (m) => [m.x, m.dir == "c" ? m.y + 16 : m.y - 2], lado = (m) => m.x + (m.dir == "c" && !m.apoio ? (m.x < XL[1] ? 10 : m.x < XJ ? 12 : m.x > XR[0] ? -10 : -12) : 0),
  sem = (l) => l.filter((p, i) => !i || p + "" != l[i - 1]);
export function ent(P, m) {
  const [x, y] = pe(m), { xE, y0, yT } = P.rota, yl = m.apoio ? yT : linha(m), ini = [D0, [D0[0], y0], ...(yl == y0 ? [] : [[xE, y0], [xE, yl]])];
  return sem(m.apoio ? [...ini, [xL, yT], [xL, y], [x, y]] : [...ini, [lado(m), yl], [lado(m), y], [x, y]]);
}
// lugar → sofá i (o 1.º no 2.º lugar: o 1.º fica sob a máquina); porta → sofá
const sofa = ({ copa: c }, i) => [c.s[0] + 6 + 10 * ((i + 1) % c.n), c.s[1] + 10];
export function irCopa(P, m, i = 0) {
  const [x, y] = pe(m), yl = linha(m), [px, py] = sofa(P, i), { xE, yT } = P.rota, { yW } = P.copa, w = [[xL, yT], [xL, yW], [px, yW], [px, py]];
  return sem(m.apoio ? [[x, y], [xL, y], ...w.slice(1)] : [[x, y], [lado(m), y], [lado(m), yl], ...(yl == yT ? [] : [[xE, yl], [xE, yT]]), ...w]);
}
export const saida = (P, i, { xE, y0, yT } = P.rota, [px, py] = sofa(P, i), { yW } = P.copa) => sem([D0, [D0[0], y0], [xE, y0], [xE, yT], [xL, yT], [xL, yW], [px, yW], [px, py]]);

// ---- cenário no formato do CENA: [k, x, y, pés (0: chão), ...am]; grelhas paramétricas no GR; kit da copa de trás para a frente
const reg = (k, g) => (GR[k] ||= g(), k);
export function cena(P) {
  let c = P.copa, u = 0, p = [...P.pecas, ...c.sol].map(([k, x, y, w, h], i) => {
    const g = k == "espinha" ? reg("espinha" + w, () => espinha(w)) : k == "tapete" ? reg("tapete" + w + "x" + h, () => tapete(w, h)) : k,
      q = PISA.has(k) ? 0 : k == "espinha" ? y + 3 : y + GR[g].length;
    return [g, x, y, i < P.pecas.length || !q ? q : (u = u > q ? u : q), ...(AM[k] || [])]; });
  return { meia: [0, c.y, 46], som: p.filter((q) => q[3] && !q[0].startsWith("espinha")).map(([k, x, y]) => [x, y + GR[k].length, GR[k][0].length]),
    p: [...p, ...P.desenho == "dev" ? [["quadroB", 64, 3, 0], CH(118, 153, 162)] : [["placa", 63, 5, 0]], CH(16, c.y + 26, c.y + c.h)] };
}

// ---- lugar de costas (POSE.md): typing nas .sv-ta/.sv-tb, cabeça na .ev-r/.cab; realce (espetado: 1 linha; boné: C)
const esp = (g) => g.map((l) => [...l].reverse().join(""));
function costasH(E, r, a, p, feito, t, pen, cx, cy) {
  const e = portatil(p, a, feito), T = (g, x, y) => pinta(g, x, y, t), Pc = PENTEADOS[pen].c, cab = T(Pc.slice(0, 7).map((l, i) => i < (pen == "espetado" ? 1 : 2) ? l.replace(/o/g, pen == "bone" ? "C" : "l") : l), cx - 6, cy - 3), pt = T(COSTAS.ecra[e], cx - 5, cy - 7),
    cad = pinta(COSTAS.cad, cx - 6, cy + 8);
  let s = pinta(MOVEIS.sec, cx - 10, cy - 5) + (e == "ok" && feito > 1 ? `<g class="ok-novo">${pt}</g>` : pt) + pinta(COSTAS.base, cx - 5, cy - 3);
  if (p == "de-pe" || p == "mao-no-ar") return s + cad + `<g class="fig">${figuraSvg(t, pen, p == "de-pe" ? "pe" : "mao", "c", cx - 8, cy - 8, false, !!E.sv)}</g>`;
  if (p == "sentado" || p == "palmas") s += `<g class="${a ? "work" : "idle"}">${T(COSTAS[a ? "costas" : "tronco"], cx - 6, cy + 4) + T(Pc.slice(7, 9).map((l) => l.replace(/[^hHk]/g, ".")), cx - 6, cy + 4)}`
    + `${E.sv ? `<g class="${a ? "cab" : "ev-r"}"${vivo(cx - 8, cy - 7)}>${cab}</g>` : a ? `<g class="cab">${cab}</g>` : cab}</g>`
    + (a ? `<g class="${E.sv ? E.sv.gesto(r) : ""}">${[0, 1].map((i) => `<g class="sv-t${"ab"[i]}">${T(i ? esp(COSTAS.braco) : COSTAS.braco, cx + (i ? 4 : -9), cy + 4)}`
      + `${e == "aceso" ? T(COSTAS.cod, cx + (i ? 1 : -3), cy - 4 - i) : ""}</g>`).join("")}</g>`
      : p == "palmas" ? [0, 4].map((d, i) => `<g class="sv-${"ab"[i]}">${T(COSTAS.braco, cx - 9, cy + d) + T(esp(COSTAS.braco), cx + 4, cy + d)}</g>`).join("") : ""); // palmas: braços em cima/em baixo
  return s + cad;
}

// ---- a sala com a planta A+: seats (u), h, X (sala_cima.js), G (copa e andar), C (cenário); opcionais só se a tarefa os chamou
export function sala34(s, t, ro = (r) => r) {
  const us = new Set([t?.lead?.role, ...(t?.working || []), ...(t?.agents || []).map((a) => a.role)].filter(Boolean).map(ro)),
    ks = Object.keys(s.seats).filter((r) => !s.optional?.includes(r) || us.has(r)), P = plantaA(s.desenho, ks, s.lead), seats = Object.create(null), L = {}, c = new Set(),
    pc = P.copa, tn = TONS[s.desenho], u = (l) => l.map(([x, y]) => [2 * x, 2 * y]), M = (q) => L[centro(q)], K = (x, y) => L[[x, y]]?.dir == "c";
  for (const m of P.mesas) { seats[m.papel] = [2 * m.x - 5, 2 * m.y - 9]; L[[m.x, m.y]] = m; m.dir == "c" && c.add(m.papel); }
  for (const r of ks) seats[r] ||= seats.general || seats[P.mesas.at(-2).papel]; // > 20: partilham o lugar do Biscate (ou o 20.º), como na frente
  // caixas dos sinais (px): de frente balão e «!» em cy − 23/−25 em todas as filas; de costas as do POSE.md, «!» por baixo do balão
  const Q = { faixa: (x, y, k = K(x, y)) => [x - 11, y + (k ? 15 : 4), x + 11, y + (k ? 20 : 9)], preso: (x, y, k = K(x, y)) => [x - 11, y + (k ? 20 : 9), x + 11, y + (k ? 25 : 14)],
    balao: (x, y, v = y - (K(x, y) ? 7 : 23)) => [x + 6, v, x + 15, v + 9], excl: (x, y) => (K(x, y) ? [x + 8, y + 3, x + 15, y + 12] : [x - 15, y - 25, x - 8, y - 16]),
    v: (x, y, cheio, ok, k = K(x, y)) => (cheio ? rq(x - 11, y - (k ? 9 : 27), 22, k ? 24 : 33) : ok ? (k ? rq(x - 5, y - 7, 10, 4) : rq(x - 4, y - 5, 8, 6)) : "") };
  // alcatifa por ilha e bancada, sem os de apoio
  const alc = (T = { ...PAL, ...tn }, g = {}, a = "", b = "") => {
    for (const m of P.mesas) if (!m.apoio) { const yf = m.dir == "c" ? m.y - DY : m.y, q = (g[(m.x < 64) + "" + yf] ||= { yf, x: [], c: 0 }); q.x.push(m.x); q.c ||= m.dir == "c"; }
    for (const { yf, x, c } of Object.values(g)) { const x0 = Math.max(1, Math.min(...x) - 14), w = Math.min(159, Math.max(...x) + 14) - x0, h = c ? 49 : 26;
      a += rq(x0, yf - 14, w, h); b += rq(x0, yf - 14, w, 1) + rq(x0, yf + h - 15, w, 1); }
    return `<path fill="${T.h}" d="${a}"/><path fill="${T.H}" d="${b}"/>`; };
  return { ...s, seats, h: P.h, porta: 46, P, C: cena(P), k: P.mesas.map((m) => m.x + "," + m.y).join(),
    X: { fora: "foraA", tons: tn, chao: [pc.x, pc.y, pc.w, pc.h], Y: 999, B: Q, c, k: costasH, fundo: () => alc() },
    G: { s: u([pc.s])[0], n: pc.n, andam, t: PAL, ce: (q) => u(ent(P, M(q))), cc: (q, i) => u(irCopa(P, M(q), i)), sc: (i) => u(saida(P, i)),
      pe: (q) => { const m = M(q), p = u([pe(m)])[0]; return m.dir == "c" ? [...p, "c"] : p; }, // "c": senta-se de costas
      pc: (_, i) => u([sofa(P, i)])[0], rc: (q) => { const [x, y] = centro(q); return [`M0 0h320v${P.h}H0z${rq(2 * x - 20, 2 * y - 10, 40, 20)}`, K(x, y) ? -1 : 2 * y + 10]; }, // de costas: chega por baixo, à frente
      ex: (x, y) => { const [cx, cy] = centro([x, y]), [a, b] = Q.excl(cx, cy); return `<rect x="${2 * cx - 21}" y="${2 * cy - 11}" width="42" height="18" fill="none" stroke="#ffb74d" stroke-width="2"/><g transform="scale(2)">${pinta(MOVEIS.excl, a, b)}</g>`; } } };
}
