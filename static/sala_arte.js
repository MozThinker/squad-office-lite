// Arte da sala: figuras em grelhas de texto, original da squad (o protótipo da vista 3/4 foi a base). 1 carácter = 1 pixel.
// <dados>  (artista-jogos; o resto do ficheiro é do frontend-engineer)
// Figura 12×19 (fx 0–11, fy 0–18), âncora nos pés. «.» vazio; fixas = PALETA; do papel: c camisola, h cabelo, s pele
// (C H S = sombras calculadas); k = acessório do penteado. Cabeça = 7 linhas + 2 de ombros (a linha 7 é a camisola que
// se vê por cima do tampo). b = de frente, c = de costas (ambas simétricas: o passo espelha-as), l = de lado (direita).
export const PALETA = { o: "#454a6b", e: "#191a2a", p: "#8ea0cf", P: "#6c7fb0", b: "#e4e7f0", a: "#f6f7fa" };
export const PENTEADOS = {
  auscultadores: { k: "#ef5350",
    b: ["....kkkk....", "..okhhhhko..", "..khhhhhhk..", "..khSSSShk..", ".kksesseskk.", ".kksesseskk.", "...osSSso...", "..ocCCCCco..", "..oCccccCo.."],
    c: ["....kkkk....", "..okhhhhko..", "..khhhhhhk..", "..khhhhhhk..", ".kkhhhhhhkk.", ".kkHhhhhHkk.", "...osSSso...", "..ocCCCCco..", "..oCccccCo.."],
    l: ["....kkk.....", "..ohhkhho...", ".ohhhkhhho..", ".ohhhkhSSo..", ".ohhkkkseo..", ".oHhkkkseso.", "..oHhsSSo...", "...occCCo...", "..occCcco..."] },
  carrapito: { k: "#ffd866",
    b: ["....oooo....", "...ohHHho...", "..ookkkkoo..", ".ohhhhhhhho.", ".ohsessesho.", ".ohsessesho.", "..osSSSSso..", "..ocCCCCco..", "..oCccccCo.."],
    c: ["....oooo....", "...ohHHho...", "..ookkkkoo..", ".ohhhhhhhho.", ".ohhhhhhhho.", ".oHhhhhhhHo.", "..oHHHHHHo..", "..ocCCCCco..", "..oCccccCo.."],
    l: ["..ooo.......", ".ohHhooo....", ".okkhhhhho..", ".ohhhhhhho..", ".ohhhhsseo..", ".ohhhssseso.", "..oHsSSSo...", "...occCCo...", "..occCcco..."] },
  barba: { k: null,
    b: ["...oooooo...", "..ohhhhhho..", ".ohhhhhhhho.", ".ohsessesho.", ".ohsessesho.", ".ohhhsshhho.", ".oHHHHHHHHo.", "..ocCCCCco..", "..oCccccCo.."],
    c: ["...oooooo...", "..ohhhhhho..", ".ohhhhhhhho.", ".ohhhhhhhho.", ".oHhhhhhhHo.", ".osHHHHHHso.", "..osSSSSso..", "..ocCCCCco..", "..oCccccCo.."],
    l: ["...ooooo....", "..ohhhhho...", ".ohhhhhhho..", ".ohhhhsseo..", ".ohhhhsseso.", ".oHhhhhhho..", "..oHHHHHHo..", "...occCCo...", "..occCcco..."] },
  espetado: { k: null,
    b: ["..o..oo..o..", ".ohoohhooho.", ".ohhhhhhhho.", ".ohhSSSShho.", ".ohsessesho.", ".ossessesso.", "..osSSSSso..", "..ocCCCCco..", "..oCccccCo.."],
    c: ["..o..oo..o..", ".ohoohhooho.", ".ohhhhhhhho.", ".ohhhhhhhho.", ".oHhhhhhhHo.", ".osHHHHHHso.", "..osSSSSso..", "..ocCCCCco..", "..oCccccCo.."],
    l: ["..o..o..o...", ".ohoohooho..", ".ohhhhhhhho.", ".ohhhhSSso..", ".ohhhhsseo..", ".oHhhssseso.", "..oHsSSSo...", "...occCCo...", "..occCcco..."] },
  afro: { k: "#f6f7fa",
    b: ["...oooooo...", "..ohHhhHho..", ".ohhhhhhhho.", ".ohhhhhhhho.", ".ohkekkekho.", "..osesseso..", "...osSSso...", "..ocCCCCco..", "..oCccccCo.."],
    c: ["...oooooo...", "..ohhhhhho..", ".ohhhhhhhho.", ".ohhhhhhhho.", ".oHhhhhhhHo.", "..oHHHHHHo..", "...osSSso...", "..ocCCCCco..", "..oCccccCo.."],
    l: ["...oooooo...", "..ohhhhhho..", ".ohhhhhhhho.", ".ohhhhhhhho.", ".oHhhhhkeko.", "..oHhssseso.", "...oHsSSo...", "...occCCo...", "..occCcco..."] },
  bone: { k: "#5b8def",
    b: ["....oooo....", "...okkkko...", "..okkkkkko..", ".okkkkkkkko.", "..osesseso..", "..osesseso..", "...osSSso...", "..ocCCCCco..", "..oCccccCo.."],
    c: ["....oooo....", "...okkkko...", "..okkkkkko..", "..okkookko..", "..ohhhhhho..", "..oHhhhhHo..", "...osSSso...", "..ocCCCCco..", "..oCccccCo.."],
    l: ["...ooooo....", "..okkkkko...", ".okkkkkkko..", ".okkkkkkkkk.", ".ohhhhsseo..", ".oHhhssseso.", "..oHsSSSo...", "...occCCo...", "..occCcco..."] },
  longo: { k: null,
    b: ["..oooooooo..", ".ohhhhhhhho.", ".ohhhHHhhho.", ".ohhSSSShho.", ".ohsessesho.", ".ohsessesho.", ".ohosSSsoho.", ".oHcCCCCcHo.", "..oCccccCo.."],
    c: ["..oooooooo..", ".ohhhhhhhho.", ".ohhhHHhhho.", ".ohhhhhhhho.", ".ohhhhhhhho.", ".ohhhhhhhho.", ".ohhhhhhhho.", ".oHhhhhhhHo.", "..oHHHHHHo.."],
    l: ["..oooooo....", ".ohhhhhhho..", ".ohhhhhhho..", ".ohhhhSSso..", ".ohhhhsseo..", ".ohhhssseso.", ".ohhosSSo...", ".oHHoccco...", "..oocCcco..."] },
};
// corpos alinhados em baixo (fy 18); começam logo abaixo dos ombros da cabeça. passo/ladoA/ladoB = contacto (1 px mais baixos)
export const CORPOS = {
  pe: ["..oCccccCo..", "..oCccccCo..", "..oCccccCo..", "..osccccso..", "..oppppppo..", "..oppooppo..", "..oppooppo..", "..oppooppo..", "..oppooppo..", "..obboobbo.."],
  passo: ["..oCccccCo..", "..oCccccso..", "..oscccco...", "..oppppppo..", "..oppooppo..", "..oPPooppo..", "..oPPooppo..", "..obbooppo..", "...oo.obbo.."],
  lado: ["..occCcco...", "..occCcco...", "..occCcco...", "..occscco...", "...opppo....", "...opppo....", "...opppo....", "...opppo....", "...opppo....", "...obbbo...."],
  ladoA: ["..occCcco...", "..oCCccco...", ".osCcccso...", "...opppo....", "...oPppo....", "..oPPoppo...", ".oPPo.oppo..", ".oPo...oppo.", ".obo...obbo."],
  ladoB: ["..occCcco...", "..occcCCo...", "..oscccCso..", "...opppo....", "...oppPo....", "..oppoPPo...", ".oppo.oPPo..", ".opo...oPPo.", ".obo...obbo."],
  dobra: ["..oCccccCo..", "..oCccccCo..", "..osccccso..", ".oppppppppo.", ".oppPooPppo.", "..oppooppo..", "..oppooppo..", "..obboobbo.."],
  sentado: ["..oCccccCo..", ".osCccccCso.", ".oppppppppo.", "..oppooppo..", "..oppooppo..", "..obboobbo.."],
  sofa: ["..oCcaacCo..", "..oosaasoo..", ".oppppppppo.", ".oppPooPppo.", "..oppooppo..", "..obboobbo.."],
  mao: ["..oCccccco..", "..oCccccco..", "..oCccccco..", "..osccccco..", "..oppppppo..", "..oppooppo..", "..oppooppo..", "..oppooppo..", "..oppooppo..", "..obboobbo.."],
  palmasA: ["..oCossoCo..", "..oCossoCo..", "..oCcoocCo..", "..occcccco..", "..oppppppo..", "..oppooppo..", "..oppooppo..", "..oppooppo..", "..oppooppo..", "..obboobbo.."],
  palmasB: ["oscCccccCcso", ".ooCccccCoo.", "..oCccccCo..", "..occcccco..", "..oppppppo..", "..oppooppo..", "..oppooppo..", "..oppooppo..", "..oppooppo..", "..obboobbo.."],
};
export const BRACO = ["..oo", ".oss", ".oss", ".oCc", ".oCc", ".oCc", ".oCc", ".oCc", ".cCc", "..oo"]; // braço no ar: canto em (fx 8, fy −1)
export const MAO = ["ss", "ss"]; // mão no teclado (a outra é igual, espelhada); teclado 8×2 por baixo (código)
export const PISCA = "S"; // pestanejar: letra que tapa os «e» (olhos fechados = sombra da pele; serve a todos os penteados)
// </dados>

