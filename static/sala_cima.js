// Salas em vista de cima 3/4 (Office ADR-033/034; Lite ADR-028: só Dev e genérica): mobília montada uma vez, figuras e sinais
// por cima. Arte original da squad.
// <dados>  (artista-jogos; o resto do ficheiro é do frontend-engineer)
// 1 carácter = 1 px, «.» = vazio. _g: linhas separadas por espaço, «c{n}» = n vezes c, «linha*n» = n linhas iguais
export const _g = (s) => s.split(" ").flatMap((l) => { const [a, n] = l.split("*"); return Array(+n || 1).fill(a.replace(/(.)\{(\d+)\}/g, (_, c, k) => c.repeat(k))); });
// paleta da mobília e dos sinais (as figuras: { ...tons(), ...PAL })
export const PAL = { 1: "#4c9a63", 2: "#2f6e48", 4: "#d2473f", o: "#1b1c2e", e: "#1b1c2e", p: "#8ea0cf", P: "#6c7fb0", a: "#eef1f6", b: "#eef1f6",
  w: "#d9d0be", W: "#c2b8a3", B: "#6b5548", v: "#2a2d3e", f: "#5b607f", F: "#52577a", z: "#8b9aa6", Z: "#7c8b98", t: "#b07a46", T: "#c98f52", d: "#875a30", D: "#5f3b1c",
  g: "#5b607f", G: "#3e435b", l: "#b4bccd", L: "#8791aa", i: "#7df0a4", j: "#8fd3ff", y: "#ffd866", A: "#ffb74d", n: "#875a30", N: "#5f3b1c", q: "#4a5bb5", Q: "#35418a", r: "#6b7cd6", x: "#5f6c78", m: "#262d66", M: "#262d66" };
// pt* = portátil 8×6 visto de trás (ptOk com ✓); candeeiro apagado: y → G
export const MOVEIS = { sec: _g("oT{18}o ot{18}o*5 od{18}o oddddddDDDDDDddddddo oD{18}o oDoG{14}oDo"),
  ptOn: _g("vGvGGvGv v{8} o{8} ojjjjjjo ojjiijjo o{8}"),
  ptRep: _g("vGvGGvGv v{8} o{8} oQQQQQQo oQQqqQQo o{8}"),
  ptOff: _g("vGvGGvGv v{8} o{8} oLLLLLLo oLLGGLLo o{8}"),
  ptOk: _g("o{8} o11111ao oa111a1o o1a1a11o o11a111o o{8}"),
  cad: _g("..o{8}.. .oG{8}o. oG{10}o oGg{8}Go oG{10}o*3"),
  porta: _g("o{14} on{12}o onN{10}no onNn{8}Nno*6 onN{10}no on{12}o on{9}yyno on{12}o onN{10}no onNn{8}Nno*3 onN{10}no on{12}o"),
  capacho: _g(".G{10}. GgGgGgGgGgGg"),
  ci: _g(".ooooo. o44444o o4a4a4o o44a44o o4a4a4o o44444o .ooooo."),
  ciOk: _g(".ooooo. o11111o o1111ao oa11a1o o1aa11o o11111o .ooooo."),
  candeeiro: _g("..o.. .oyo. oyyyo ooooo"),
  janela: _g("o{18} oaajjjjjjoj{7}o oaj{7}ojjjjjjao oj{7}aojjjjjaao ojjjjjjaaojjjjaaao ojjjjjaaaojjjaaaao ojjjjaaaaojjaaaaao o{18} oW{16}o"),
  balao: _g(".o{7}. ol{7}o*5 .ooloooo. ..olo.... ...o....."),
  excl: _g(".ooooo. oAAAAAo oAAoAAo*3 oAAAAAo oAAoAAo oAAAAAo .ooooo."),
  z: _g("....ooooo ....oaaao ....ooaoo oooooaaao oaaaaoooo oooaoo... ooaooo... oaaaao... oooooo...") };
