// Cenário da 3/4 (Office ADR-035; Lite ADR-028: só Dev e genérica): grelhas da copa e dos adereços, ambiente .am (só CSS) e o
// relógio; import() no pronto() do sala_cima.js. As peças vêm da planta A+ (sala.C, sala_planta.js), sem vagas
import { _g, PAL, pinta, rq, centro, esc } from "./sala_cima.js";
// <dados>  (diretor-arte-jogos; px de sprite)
export const PC = { ...PAL, 3: "#c27c56", 5: "#8d4f3a", R: "#8e244d", K: "#f48fb1", E: "#2b3a4b" };
export const GR = {
  sofa: _g(".o{40}. or{40}o oq{40}o oq{9}Qq{9}Qq{9}Qq{9}Qo*3 oQ{40}o om{9}Mm{9}Mm{9}Mm{9}Mo*3 oM{40}o o{42}"),
  sofaB: _g("oooo.{36}oooo orro.{36}orro*3 oqqo.{36}oqqo*3 oQQo.{36}oQQo oooo.{36}oooo"),
  maquina: _g(".o{7}. ol{7}o ol{6}Lo oL{6}go oLiiLALgo oL{6}go oGvvovvgo oGvaavvgo*2 oL{6}go o{9}"),
  chavena: _g("aaaa. aaaal .aa.."),
  frig: _g("o{11} oT{9}o ot{9}o o{11} oa{8}lo oaGGa{5}lo oa{8}lo*2 oLlLlLlLlLo o{11}"),
  ilha: _g("o{34} oT{23}y1KT{6}o oT{22}l{5}T{5}o oT{23}LLLT{6}o ot{32}o od{10}Dd{10}Dd{10}o*4 oD{32}o o{34}"),
  mesa: _g(".o{12}. oT{12}o oTTaaaTTT22TTo ot{12}o o{14} .od.{8}do.*2"),
  planta: _g(".{10} .{8}1. .12121212. 1212112121 .12122121. ..121221.. ...1221... ..oooooo.. ..oddddo.. ...oooo..."),
  folhas: _g("..1..1 1.12.1"), vap: _g("a a"), i: ["i"], j: ["j"], a: ["a"],
  tapD: _g("3{42} 35{40}3*6 3{42}"),
  quadroB: _g("o{23} oa{21}o oaqqqqa{11}2222ao oaqaaqL{11}2aa2ao oaqqqqa{5}La{5}2222ao oa{10}La{10}o oa{8}R{5}a{8}o oa{8}RaaaRa{8}o oa{8}R{5}a{8}o oa{21}o*2 oL{15}qLL2LLo o{23}"),
  bebedouro: _g("..oooo.. .ojjjjo. .ojaajo. .ojjjjo.*2 o{8} oaaaaaLo*2 oalvvaLo oaaaaaLo ol{5}Lo*2 oL{6}o o{8}"),
  placa: _g("o{25} oy{23}o ov{23}o*5"),
  armario: _g("o{12} oT{10}o oqq22RRaaqqo*4 ot{10}o oRRaaqq22aao*4 ot{10}o oD{10}o o{12}"),
  tap2: _g("3{24} 35{22}3*6 3{24}"),
  tv: _g("o{24} ov{22}o ovR{9}v{12}o ovvK{7}v{13}o ovvvq{5}v{6}Kvvvjvvvo ov{4}jjjv{7}Kvvvjvivo ov{5}iv{6}RvKvvvjvivo ov{12}RvKvqvjvivo*3 ov{11}L{11}o o{24} .{10}oGGo.{10}*2 .{6}oG{10}o.{6} .{6}o{12}.{6}"),
  cand: _g(".ooo. oGGGo*2 o{5} ..o..*12 .ooo. o{5}"),
  banco: _g(".o{6}. oL{6}o oG{6}o .o{6}. ..o..o..*3"),
  relogio: _g(".l{13}. Lv{13}L*5 .L{13}.") };
