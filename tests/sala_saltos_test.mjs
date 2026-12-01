// Sala 3/4 sem saltos no uso real (SPEC 0.7.1 ronda 2, CA-9…CA-14; ADR-026/027, adendas): copa com lugares fixos, excedente
// que não volta, saída 2 a 2 no fim da tarefa, gestor que sai a andar e a fila do vez(). Vistas sintéticas com a planta de
// teste G0 do tests/sala_andar_test.mjs (copiada); a camada DOM (fila, encadeamento) está no sala_andar_test.mjs.
// node --test tests/sala_saltos_test.mjs
import test from "node:test";
import assert from "node:assert/strict";

const AR = await import("../static/sala_arte.js"), SV = await import("../static/sala_vida.js");
const SEATS = { "product-owner": [27, 62], "architect": [91, 62], "tech-lead": [155, 62], "devops-engineer": [219, 62], "infra-engineer": [283, 62],
  "backend-engineer": [27, 140], "frontend-engineer": [91, 140], "test-engineer": [155, 140], "code-reviewer": [219, 140], "security-reviewer": [283, 140],
  "ajudante": [219, 210], "general": [283, 210] };
const DEV = { name: "Dev", lead: "tech-lead", seats: SEATS, optional: ["general", "ajudante"] };
const C0 = SV.copaDe("dev");
const G0 = { ...C0, ce: (s) => (s[1] > 150 ? null : SV.caminho(s)), pe: AR.peSecretaria, rc: (s) => [AR.recorte(s, 258), s[1] + 31],
  cc: (s, i) => (s[1] > 150 ? null : [...SV.caminho(s).slice(2).reverse(), [SV.pe(C0, i)[0], 200], SV.pe(C0, i)]),
  sc: (i) => [[19, 246], [SV.pe(C0, i)[0], 246], SV.pe(C0, i)], andam: () => undefined, parte() {},
  ex: (x, y) => `<rect class="ex34" x="${x}" y="${y}"/><g><rect/></g>` };
const D34 = { ...DEV, desenho: "dev", G: G0 };

const ag = (role, o = {}) => ({ role, active: false, finished: false, stuck: false, act: null, desc: "", ...o });
const fe = (role, min) => ag(role, { finished: true, end: `2026-12-01T10:${String(min).padStart(2, "0")}:00Z` });
const at = (role) => ag(role, { active: true, act: { kind: "editar" } });
const tarefa = (agents, o = {}) => ({ id: "t1", squad: "dev", running: true, status: "a correr", working: agents.filter((a) => a.active).map((a) => a.role), agents,
  lead: { act: null, stuck: false }, gh: { pr: null, ci: null }, ...o });
const v = (t, sala = D34, aprs = []) => SV.vista(t, "dev", sala, (r) => (SEATS[r] ? r : "general"), aprs);
const so = (tr, f = () => true) => tr.filter(f).map((x) => [x.alvo, x.transicao, x.poseFinal, x.ms, x.lugar]);

test("CA-11: 3/4 — o lugar no sofá não muda: quem volta ao trabalho deixa-o reservado, quem chega fica com um livre, quem volta à copa regressa ao seu", () => {
  const passos = [
    [fe("product-owner", 0), fe("architect", 1), at("backend-engineer")],
    [fe("product-owner", 0), at("product-owner"), fe("architect", 1), at("backend-engineer")], // o PO volta ao trabalho
    [fe("product-owner", 0), at("product-owner"), fe("architect", 1), fe("backend-engineer", 5)], // o backend chega à copa
    [fe("product-owner", 0), fe("product-owner", 6), fe("architect", 1), fe("backend-engineer", 5)], // o PO volta à copa
  ].map((a) => v(tarefa(a)));
  assert.deepEqual(passos.map((x) => x.copa), [["product-owner", "architect"], [null, "architect"], [null, "architect", "backend-engineer"],
    ["product-owner", "architect", "backend-engineer"]]);
  assert.equal(SV.poses(passos[1])["product-owner"], "sentado");
  for (const x of passos) { const l = x.copa.filter(Boolean); assert.equal(new Set(l.map((r) => SV.lugarCopa(x, r))).size, l.length); }
  for (let i = 1; i < passos.length; i++) for (const r of ["architect", "backend-engineer"]) {
    const [a, b] = [SV.lugarCopa(passos[i - 1], r), SV.lugarCopa(passos[i], r)];
    if (a != null && b != null) assert.equal(a, b, `${i} ${r}`);
  }
  // nenhuma transição «copa» (troca de lugar sem andar) e o PO anda nos dois sentidos com o mesmo lugar
  const trs = passos.slice(1).map((b, i) => SV.transicoes(passos[i], b));
  assert.deepEqual(trs.flatMap((tr) => so(tr, (x) => x.transicao === "copa")), []);
  assert.deepEqual(so(trs[0], (x) => x.alvo === "product-owner"), [["product-owner", "voltar", "sentado", 1500, 0]]);
  assert.deepEqual(so(trs[2], (x) => x.alvo === "product-owner"), [["product-owner", "ir-copa", "copa", 1500, 0]]);
  assert.equal(SV.rotulo(passos[1]), " · na copa: architect");
  // de frente fica como no main: copa pela última hora de fim, sem lugares reservados
  assert.deepEqual(v(tarefa([fe("product-owner", 0), at("product-owner"), fe("architect", 1), fe("backend-engineer", 5)]), DEV).copa, ["architect", "backend-engineer"]);
  assert.deepEqual(v(tarefa([fe("product-owner", 6), fe("architect", 1)]), DEV).copa, ["architect", "product-owner"]);
});