export const PT = { aceso: "ptOn", repouso: "ptRep", ok: "ptOk", desligado: "ptOff" };
// ícones 5×5 em (2, 2) do balão, por act.kind (o resto: generico)
export const ICO = { terminal: _g("o.... .o... o.... ..... .oooo"), editar: _g("...oo ..oo. .oo.. oo... o...."), ler: _g(".ooo. oaoao .ooo. .....*2"), testes: _g("....o ...o. o.o.. .o... ....."), generico: _g("..... o.o.o .....*3") };
// lugar 20×31 (canto em cx − 10, cy − 26): [coluna, linha] de cada peça
export const LUGAR = { cad: [4, 14], cab: [4, 8], tronco: [4, 17], sec: [0, 21], pt: [6, 21], mao: 20 };
// sentados: tronco 12×n; bracos 20×n por cima, desde a linha «de»; typing: MAO nas colunas «maos»; palmas A/B
export const SENTADO = { typing: { tronco: _g(".ocCccccCco. .oCCccccCCo.*2 ..oCCccCCo.."), maos: [7,11] },
  parado: { tronco: _g(".ocCccccCco. oCCCccccCCCo"), de: 19, bracos: _g("...oCCoccccccoCCo... ..oCCo.occcco.oCCo.. .oCCo.{10}oCCo. .osso.{10}osso.*2 ..oo.{12}oo..") },
  palmas: { tronco: _g(".ocCccccCco. ocCssCCssCco ocCssoossCco .ooCccccCoo."), de: 12, bracos: _g("..y.{14}y.. ...y.{12}y... *2 .yy.{14}yy.") },
  palmasB: { tronco: _g(".ocCccccCco. ocssCCCCssco ocssCccCssco .ooCccccCoo.") } };
export const MAO = ["CC", "ss", "ss"]; // mão com o punho por cima
// quadro de fases 28×9: célula da fase i em (2 + 5i, 4), por estado do phases()
export const QUADRO = { fundo: _g("o{28} oa{26}o oaL{10}a{15}o oa{26}o*5 o{28}"), done: _g("1111*3"), now: _g("jjjj jaaj jjjj"), bad: _g("4444 4aa4 4444"), "": _g("LLLL LaaL LLLL") };
// cantos em px; HALO do candeeiro = [dx, dy, w, h, opacidade] em «a»; VEU da sala apagada
export const POS = { janela: [7, 4], quadro: [34, 2], candeeiros: [[27, 5], [146, 5]], porta: [89, 3], capacho: [90, 22] };
export const HALO = [[-1, 4, 7, 1, .5], [-2, 5, 9, 2, .3]], VEU = ["#0d0f15", .5];
// pastilhas 22×5 (CI 30×5): [fundo, letra]; o escuro a .88; peso 600 («fora»: foraA, da planta A+)
export const PAST = { "": ["#1b1c2e", "#fff"], ok: ["#1b1c2e", "#9be7b0"], amb: ["#ffb74d", "#1b1c2e"], ci: ["#d2473f", "#fff"], bom: ["#2f6e48", "#fff"] };
// parede, chão e mosaico [x, y, w, h] (a copa e as sombras dela: sala_cenario.js)
export const FUNDO = (H, [cx, cy, cw, ch]) => {
  const r = (x, y, w, h) => `M${x} ${y}h${w}v${h}h-${w}z`, R = (y, h) => r(0, y, 160, h); let p = "", j = "", l = "";
  for (let y = 23; y < H - 3; y++) for (let x = 0; x < 160; x++) if ((x * 37 + y * 101) % 173 === 0) p += r(x, y, 2, 1);
  for (let x = 5; x < 160; x += 23) j += r(x, 14 + (x % 3), 3, 1);
  for (let y = cy; y < cy + ch; y += 7) for (let x = cx + (y - cy) % 14 - 1; x < cx + cw; x += 14) { const a = Math.max(cx, x); l += r(a, y, Math.min(cx + cw, x + 7) - a, Math.min(7, cy + ch - y)); }
  return [["v", R(0, 2)], ["w", R(2, 16)], ["W", j + R(17, 1)], ["B", R(18, 3)], ["o", R(21, 1)], ["f", R(22, H - 25)],
    ["F", p + R(22, 1) + r(cx, cy - 1, cw + 1, 1) + r(cx + cw, cy, 1, ch)], ["z", r(cx, cy, cw, ch)], ["Z", l], ["v", R(H - 3, 3)]];
};
// </dados>

// ---- código (frontend-engineer). px = grelha 160×h/2 (camadas a scale(2)); u = viewBox 320×h (sala_vida.js, office.yaml)
import { PENTEADOS, penteadoDe, tons, figuraSvg, paths, vivo, olhosSvg } from "./sala_arte.js";
import { vista, parar } from "./sala_vida.js";

