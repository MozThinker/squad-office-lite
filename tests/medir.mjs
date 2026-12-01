// Régua da planta A+ (não é um teste: importado pelo sala_planta_test.mjs). Porte do medir() do parecer «disposição das salas»
// do Office (docs/prototipos/disposicao-comum/motor.js, commit 3e33010: caixas, trajecto, mascara, largura, medir), só o caminho
// de hoje (`hoje: true`: o kit da copa vem nas peças). As peças chegam já em caixas ["caixa", x, y, w, h] (só as sólidas);
// a planta P = { h, copa: { x, y, w, h, mw }, pecas, mesas: [{ x, y, dir, papel, estado }], andar: [{ quem, de, para, pts }] }.
// Grelha de sprite 160 × h/2 (1 px = 2 u); caixas [x0, y0, x1, y1); dir "b" = de frente, "c" = de costas; 12 px = 1 figura.
// Verificado contra o original nos casos da fixture sala_planta/aplus.json (o gerador compara os dois antes de gravar).
const C = (m) => m.dir === "c";
export const caixa = (p) => [p[1], p[2], p[1] + p[3], p[2] + p[4]];
export const alvo = (m) => (C(m) ? [m.x - 11, m.y - 9, m.x + 11, m.y + 20] : [m.x - 11, m.y - 27, m.x + 11, m.y + 9]);
export const nomeBx = (m) => [m.x - 11, m.y + (C(m) ? 15 : 4), m.x + 11, m.y + (C(m) ? 20 : 9)];
export const presoBx = (m) => [m.x - 11, m.y + (C(m) ? 20 : 9), m.x + 11, m.y + (C(m) ? 25 : 14)];
export const balaoBx = (m) => [m.x + 6, m.y - (C(m) ? 2 : 23), m.x + 15, m.y - (C(m) ? 2 : 23) + 9];
export const dentro = (b, x, y) => x >= b[0] && x < b[2] && y >= b[1] && y < b[3];
export const toca = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
export const copaR = (c) => [c.x, c.y, c.x + c.w, c.y + c.h];
// zona da copa para o corredor: só a largura da meia-parede (mw), para a entrada da copa contar igual em todas as plantas
export const copaZ = (c) => [c.x, c.y, c.x + (c.mw || 56), c.y + c.h];

// andar: 4 px por fotograma de 125 ms, virar 150 ms (a regra do linhaAndar(), sem tecto)
export function trajecto(pts) {
  const f = []; let t = 0, [x, y] = pts[0], dir = null, n = 0;
  const add = (q, d = dir) => { f.push({ t, x, y, dir: d, q }); t += q === "pe" ? 150 : 125; };
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1], [c, e] = pts[i], L = Math.abs(c - a) + Math.abs(e - b), d = c > a ? "d" : c < a ? "e" : e > b ? "b" : "c";
    if (!L) continue;
    if (d !== dir) { n = 0; if (f.length) add("pe", d); dir = d; }
    for (let k = 1; 4 * k < L + 4; k++) { x = a + Math.sign(c - a) * Math.min(4 * k, L); y = b + Math.sign(e - b) * Math.min(4 * k, L); add(n++ % 4); }
  }
  return { f, ms: t };
}