test("CA-12: 3/4 — o excedente da copa sai pela porta a andar e não volta ao sofá, mesmo com um lugar reservado vazio", () => {
  const D2 = { ...D34, G: { ...G0, n: 2 } }, V = (a) => v(tarefa(a), D2);
  const a = V([fe("product-owner", 0), fe("architect", 1), at("devops-engineer")]);
  const b = V([fe("product-owner", 0), fe("architect", 1), fe("devops-engineer", 2)]);
  const c = V([fe("product-owner", 0), at("product-owner"), fe("architect", 1), fe("devops-engineer", 2)]);
  assert.deepEqual([b.copa, c.copa], [["product-owner", "architect"], [null, "architect"]]);
  assert.deepEqual(so(SV.transicoes(a, b), (x) => x.alvo === "devops-engineer"), [["devops-engineer", "sair", "ausente", 1500, undefined]]);
  assert.equal(SV.poses(c)["devops-engineer"], "ausente");
  assert.deepEqual(so(SV.transicoes(b, c), (x) => x.alvo === "devops-engineer"), []);
});

test("CA-13: 3/4 — no fim da tarefa todos os da copa saem a andar pela porta (ninguém some do sofá); de frente só 2 andam", () => {
  const ags = [fe("product-owner", 0), fe("architect", 1), fe("backend-engineer", 2), fe("frontend-engineer", 3)];
  for (const [sala, n] of [[D34, 4], [DEV, 2]]) {
    const a = v(tarefa([...ags, at("test-engineer")]), sala), b = v(tarefa([...ags, fe("test-engineer", 4)], { running: false, status: "concluída" }), sala);
    const sai = so(SV.transicoes(a, b), (x) => x.transicao === "sair" && a.copa.includes(x.alvo));
    assert.equal(sai.length, 4);
    assert.equal(sai.filter((x) => x[3] > 0).length, n, sala === D34 ? "3/4" : "frente");
    if (sala === D34) assert.deepEqual(sai.map((x) => x[4]).sort(), [0, 1, 2, 3]);
  }
});

test("CA-14: 3/4 — aprovação resolvida sem tarefa: o gestor levanta-se e sai a andar; de frente baixa a mão como antes", () => {
  const APRS = [{ fonte: "geral", ficheiro: "a.md", titulo: "Pedido" }];
  assert.deepEqual(so(SV.transicoes(v(null, D34, APRS), v(null, D34))), [["tech-lead", "sair", "ausente", 1500, undefined]]);
  assert.deepEqual(so(SV.transicoes(v(null, DEV, APRS), v(null, DEV))), [["tech-lead", "baixar", "ausente", 300, undefined]]);
  // com a tarefa a correr baixa a mão e fica sentado (também em 3/4)
  assert.deepEqual(so(SV.transicoes(v(tarefa([]), D34, APRS), v(tarefa([]), D34))), [["tech-lead", "baixar", "sentado", 300, undefined]]);
});

test("CA-9: vez() — espera pelo 2.º fim mais tardio dos outros e pelo antecessor; o 2.º do render() ≥ 700 ms; nunca > 2 a andar", () => {
  assert.equal(SV.vez([], 0), 0);
  assert.equal(SV.vez([5000], 0), 0);
  assert.equal(SV.vez([5000, 3000], 1000), 2000);
  assert.equal(SV.vez([5000, 3000, 9000], 1000), 4000);
  assert.equal(SV.vez([0, 500], 1000), 0); // já acabaram
  assert.equal(SV.vez([1000], 0, 2000), 2000);
  assert.equal(SV.vez([], 0, 0, 1), 700);
  const f = [3, 1, 2];
  SV.vez(f, 0);
  assert.deepEqual(f, [3, 1, 2]); // pura
  // varrimento: 400 pedidos de 6 papéis em instantes e durações pseudo-aleatórios, 1 a 4 por render()
  let x = 7;
  const rnd = (n) => ((x = (x * 1103515245 + 12345) % 2 ** 31), x % n), fim = new Map(), troços = [];
  for (let agora = 0, k = 0; k < 400; agora += rnd(4000)) {
    for (let nv = 0, m = 1 + rnd(4); nv < m; nv++, k++) {
      const r = rnd(6), d = 2400 + rnd(12600), outros = [...fim].filter(([p]) => p !== r).map(([, t]) => t);
      const ini = agora + SV.vez(outros, agora, fim.get(r), nv);
      troços.push([ini, ini + d]);
      fim.set(r, ini + d);
    }
  }
  for (const [t] of troços) assert.ok(troços.filter(([a, b]) => a <= t && t < b).length <= 2, `${t}`);
});