const NS = "http://www.w3.org/2000/svg", VAZIO = ["ausente", "fora", "copa"], DE_PE = ["mao-no-ar", "de-pe"];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const des = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (_, c) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" })[c]); // aria já escapado
export const pinta = (g, x, y, t = PAL) => paths(g, t, x, y);
export const rq = (x, y, w, h) => `M${x} ${y}h${w}v${h}h-${w}z`;
// centro da secretária (px) do lugar do office.yaml (u)
export const centro = ([x, y]) => [(x + 5) >> 1, (y + 9) >> 1];
// portátil: aceso em quem escreve; ok = já entregou; repouso = no lugar; desligado = ninguém
export const portatil = (p, activo, feito) => (activo && p === "sentado" ? "aceso" : feito ? "ok" : p === "sentado" || p === "palmas" || DE_PE.includes(p) ? "repouso" : "desligado");

// ---- planta por squad (Lite ADR-028, D-1…D-4): sem «salas:» nem «papeis:» na config, a planta sai do lead (os 10 lugares fixos
// da Dev → «dev», o resto → «generica»); puras
const obj = (o = {}) => Object.assign(Object.create(null), o); // sem protótipo: um agente «constructor» não herda nada
// lugares fixos da Dev (as chaves do SEATS do index.html menos o Ajudante e o Biscate)
export const DEV = ["product-owner", "architect", "tech-lead", "devops-engineer", "infra-engineer", "backend-engineer", "frontend-engineer",
  "test-engineer", "code-reviewer", "security-reviewer"];
export const desenhoDe = (lead) => (DEV.includes(lead) ? "dev" : "generica");
// secretária própria na genérica (D-3): papel do ROLES, o lead ou um id de agente das squads do Lite (minúsculas, ADR-017) que
// não seja tipo interno do Claude Code; o resto (Explore, Plan, general-purpose…) vai para o «Biscate» (general), como hoje
const INTERNOS = ["general-purpose", "statusline-setup", "output-style-setup", "claude-code-guide"];
export const proprio = (id, roles = {}, lead) => typeof id === "string" && (Object.hasOwn(roles, id) || id === lead
  || (/^[a-z0-9][a-z0-9-]{1,39}$/.test(id) && !INTERNOS.includes(id) && !(id in Object.prototype)));
// papéis por ordem estável: os do ROLES (pela ordem dele), depois os desconhecidos por ordem alfabética
export const ordenar = (ids, ordem) => [...new Set(ids)].sort((a, b) => {
  const i = ordem.indexOf(a), j = ordem.indexOf(b);
  return i < 0 && j < 0 ? (a < b ? -1 : a > b ? 1 : 0) : i < 0 ? 1 : j < 0 ? -1 : i - j;
});
// sala visível para a tarefa t (os lugares dá-os o sala34() do sala_planta.js; os valores dos seats aqui não contam): Dev = os 10 fixos + Faz-Tudo e Biscate opcionais; genérica = o lead + um lugar por agente da tarefa (lead,
// working, agents[].role) pela ordem do ROLES e depois alfabética, os sem secretária própria no «Biscate»
const lugares = (rs) => obj(Object.fromEntries(rs.map((r) => [r, [0, 0]])));
export function disp(sala, t, roles = {}) {
  if (!sala) return sala;
  const desenho = desenhoDe(sala.lead);
  if (desenho === "dev") return { ...sala, desenho, seats: lugares([...DEV, "ajudante", "general"]), optional: ["ajudante", "general"] };
  const lead = sala.lead, ids = t ? [t.lead?.role, ...(t.working || []), ...(t.agents || []).map((a) => a.role)] : [];
  const presentes = [...new Set(ids.filter(Boolean).map((r) => (proprio(r, roles, lead) ? r : "general")))].filter((r) => r !== lead);
  return { ...sala, desenho, seats: lugares([lead, ...ordenar(presentes, Object.keys(roles))]), optional: [] };
}