// p: [k, x, y, pe (0: #fundo), ...am [g, dx, dy, n, t, d, passos, c?]]; meia [x, y, w]; som [[x, y, w]]
export const MQ = (x, y) => ["maquina", x, y, 62, ["i", 2, 4, "luz", 5, 1.2, 1]],
  CH = (x, y, pe) => ["chavena", x, y, pe, ["vap", 0, -2, "sobe", 4.2, .3, 4], ["vap", 2, -3, "sobe", 4.2, 2.4, 4]],
  PL = (x, y, t, d) => ["planta", x, y, y + 10, ["folhas", 1, 0, "abana", t, d, 1, "p"]];
const BB = (x, y, pe) => ["bebedouro", x, y, pe, ["a", 3, 4, "sobe", 9, 2.5, 4]];
export { BB };
// REL [x, y]
export const REL = { dev: [36, 11], generica: [35, 11] };
// </dados>

// ---- código. X = desenho do sala_cima.js (tons, chao); G = planta() (s, n); sala.C = cenário da planta A+
const C = (s) => s.C, sec = ([x, y]) => rq(x - 9, y + 5, 18, 1);
const peca = ([k, x, y, , ...a]) => pinta(GR[k], x, y, PC) + a.map(([g, i, j, n, t, d, s, c]) =>
  `<g class="am${c ? " am-" + c : ""}" style="--n:am-${n};--t:${t}s;--d:-${d}s;--s:${s}">${pinta(GR[g], x + i, y + j, PC)}</g>`).join("");
export function fundo(sala, G, X) {
  const c = C(sala), T = { ...PAL, ...X.tons }, [sx, sy] = G.s.map((v) => v / 2), n = G.n, P = (t, d) => (d ? `<path fill="${T[t]}" d="${d}"/>` : "");
  const [x, y, w] = c.meia;
  return `<path class="am am-j" fill="${PAL.a}" opacity=".08" style="--n:am-luz;--t:12s;--d:-5s;--s:4;--o:.05" d="M6 48h22l4 10h-22z"/>`
    + P("w", rq(x, y, w, 2)) + P("W", rq(x, y + 2, w, 3)) + P("F", rq(x, y + 5, w, 1))
    + c.p.filter((q) => !q[3]).map(peca).join("") + (sala.desenho == "generica" ? placa(String(sala.name ?? "")) : "")
    + P("x", rq(sx, sy + 10, 10 * n + 4, 1) + rq(sx + 2, sy + 11, 10 * n + 1, 1))
    + P("F", c.som.map(([x, y, w]) => rq(x, y, w, 1)).join("") + Object.keys(sala.seats).filter((r) => !sala.optional?.includes(r)).map((r) => sec(centro(sala.seats[r]))).join(""));
}
const tx = (x, y, t, a = "") => `<text x="${x}" y="${y}" text-anchor="middle" font-size="4" font-weight="600" font-family="system-ui,sans-serif" fill="#eef1f6"${a}>${t}</text>`,
  placa = (n, L = [...n].length) => tx(75.5, 11.4, esc(L > 16 ? [...n].slice(0, 15).join("") + "…" : n), L > 8 ? ' textLength="21" lengthAdjust="spacingAndGlyphs"' : ""),
  F = (X, d) => `<path fill="${{ ...PAL, ...X.tons }.F}" d="${sec(d)}"/>`;
