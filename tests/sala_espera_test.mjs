// Espera viva das figuras 3/4 (porta das partes puras do Office sala_espera_test, ADR-028): ritmo por lugar (ritmo()/vivo() do
// sala_arte.js), respirar (.ev-r) e pestanejar (.ev-o) só em quem está parado; nunca a andar. As regras do office.css e os
// lugares da planta real vêm com o sala_cima.js e o CSS (passos 7–8). node --test tests/sala_espera_test.mjs
import test from "node:test";
import assert from "node:assert/strict";

const AR = await import("../static/sala_arte.js");
const PENS = Object.keys(AR.PENTEADOS), T = (pen) => AR.tons({ c: "#3366cc", h: "#3b2a1a", s: "#c68642" }, pen), conta = (s, re) => (s.match(re) || []).length;
const dec1 = (v) => Math.abs(v * 10 - Math.round(v * 10)) < 1e-9;
// [r, rd, o, od]: intervalos, 1 casa decimal, atrasos em (−P; 0], ≤ 1 troca/s por figura (CA-19), piscar ≤ 160 ms
function valido(q, m = "") {
  const [r, rd, o, od] = q;
  assert.ok(q.every((v) => Number.isFinite(v) && dec1(v)), `${m} 1 casa decimal: ${q}`);
  assert.ok(r >= 3 && r <= 5 && o >= 3 && o <= 7, `${m} períodos: ${q}`);
  assert.ok(rd <= 0 && rd > -r && od <= 0 && od > -o, `${m} atrasos: ${q}`);
  assert.ok(2 / r + 2 / o <= 1 + 1e-9, `${m} ≤ 1 troca/s: ${q}`);
  assert.ok((1 - 0.98) * o <= 0.16, `${m} piscar ≤ 160 ms: ${q}`);
}
// centros (px) das secretárias da Dev e da genérica de 4 filas (grelha de 5 colunas, filas de 78 u desde y 62)
const centro = ([x, y]) => [(x + 5) >> 1, (y + 9) >> 1];
const QS = [27, 91, 155, 219, 283].flatMap((x) => [62, 140, 218, 296].map((y) => centro([x, y]))).map(([cx, cy]) => [cx - 8, cy - 25]);

test("ritmo(x, y) pura, determinista e nos intervalos; vivo() só com números", () => {
  for (const [x, y] of QS) {
    const q = AR.ritmo(x, y);
    assert.equal(q.length, 4);
    valido(q, `(${x}, ${y})`);
    assert.deepEqual(AR.ritmo(x, y), q);
    assert.equal(AR.vivo(x, y), ` style="--r:${q[0]}s;--rd:${q[1]}s;--o:${q[2]}s;--od:${q[3]}s"`);
  }
  assert.equal(AR.vivo(0, 0), "");
  assert.ok(new Set(QS.map(([x, y]) => AR.ritmo(x, y).join())).size >= QS.length - 2, "lugares com o mesmo ritmo");
});

test("figuraSvg: parado de frente respira e pestaneja; a trabalhar só pestaneja; de costas, de lado, palmas e andar nunca", () => {
  for (const pen of PENS) for (const q of ["sentado", "sofa", "pe", "mao"]) {
    const s = AR.figuraSvg(T(pen), pen, q, "b", 40, 30);
    assert.equal(conta(s, /class="ev-r"/g), 1, `${pen} ${q}`);
    assert.equal(conta(s, /class="ev-o"/g), 1, `${pen} ${q}`);
    assert.match(s, new RegExp(`<g class="ev-r"${AR.vivo(40, 30)}>(?:<path fill="[^"]+" d="[^"]+"/>)+<path class="ev-o" fill="[^"]+" d="[^"]+"/></g>$`), `${pen} ${q}`);
    const c = AR.figuraSvg(T(pen), pen, q, "b", 40, 30, true);
    assert.equal(conta(c, /ev-r/g), 0, `${pen} ${q} cab`);
    assert.match(c, /<g class="cab"[^>]*>(?:<path [^>]*\/>)+<path class="ev-o" [^>]*\/><\/g>$/, `${pen} ${q} cab`);
    assert.equal(conta(AR.figuraSvg(T(pen), pen, q, "b", 40, 30, false, false), /ev-/g), 0, `${pen} ${q} vida=false`);
    for (const d of ["c", "d", "e"]) assert.equal(conta(AR.figuraSvg(T(pen), pen, q, d, 40, 30), /ev-/g), 0, `${pen} ${q} ${d}`);
  }
  for (const q of ["palmasA", "palmasB", "dobra", "ergue", "cai", 0, 1, 2, 3]) assert.equal(conta(AR.figuraSvg(T("bone"), "bone", q, "b", 40, 30), /ev-/g), 0, String(q));
});

test("andarSvg sem espera viva (nem nos quadros finais sentado/sofá/de pé)", () => {
  for (const o of [{ de: "sentado", sentar: true }, { de: "sentado", sentar: "sofa" }, {}]) {
    const f = AR.linhaAndar([[100, 100], [100, 140], [140, 140]], o);
    assert.equal(conta(AR.andarSvg(f, T("bone"), "bone", [140, 140], 258, "x").html, /ev-/g), 0, JSON.stringify(o));
  }
});