const CI = [104, 7];
// planta A+ (sala_planta.js; Office ADR-036) só na Dev e na genérica (o Lite não tem as outras salas). Copa e peças: sala_cenario.js
let CN, CP, PA, A = null;
const A4 = (s) => /^(dev|generica)$/.test(s.desenho), X34 = (s) => s.X;
// há 3/4 (outro desenho: nunca) e cenário? Senão pede cenário e planta num só Promise.all (falha: tenta de novo); cb uma vez,
// depois de parar a vida (frente → 3/4)
export const pronto = (s, cb) => { if (!A4(s)) return false; if (CN) return true;
  CP || (CP = Promise.all([import("./sala_cenario.js"), import("./sala_planta.js")]).then(([m, p]) => ((PA = p), (CN = m)), (e) => { CP = null; throw e; }))
    .then(() => (parar(), cb()), () => {});
  return false; };
// index.html (ADR-028): api = { ROLES, rl, cor, rot, paint } uma vez; sala(s, t) = a sala 3/4 visível (disp() com a planta em G e
// a cor() de quem anda) se o módulo e o cenário já chegaram, senão null (de frente); cor(r): a do index.html, camisola dos avulsos
export const iniciar = (api) => (A = api);
let S = null;
export const sala = (s, t) => { const d = disp(s, t, A.ROLES); return (S = pronto(d, () => A.paint(false)) ? { ...d, G: planta(d), cor } : null); };
export const cor = (r) => (S ? CN.corDe(r, A.cor, A.ROLES, S) : A.cor(r));
export function caixas(sala) {
  const o = { lugar: {}, faixa: {}, balao: {}, excl: {}, preso: {} }, u = (b) => b.map((v) => 2 * v), G = planta(sala), [x, y] = G.s.map((v) => v / 2), X = X34(sala), K = CN.caixas(sala, G);
  for (const [r, s] of Object.entries(sala.seats)) {
    const [cx, cy] = centro(s);
    o.lugar[r] = [u([cx - 10, cy - 5, cx + 10, cy + 5]), u([cx - 6, cy - 11, cx + 6, cy - 5])]; // secretária e cadeira
    for (const k of ["faixa", "balao", "excl", "preso"]) o[k][r] = u(X.B[k](cx, cy)); // caixas [x0, y0, x1, y1) px (X.B: planta A+)
  }
  return { ...o, sofa: u([x - 1, y - 2, x + 10 * G.n + 3, y + 10]), maquina: K.maquina && u(K.maquina), porta: u([...POS.porta, POS.porta[0] + 14, POS.porta[1] + 19]),
    ci: [u([...CI, CI[0] + 7, CI[1] + 7]), u([112, 8, 142, 13])], mob: K.mob.map(([k, b, p]) => [k, u(b), p]) };
}

// ---- andar: caminhos da planta A+ em sala.G; A(sala, t, roleOf) dá a sala com a planta (sala_vida.js e pintar())
let AND = null;
export const andam = () => (AND?.isConnected ? AND : undefined);
export const planta = (sala) => sala.G || { A: PA.sala34 };