// ---- código (frontend-engineer), puro: cores, penteado por papel e pintura com um <path> por cor (ADR-032)
const NOMES = Object.keys(PENTEADOS), EXC = { "frontend-engineer": "espetado", "product-owner": "auscultadores", "infra-engineer": "bone" };
// djb2 do id; EXC só para a config por omissão (Dev com os 7; só o boné, que tem a cor do papel, e o afro se repetem nos 10)
export const penteadoDe = (id) => (Object.hasOwn(EXC, id) ? EXC[id] : NOMES[[...String(id)].reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 5381) % 7]);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const vezes = (h, f, m = 0) => h && "#" + rgb(h).map((v) => Math.min(255, Math.max(m, Math.round(v * f))).toString(16).padStart(2, "0")).join("");
const escuro = (h) => { const [r, g, b] = rgb(h); return 0.299 * r + 0.587 * g + 0.114 * b < 90; };
// cores = api.cor(papel); cabelo escuro ganha luz em vez de sombra; o boné tem a cor da camisola (distingue bonés na sala)
export const tons = ({ h, s, c } = {}, pen) => ({ c, C: vezes(c, 0.74), h, H: h && (escuro(h) ? vezes(h, 1.22, 44) : vezes(h, 0.74)), s, S: vezes(s, 0.82),
  k: pen === "bone" ? c : PENTEADOS[pen]?.k ?? h, ...PALETA });