// máscara: 4 copa, 2 mobília, 3 alvo de um lugar, 1 parede e base (por cima de tudo)
export function mascara(P, corredor = false) {
  const H = P.h / 2, M = new Uint8Array(160 * H), pr = (b, v) => { for (let y = Math.max(0, b[1]); y < Math.min(H, b[3]); y++) for (let x = Math.max(0, b[0]); x < Math.min(160, b[2]); x++) if (!M[y * 160 + x] || v === 1) M[y * 160 + x] = v; };
  pr((corredor ? copaZ : copaR)(P.copa), 4);
  for (const p of P.pecas) pr(caixa(p), 2);
  for (const m of P.mesas) pr(alvo(m), 3);
  pr([0, 0, 160, 22], 1); pr([0, H - 3, 160, H], 1);
  return { M, H };
}
const um = (v) => Math.round((v / 12) * 10) / 10;
// largura mínima (px) do corredor ao longo dos pontos (perpendicular ao troço); 0 = atravessa algo
export function largura({ M }, pts, saltar) {
  let min = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1], [c, e] = pts[i], hz = b === e, L = Math.abs(c - a) + Math.abs(e - b);
    for (let k = 0; k <= L; k++) {
      const x = a + Math.sign(c - a) * k, y = b + Math.sign(e - b) * k;
      if (saltar(x, y, i)) continue;
      if (M[y * 160 + x]) { min = 0; continue; }
      let n = 1;
      if (hz) { for (let j = y - 1; j >= 0 && !M[j * 160 + x]; j--) n++; for (let j = y + 1; M[j * 160 + x] === 0; j++) n++; }
      else { for (let j = x - 1; j >= 0 && !M[y * 160 + j]; j--) n++; for (let j = x + 1; j < 160 && !M[y * 160 + j]; j++) n++; }
      min = Math.min(min, n);
    }
  }
  return min;
}
export function medir(P) {
  const { M, H } = mascara(P);
  let chao = 0, livre = 0;
  for (let y = 22; y < H - 3; y++) for (let x = 0; x < 160; x++) { chao++; if (!M[y * 160 + x]) livre++; }
  const cZ = copaZ(P.copa), KC = mascara(P, true), seat = (r) => P.mesas.find((m) => m.papel === r);
  const ir = P.andar.find((w) => w.de === "porta"), vai = P.andar.find((w) => w.para === "copa");
  const pxL = ir ? largura(KC, ir.pts, (x, y) => dentro(alvo(seat(ir.quem)), x, y)) : null;
  const pxC = vai ? largura(KC, vai.pts, (x, y, i) => dentro(alvo(seat(vai.quem)), x, y) || dentro(cZ, x, y) || i === vai.pts.length - 1) : null;
  const pills = P.mesas.flatMap((m) => [[m.papel, nomeBx(m)], ...(m.estado === "preso" ? [[m.papel, presoBx(m)]] : [])]);
  const sinal = P.mesas.filter((m) => m.estado === "escrever").map((m) => [m.papel, balaoBx(m)]);
  let nomeNome = 0, nomeBalao = 0;
  pills.forEach((p, i) => pills.slice(i + 1).forEach((q) => (nomeNome += +toca(p[1], q[1]))));
  pills.forEach((p) => sinal.forEach((q) => (nomeBalao += +toca(p[1], q[1]))));
  // figura a andar (12 × 19, pés em q) contra o nome dos outros, o próprio nome e o «preso?»
  const andaToca = new Set(), proprio = new Set(), preso = new Set();
  for (const w of P.andar) for (const q of trajecto(w.pts).f) { const b = [q.x - 6, q.y - 19, q.x + 6, q.y];
    for (const m of P.mesas) { if (toca(b, nomeBx(m))) (m.papel === w.quem ? proprio : andaToca).add(w.quem + "×" + m.papel);
      if (m.estado === "preso" && toca(b, presoBx(m))) preso.add(w.quem + "×" + m.papel); } }
  const ys = [...new Set(P.mesas.map((m) => m.y))].sort((a, b) => a - b);
  return { caso: P.caso, chaoLivre: Math.round((1000 * livre) / chao) / 10, corredor: { lugar: pxL == null ? null : um(pxL), copa: pxC == null ? null : um(pxC) },
    corredorPx: { lugar: pxL, copa: pxC }, porFila: ys.map((y) => P.mesas.filter((m) => m.y === y).length), altura: { u: P.h, px390: P.h }, scroll: P.h - 664,
    sobrepostos: { nomeNome, nomeBalao, andarNome: andaToca.size, andarNomeProprio: proprio.size, andarPreso: preso.size }, dobra: P.h - 664 <= 0 };
}