// ---- composição (px)
// pose: a do sala_vida.js; no Replay a final (sentado salvo quem já entregou)
const poseDe = (E, [r, a, , feito]) => (E.sv ? E.sv.pose(r) : a || !feito ? "sentado" : "ausente");
// fundo: só depende da sala (montado uma vez). Noite e sala apagada por CSS: amb-e, amb-n (vidro) e .luz (office.css)
export function fundo(sala) {
  const X = X34(sala), T = { ...PAL, ...X.tons }, H = sala.h / 2;
  const luz = (l) => POS.candeeiros.map(([x, y]) => (l ? HALO.map(([dx, dy, w, h, o]) => `<path fill="${PAL.a}" opacity="${o}" d="${rq(x + dx, y + dy, w, h)}"/>`).join("") : "")
    + pinta(MOVEIS.candeeiro, x, y, l ? PAL : { ...PAL, y: PAL.G })).join("");
  return FUNDO(H, X.chao).map(([c, d]) => d && `<path fill="${T[c]}" d="${d}"/>`).join("") + (X.fundo?.() ?? "") + CN.fundo(sala, planta(sala), X) + pinta(MOVEIS.janela, ...POS.janela)
    + pinta(MOVEIS.porta, ...POS.porta) + pinta(MOVEIS.capacho, ...POS.capacho)
    + luz(0) + `<path class="amb-e" fill="#050a24" d="${rq(0, 0, 160, H - 3)}"/>`
    + `<path class="amb-n" fill="#0d1330" d="${rq(POS.janela[0] + 1, POS.janela[1] + 1, 16, 6)}"/><g class="luz">${luz(1)}</g>`;
}
// lugar: figura, secretária e portátil, braços; mãos a escrever num irmão do .work
function lugarH(E, [r, a, u, feito, tip], p, X) {
  const [cx, cy] = centro(E.sala.seats[r]), N = E.RL(r), pen = penteadoDe(r), t = { ...tons(E.cor(r), pen), ...PAL }, x = cx - 10, y = cy - 26;
  const [, txt, kind] = E.bal.find((b) => b[0] === r) || [], sit = p === "sentado", P = PENTEADOS[pen].b, L = (k, d = 0) => [x + LUGAR[k][0], y + LUGAR[k][1] + d];
  const cab = pinta(P.slice(0, 7), ...L("cab"), t), corpo = (tr) => pinta(P.slice(7), ...L("cab", 7), t) + pinta(tr, ...L("tronco"), t);
  let s = `<g class="seat${a || E.picked === r ? " on" : ""}" data-role="${esc(r)}" tabindex="${E.rp ? -1 : 0}" role="button" aria-label="${esc(N.name + ", " + N.full + (txt ? ": " + txt : ""))}">`
    + `<title>${esc(`${N.name} — ${N.full}: ${tip}${kind ? ` (${kind})` : ""}${txt ? " — agora: " + txt : ""}`)}</title><rect x="${cx - 11}" y="${cy - 22}" width="22" height="31" fill="transparent"/>`;
  if (X.c?.has(r)) return s + X.k(E, r, a, p, feito, t, pen, cx, cy) + CN.sl(E.sala, r, X) + "</g>";
  // espera viva (ADR-030; no Replay não): cabeça no .ev-r (parado) ou no .cab (a trabalhar)
  const ev = E.sv && `<g class="${a ? "cab" : "ev-r"}"${vivo(cx - 8, cy - 25)}>${cab}${olhosSvg(P.slice(0, 7), t, ...L("cab"))}</g>`;
  if (sit) s += `<g class="${a ? "work" : "idle"}">${corpo(SENTADO[a ? "typing" : "parado"].tronco)}${ev || (a ? `<g class="cab">${cab}</g>` : cab)}</g>`;
  else if (p === "palmas") s += `<g class="fig"><g class="sv-a">${cab + corpo(SENTADO.palmas.tronco) + pinta(SENTADO.palmas.bracos, x, y + SENTADO.palmas.de, t)}</g><g class="sv-b">${cab + corpo(SENTADO.palmasB.tronco)}</g></g>`;
  else if (DE_PE.includes(p)) s += `<g class="fig"${p === "mao-no-ar" ? ` transform="matrix(-1 0 0 1 ${2 * cx} 0)"` : ""}>${figuraSvg(t, pen, p === "mao-no-ar" ? "mao" : "pe", "b", cx - 8, cy - 25, false, !!E.sv)}</g>`;
  const e = portatil(p, a, feito), pt = pinta(MOVEIS[PT[e]], ...L("pt"));
  s += pinta(MOVEIS.sec, ...L("sec")) + (e === "ok" && feito > 1 ? `<g class="ok-novo">${pt}</g>` : pt);
  if (sit && !a) s += pinta(SENTADO.parado.bracos, x, y + SENTADO.parado.de, t);
  if (sit && a) s += `<g class="${E.sv ? E.sv.gesto(r) : ""}">${SENTADO.typing.maos.map((c, i) => `<g class="sv-t${"ab"[i]}">${pinta(MAO, x + c, y + LUGAR.mao, t)}</g>`).join("")}</g>`;
  return s + CN.sl(E.sala, r, X) + "</g>";
}
// «ordem»: {k, y = linha dos pés, html}; cadeira à parte (cy − 6); #andam no fim
export function itens(E) {
  const X = X34(E.sala), G = planta(E.sala), sy = G.s[1] / 2, o = E.ds.flatMap((d) => { const [cx, cy] = centro(E.sala.seats[d[0]]);
    return [{ k: "k:" + d[0], y: cy - 6, html: X.c?.has(d[0]) ? "" : pinta(MOVEIS.cad, cx - 10 + LUGAR.cad[0], cy - 26 + LUGAR.cad[1]) }, { k: "l:" + d[0], y: cy + 4, html: lugarH(E, d, poseDe(E, d), X) }]; });
  o.push({ k: "andam", y: X.Y });
  // sofá (sofa < c: < sofaB < 62,5: quem passa à frente da copa fica por cima) e peças
  o.push(...CN.itens(E.sala, G, E.hora));
  if (E.sv) vista(E.t, E.id, E.sala, E.roleOf).copa.forEach((r, i) => {
    const pen = penteadoDe(r), [x, y] = G.pc(G, i);
    if (E.sv.pose(r) === "copa") o.push({ k: "c:" + r, y: Math.min(sy + 10.5, 62.2), html: `<g><title>${esc(E.RL(r).name)} — já entregou</title>${figuraSvg({ ...tons(E.cor(r), pen), ...PAL }, pen, "sofa", "b", x / 2 - 8, y / 2 - 24).replace(/ style="[^"]*"/, vivo(x / 2 - 9, y / 2 - 25))}</g>` });
  });
  return o.sort((p, q) => p.y - q.y);
}
// balões e «zZ» (html), nos sinais
function bz(E) {
  const Q = X34(E.sala).B, vis = new Set(E.ds.map((d) => d[0])), b = new Set(), o = [];
  for (const [r, txt, kind] of E.bal) if (vis.has(r) && !b.has(r) && !(E.sv && ["fora", "ausente"].includes(E.sv.pose(r)))) { // quem ainda anda ou saiu: sem balão
    const [cx, cy] = centro(E.sala.seats[r]), [x, y] = Q.balao(cx, cy);
    b.add(r);
    o.push(`<g><title>${esc(txt)}</title>${pinta(MOVEIS.balao, x, y)}${pinta(Object.hasOwn(ICO, kind ?? "") ? ICO[kind] : ICO.generico, x + 2, y + 2)}</g>`);
  }
  for (const d of E.ds) { const [r, , u, , , z] = d, [cx, cy] = centro(E.sala.seats[r]);
    if (!d[1] && u && z && poseDe(E, d) === "sentado" && !b.has(r)) o.push(pinta(MOVEIS.z, ...Q.balao(cx, cy).slice(0, 2))); }
  return o;
}
// pastilha (canto de 1 px), texto centrado de 4 px
const past = ([x, y, x1], txt, k) => { const [f, c] = PAST[k], w = x1 - x;
  return `<path fill="${f}"${k ? "" : ' fill-opacity=".88"'} d="M${x + 1} ${y}h${w - 2}v1h1v3h-1v1h-${w - 2}v-1h-1v-3h1z"/>`
    + `<text x="${x + w / 2}" y="${y + 3.9}" text-anchor="middle" font-size="4" font-weight="600" font-family="system-ui,sans-serif" fill="${c}">${esc(txt)}</text>`; };