// quadro → [corpo, dy da cabeça]; andar 0–3 (contacto, passagem, contacto espelhado, passagem) à parte
export const QUADROS = { pe: ["pe", 0], ergue: ["pe", 0], dobra: ["dobra", 2], cai: ["sentado", 5], sentado: ["sentado", 4], sofa: ["sofa", 4], mao: ["mao", 0], palmasA: ["palmasA", 0], palmasB: ["palmasB", 0] };
const quadro = (q, dir) => { const l = dir === "d" || dir === "e";
  return [typeof q === "number" ? (l ? ["ladoA", "lado", "ladoB", "lado"][q] : q % 2 ? "pe" : "passo") : l && q === "pe" ? "lado" : QUADROS[q][0],
    typeof q === "number" ? 1 - (q % 2) : QUADROS[q][1], l ? "l" : dir, dir === "e" || (!l && q === 2)]; };
const vazia = () => Array.from({ length: 20 }, () => Array(12).fill("."));
const pinta = (g, ls, fy, esp, fx = 0) => ls.forEach((l, j) => [...l].forEach((ch, i) => { if (ch !== ".") g[fy + 1 + j][esp ? 11 - fx - i : fx + i] = ch; }));
// um <path> por cor: corridas M{x} {y}h{w}v1h-{w}z, absolutas; (x, y) = canto da grelha
export function paths(g, t, x, y) {
  const d = {};
  g.forEach((l, j) => { for (let i = 0; i < l.length;) { let k = i; while (l[k + 1] === l[i]) k++; const f = t[l[i]];
    if (l[i] !== "." && f) d[f] = (d[f] || "") + `M${x + i} ${y + j}h${k - i + 1}v1h-${k - i + 1}z`; i = k + 1; } });
  return Object.entries(d).map(([f, s]) => `<path fill="${f}" d="${s}"/>`).join("");
}
// espera viva (ADR-030): [r, rd, o, od] em s por lugar; vivo(0, 0) sem style (copa: CSS)
const d1 = (v) => Math.round(v * 10) / 10, at = (k, P) => -(k % Math.round(P * 10)) / 10;
export const ritmo = (x, y) => { const h = (x * 61 + y * 83) >>> 0, r = d1(3 + (h % 7) * 0.3), L = Math.max(18, Math.ceil(d1(10 * r / (r - 2)))),
  o = d1((L + (h >> 3) % (36 - L)) / 5); return [r, at(h * 29, r), o, at(h, o)]; };