export const sl = (sala, r, X) => (sala.optional?.includes(r) ? F(X, centro(sala.seats[r])) : "");
// #ordem: relógio (hora = hA() no fuso, do index.html; muda ao minuto) < encosto < ocupantes 62,2 < braços < 62,5
export function itens(sala, G, hora = "") {
  const [sx, sy] = G.s.map((v) => v / 2), n = G.n, [x, y] = REL[sala.desenho],
    sf = (k, a, [i, j] = a ? [0, -2] : [-1, 1]) => pinta(GR[k].map((l) => (a ? l.slice(0, 10 * n + 1) + l.at(-1) : l.slice(0, 10 * n) + l.slice(-4))), sx + i, sy + j);
  return [{ k: "relogio", y: 21, html: pinta(GR.relogio, x, y, PC) + tx(x + 7.5, y + 5.4, esc(hora)) },
    { k: "sofa", y: Math.min(sy + 10, 62.1), html: sf("sofa", 1) }, { k: "sofaB", y: Math.min(sy + 11, 62.3), html: sf("sofaB") },
    ...C(sala).p.flatMap((q, i) => (q[3] ? [{ k: "n" + i, y: q[3], html: peca(q) }] : []))];
}
export function caixas(sala) {
  const p = C(sala).p.filter((q) => q[3]).map(([k, x, y, pe]) => [k, [x, y, x + GR[k][0].length, y + GR[k].length], pe]);
  return { mob: p.filter((q) => q[0] != "maquina"), maquina: p.find((q) => q[0] == "maquina")?.[1] || null };
}

// ---- placas e camisolas (Lite ADR-028, D-4). Placa ≤ 8 glifos: por extenso, «I. Apelido», «Primeiro I.»; um id comprido fica com
// 7 + «…» (com número no fim: o início + «…» + o número), nunca acaba em «-»; rotulos() desempata quem lá está (início + «…» + fim)
const g8 = (n) => [...n], sd = (x) => x.replace(/-+$/, "");
export const rotulo = (n) => { n = String(n ?? ""); const w = n.trim().split(/\s+/), g = g8(n);
  if (g.length <= 8) return n;
  if (w.length < 2) { const m = n.match(/^(.+?)[-_]?(\d{1,6})$/), k = m ? m[2] : ""; return sd(g8(m ? m[1] : n).slice(0, 7 - k.length).join("")) + "…" + k; }
  const a = g8(w[0])[0] + ". " + w.at(-1), b = w[0] + " " + g8(w.at(-1))[0] + ".";
  return g8(a).length <= 8 ? a : g8(b).slice(0, 8).join(""); };
export const rotulos = (ns) => { const m = new Map(ns.map((n) => [n, rotulo(n)])), v = [...m.values()];
  for (const [n, r] of m) if (v.filter((x) => x == r).length > 1) for (let k = 4, g = g8(n); k > 1; k--) {
    const t = sd(g.slice(0, k).join("")) + "…" + g.slice(k - 7).join("");
    if (!v.includes(t)) { m.set(n, t); v.push(t); break; } }
  return m; };
// ficha de um agente com secretária própria fora do ROLES: placa = o id, «Avulso», camisola da PAL8 pelo id (sem o âmbar dos avisos,
// o verde do ✓ nem o vermelho do CI; a já usada por outro avulso da sala passa à seguinte livre). Só na 3/4: o rl() não muda
export const PAL8 = ["#5c6bc0", "#29b6f6", "#7e57c2", "#bcaaa4", "#ab47bc", "#ec407a", "#b0bec5", "#00838f"];
const avulso = (r, roles, sala) => !!sala?.seats && Object.hasOwn(sala.seats, r) && !Object.hasOwn(roles, r) && r !== sala.lead;
const camisola = (r, roles, sala, u = new Set()) => { for (const q of Object.keys(sala.seats)) if (avulso(q, roles, sala)) {
  let i = g8(q).reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 5381) % 8, k = 0;
  while (u.has(i) && k++ < 8) i = (i + 1) % 8;
  if (q === r) return PAL8[i]; u.add(i); } };
export const ficha = (r, rl, roles, sala) => (avulso(r, roles, sala)
  ? { ...roles.general, name: r, short: "Avulso", full: "Agente genérico (Biscate)", shirt: camisola(r, roles, sala) } : rl(r, sala));
// cores da figura: as de hoje (cor0 = cor() do index.html), com a camisola da ficha nos avulsos
export const corDe = (r, cor0, roles, sala) => (avulso(r, roles, sala) ? { ...cor0(r), c: camisola(r, roles, sala) } : cor0(r));