const PRI = ["222a", "a2a2", "2a22"]; // PR integrado: célula verde-escura com ✓
// «sinais»: véu, quadro de fases, CI, balões, «zZ», nomes e «preso?»
export function sinais(E) {
  const xy = (r) => centro(E.sala.seats[r]), ci = E.t?.gh?.ci, X = X34(E.sala), Q = X.B, [qx, qy] = POS.quadro;
  const q = [...QUADRO.fundo]; // uma grelha só: células 4×3 em (2 + 5i, 4)
  q[2] = q[3]; // sessão: modo e pastilha do estado; worktree: projecto · modo e o nome de cada fase na casa (como de frente)
  E.sala.fases && E.fases.forEach((p, i) => (i === 4 && E.t?.gh?.pr === "integrado" ? PRI : QUADRO[p.state] || QUADRO[""]).forEach((l, j) => (q[4 + j] = q[4 + j].slice(0, 2 + 5 * i) + l + q[4 + j].slice(6 + 5 * i))));
  const t = E.t, T = (y, f, x, a = "", d = 14, c = "#1b1c2e") => `<text x="${qx + d}" y="${qy + y}" text-anchor="middle" font-size="${f}" font-weight="600" font-family="system-ui,sans-serif" fill="${c}"${a}>${esc(x)}</text>`;
  let s = pinta(q, qx, qy);
  if (E.sala.fases) { const pm = t ? t.project + " · " + t.mode : "sem trabalho";
    s += T(3.4, 1.8, pm, [...pm].length > 24 ? ' textLength="25" lengthAdjust="spacingAndGlyphs"' : "") + E.fases.map((p, i) => T(6.8, 2.25, p.name, ' textLength="' + Math.min(4.6, [...p.name].length * 1.3) + '" lengthAdjust="spacingAndGlyphs"', 4 + 5 * i,
      i === 4 && t?.gh?.pr === "integrado" ? "#fff" : "#1b1c2e")).join(""); }
  else { const st = t ? A?.rot(t.status) ?? t.status : "sem trabalho", c = { "s-run": "#66bb6a", "s-ok": "#64b5f6", "s-warn": "#ffb74d", "s-bad": "#ef5350" }[E.st] || "#cfd8dc";
    s += T(3.6, 2.6, t ? t.mode : String(E.sala.name ?? "").toLowerCase()) + `<path fill="${c}" d="${rq(qx + 2, qy + 4.5, 24, 3)}"/>` + T(7, 2.4, st); }
  if (E.sv) s += `<path class="sv-veu" fill="${VEU[0]}" fill-rule="evenodd" d="${rq(0, 2, 160, E.sala.h / 2 - 5)}${rq(...POS.janela, 18, 9)}${E.ds.map((d) => { const [cx, cy] = xy(d[0]), p = poseDe(E, d);
    return Q.v(cx, cy, !VAZIO.includes(p), d[3]); }).join("")}"/>`;
  if (ci === "vermelho" || ci === "verde") s += pinta(MOVEIS[ci === "verde" ? "ciOk" : "ci"], ...CI) + past([112, 8, 142], "CI " + ci, ci === "verde" ? "bom" : "ci");
  s += bz(E).join("");
  const RT = CN.rotulos(E.ds.map((d) => E.RL(d[0]).name)); // placas distintas entre quem lá está
  for (const d of E.ds) {
    const [r, a, u, feito] = d, [cx, cy] = xy(r), p = poseDe(E, d), preso = E.presos.has(r);
    s += past(Q.faixa(cx, cy), RT.get(E.RL(r).name), preso || p === "mao-no-ar" ? "amb" : feito && !a ? "ok" : !u && !a ? X.fora : "");
    if (preso) s += past(Q.preso(cx, cy), "preso?", "amb");
  }
  return s;
}