export const vivo = (x, y) => (x || y ? ` style="${ritmo(x, y).map((v, i) => `--${"r rd o od".split(" ")[i]}:${v}s`).join(";")}"` : "");
export const olhosSvg = (g, t, x, y) => paths(g.map((l) => [...l].map((c) => (c === "e" ? PISCA : "."))), t, x, y).replace("<path ", '<path class="ev-o" ');
// t = tons(); (x0, y0) = origem da célula 16×24 (a figura em cx 2–13, cy 4–22); cab: cabeça (linhas 0–6) num <g class="cab">;
// vida: cabeça à vista num .ev-r/.cab, olhos fechados no .ev-o
export function figuraSvg(t, pen, q, dir = "b", x0 = 0, y0 = 0, cab = false, vida = true) {
  const [c, dy, v, esp] = quadro(q, dir), P = PENTEADOS[pen][v], g = vazia(), ev = vida && dir == "b" && /^(sentado|sofa|pe|mao)$/.test(q), k = vazia(), x = x0 + 2, y = y0 + 3;
  pinta(g, CORPOS[c], 19 - CORPOS[c].length, esp);
  for (const h of [g, k]) pinta(h, P.slice(0, 7), dy, esp);
  pinta(g, P.slice(7), dy + 7, esp);
  if (q === "mao") pinta(g, BRACO, -1, esp, 8);
  if (!cab && !ev) return paths(g, t, x, y);
  k.forEach((l, j) => l.forEach((h, i) => (g[j][i] == h ? (g[j][i] = ".") : (l[i] = "."))));
  return paths(g, t, x, y) + `<g class="${cab ? "cab" : "ev-r"}"${ev ? vivo(x0, y0) : ""}>${paths(k, t, x, y)}${ev ? olhosSvg(k, t, x, y) : ""}</g>`;
}
// teclado 8×2 em (x+1, y+9) e mãos (x, y = lugar): esquerda em (x+1, y+8), direita espelhada em (x+7, y+8)
export const maosSvg = (t, x, y) => `<path fill="#37474f" d="M${x + 1} ${y + 9}h8v2h-8z"/><path fill="#8ea0cf" d="M${x + 3} ${y + 9}h4v1h-4z"/>` + ["sv-ta", "sv-tb"].map((n, i) => `<g class="${n}">${paths(MAO.map((l) => (i ? [...l].reverse().join("") : l)), t, x + 1 + 6 * i, y + 8)}</g>`).join("");

