// Arte de frente da sala (ADR-026/027), movida sem mudanças do sala_vida.js (fase 7, ADR-028): a vista 3/4 usa o sala_arte.js.
// O sala_vida.js importa-a e reexporta-a (os testes continuam a importá-la de lá).
const rect = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;

// ---- arte (CA-16): grelhas de texto com as 10 colunas da SPRITE do index.html; h cabelo, s pele, e olhos, c camisola (paleta
// do papel, api.cor), p calças e b sapatos (FIXAS). As de pé desenham-se 6 px acima da sentada; a secretária tapa o resto.
const CAB = ["...hhhh...", "..hhhhhh..", "..hssssh..", "..sesses..", "..ssssss..", "...ssss..."], L0 = "..........";
const TRONCO = [".cccccccc.", "cccccccccc", "cccccccccc", "cccccccccc"];
export const GRELHAS = {
  DE_PE: [L0, L0, ...CAB, ...TRONCO, "sccccccccs", ".cccccccc."],
  MAO_NO_AR: [".........s", ".........s", ...CAB.map((l) => l.slice(0, 9) + "c"), ".ccccccccc", "ccccccccc.", "ccccccccc.", "ccccccccc.", "sccccccc..", ".cccccccc."],
  PALMAS: [[L0, L0, ...CAB, ".cccccccc.", "sccccccccs", ...TRONCO], [L0, L0, ...CAB, ...TRONCO.slice(0, 2), "cccssssccc", ...TRONCO.slice(2), ".cccccccc."]],
  // a andar, 10×16 (cabeça, tronco, pernas, sapatos): os 2 fotogramas alternam as pernas
  ANDAR: [[...CAB, ".cccccccc.", "cccccccccc", "sccccccccs", ".cccccccc.", "..pp..pp..", "..pp..pp..", ".pp....pp.", ".pp....pp.", ".pp....pp.", ".bb....bb."],
    [...CAB, ".cccccccc.", "cccccccccc", "sccccccccs", ".cccccccc.", "...pppp...", "...pppp...", "...pppp...", "...pppp...", "...pppp...", "...bbbb..."]],
  // sentado no sofá da copa (fase 6), 10×14: as pernas para a frente, sem secretária a tapar
  COPA: [...CAB, ...TRONCO.slice(0, 3), "sccccccccs", ".pppppppp.", ".pppppppp.", "..pp..pp..", "..bb..bb.."],
};
export const FIXAS = { p: "#37474f", b: "#212121" };
export function grelhaSvg(g, cor, x, y) {
  let s = "";
  g.forEach((l, j) => [...l].forEach((c, i) => { const f = cor[c] ?? FIXAS[c]; if (f) s += rect(x + i, y + j, 1, 1, f); }));
  return s;
}

// ---- copa (fase 6, ADR-027): faixa de baixo entre a porta e o Ajudante; canto sup. esq. de cada peça no viewBox (escala ×2)
export const COPA = { maquina: [44, 216], sofa: [68, 224], tapete: [72, 247], lugares: [[72, 216], [92, 216], [112, 216], [132, 216]] };
export const COPA_COR = { q: "#303f9f", o: "#3f51b5", a: "#283593", n: "#1a237e", d: "#37474f", m: "#78909c", x: "#ffa726", w: "#eceff1", t: "#8d4f3a", u: "#c27c56" };
const fila = (e, c, n, d = e) => e + c.repeat(n) + d;
export const MOBILIA = {
  // sofá 44×11: encosto (q), braços (a), almofadas (o) com costuras (n) e pés
  SOFA: [...Array(3).fill(fila("..", "q", 40)), fila("aa", "q", 40), fila("aa", "n", 40), fila("aa", "o", 40), fila("aa", "o", 40), fila("aa", "n", 40),
    fila("aa", "q", 40), fila("aa", "q", 40), fila(".n", ".", 40, "n.")],
  // máquina de café 7×15: ecrã (x), bica com a chávena (w), corpo
  MAQUINA: [".ddddd.", "dmmmmmd", "dmxxmmd", "dmmmmmd", "ddddddd", "d..d..d", "d.....d", "d.www.d", "d.www.d", "ddddddd", ...Array(4).fill("dmmmmmd"), "ddddddd"],
  TAPETE: [fila("", "u", 40), fila("u", "t", 38), fila("u", "t", 38), fila("", "u", 40)],
};
// como a grelhaSvg, mas junta as células seguidas da mesma cor numa linha num só rect (a mobília teria ≈ 700 rects por pintura)
export function grelhaRle(g, cor) {
  let s = "";
  g.forEach((l, j) => { for (let i = 0; i < l.length;) { let k = i; while (l[k + 1] === l[i]) k++; const f = cor[l[i]] ?? FIXAS[l[i]]; if (f) s += rect(i, j, k - i + 1, 1, f); i = k + 1; } });
  return s;
}
const peca = ([x, y], g, pal) => `<g transform="translate(${x} ${y}) scale(2)">${grelhaRle(g, pal)}</g>`;
// mobília e quem está sentado na copa (ocup: papel ou null por lugar); estático, sem classes nem animações
export const copaSvg = (ocup, cor, nome = () => "") => peca(COPA.maquina, MOBILIA.MAQUINA, COPA_COR) + peca(COPA.sofa, MOBILIA.SOFA, COPA_COR) + peca(COPA.tapete, MOBILIA.TAPETE, COPA_COR)
  + ocup.map((r, i) => (r ? `<g><title>${nome(r)} — já entregou</title>${peca(COPA.lugares[i], GRELHAS.COPA, cor(r))}</g>` : "")).join("");