// ---- DOM: monta o <svg> por sala, altura e Replay; depois só mexe no que mudou
const no = (n, at) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); return e; };
export function pintar(el, E) {
  if (A) E = { RL: (r) => CN.ficha(r, A.rl, A.ROLES, E.sala), cor, ...E };
  E.sala = planta(E.sala).A?.(E.sala, E.t, E.roleOf) || E.sala;
  const k = E.id + "|" + E.sala.h + E.sala.k + "|" + E.rp;
  let svg = el.firstChild;
  if (svg?._k !== k) {
    svg = no("svg", { class: "v34", viewBox: "0 0 320 " + E.sala.h, "shape-rendering": "crispEdges", role: "group" });
    const [f, o, s] = ["fundo", "ordem", "sinais"].map((id) => svg.appendChild(no("g", { id, transform: "scale(2)" })));
    f.innerHTML = fundo(E.sala);
    s.setAttribute("pointer-events", "none");
    Object.assign(svg, { _k: k, _m: new Map(), _o: o, _s: s });
    const v = AND; AND = no("g", { id: "andam", transform: "scale(.5)" }); v && AND.append(...v.children); // quem já anda (render()) passa
    el.replaceChildren(svg);
    el._h = null; // o setHtml volta a pintar a vista de frente
  }
  const a = des(E.aria), M = svg._m, O = svg._o, L = itens(E), ks = new Set(L.map((i) => i.k));
  if (svg._a !== a) svg.setAttribute("aria-label", (svg._a = a));
  for (const [q, n] of M) if (!ks.has(q)) { n.remove(); M.delete(q); }
  L.forEach((it, i) => {
    let n = M.get(it.k);
    if (!n) M.set(it.k, (n = it.k === "andam" ? AND : no("g", { "data-k": it.k })));
    if (it.html != null && n._h !== it.html) n.innerHTML = n._h = it.html;
    if (O.children[i] !== n) O.insertBefore(n, O.children[i] || null);
  });
  const s = sinais(E);
  if (svg._s._h !== s) svg._s.innerHTML = svg._s._h = s;
}