// ---- andar na Dev (ADR-032 fase 3, emenda à ADR-030): 8 fotogramas/s e 8 u por fotograma (64 u/s), virar 150 ms,
// sentar/levantar 3 × 120 ms, ≤ 15 s; a posição só muda nos fotogramas de andar (ninguém desliza)
export const peSecretaria = ([x, y]) => [x + 5, y + 21];
const DUR = (q) => (q >= 0 ? 125 : q === "pe" ? 150 : 120);
export const fimAndar = (f) => f.at(-1).t + DUR(f.at(-1).quadro);
// pts: H/V em u (3.º valor "c": levanta-se/senta-se de costas); o = { de (levanta-se), sentar: true | "sofa", corte: "inicio" | "fim" }
export function linhaAndar(pts, o = {}) {
  let f = [], t = 0, [x, y] = pts[0], dir, n = 0;
  const add = (quadro, d = dir) => { f.push({ t, x, y, dir: d, quadro, espelho: d === "e" || (quadro === 2 && "bc".includes(d)) }); t += DUR(quadro); };
  if (o.de) for (const q of ["cai", "dobra", "ergue"]) add(q, dir = pts[0][2] || "b"); // ergue = de pé, 120 ms
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1], [c, e] = pts[i], L = Math.abs(c - a) + Math.abs(e - b), d = c > a ? "d" : c < a ? "e" : e > b ? "b" : "c";
    if (!L) continue;
    if (d !== dir) { n = 0; if (f.length) add("pe", d); dir = d; } // entrar começa já virado
    for (let k = 1; 8 * k < L + 8; k++) { x = a + Math.sign(c - a) * Math.min(8 * k, L); y = b + Math.sign(e - b) * Math.min(8 * k, L); add(n++ % 4); }
  }
  if (o.sentar) { const v = pts.at(-1)[2] || "b"; if (dir !== v) add("pe", dir = v); for (const q of ["dobra", "cai", o.sentar === "sofa" ? "sofa" : "sentado"]) add(q); }
  // > 15 s: corta do lado da porta ou da secretária (entrar e ir-copa: início); nunca acelera
  if (t > 15e3) {
    if (o.corte === "fim") f = f.filter((q) => q.t + DUR(q.quadro) <= 15e3);
    else { let k = f.findIndex((q, i) => i >= (o.de ? 3 : 0) && t - q.t <= 15e3), t0;
      if (f[k + 1]?.quadro === "pe") k++; // último passo de um troço: começa já virado para o seguinte
      t0 = f[k].t; f = f.slice(k).map((q) => ({ ...q, t: q.t - t0 })); }
  }
  return f;
}
// clip-path: a sala menos a secretária e o monitor do lugar (à frente de quem lá chega)
export const recorte = ([x, y], h) => `M0 0h320v${h}H0zM${x - 19} ${y + 7}h48v24h-48zM${x - 17} ${y - 7}h14v12h-14z`;
// fotogramas distintos, cada um com o seu translate e opacidade em degrau (keyframes step-end, offset = t/ms); os de pés
// atrás da frente da própria secretária (y ≤ sy + 31, lugar s) no pai com o recorte (id), os outros no pai sem ele; rc = Dev 3/4
export function andarSvg(f, t, pen, s, h, id, rc = [recorte(s, h), s[1] + 31]) {
  const ms = fimAndar(f), u = [], i = f.map((q) => { const x = +(q.y <= rc[1]) + figuraSvg(t, pen, q.quadro, q.dir, 0, 0, 0, 0), j = u.indexOf(x); return j < 0 ? u.push(x) - 1 : j; });
  const o = u.map((_, j) => j).sort((a, b) => u[a][0] - u[b][0]), g = (c) => o.filter((j) => u[j][0] == c).map((j) => `<g style="opacity:0"><g transform="translate(-16 -46) scale(2)">${u[j].slice(1)}</g></g>`).join("");
  return { ms, html: `<clipPath id="${id}"><path clip-rule="evenodd" d="${rc[0]}"/></clipPath><g>${g(0)}</g><g clip-path="url(#${id})">${g(1)}</g>`,
    vis: o.map((j) => [...f.map((q, k) => ({ offset: q.t / ms, easing: "step-end", transform: `translate(${q.x}px,${q.y}px)`, opacity: +(i[k] === j) })),
      { offset: 1, transform: `translate(${f.at(-1).x}px,${f.at(-1).y}px)`, opacity: +(i.at(-1) === j) }]) };
}
