// Sala de frente (`vista: frente`, SPEC fase 7 CA-10 / D-9): o room() do index.html com o sala_vida.js real pinta o #sala igual
// byte a byte ao do main. Fixtures em tests/fixtures/sala_frente/ gravadas a partir do main; mais uma comparação ao vivo com o
// origin/main (salta sem ele). node --test tests/sala_frente_test.mjs
// Regravar (só a partir do main): GRAVAR=1 node --test tests/sala_frente_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import vm from "node:vm";
import { estadoDemo } from "../static/demo.js";
await import("../static/act.js"); // ACTIVIDADE (o index.html carrega-o antes)

const RAIZ = new URL("..", import.meta.url).pathname;
const FIX = new URL("./fixtures/sala_frente/", import.meta.url).pathname;
const AGORA = Date.parse("2026-11-30T10:09:00Z"); // demo de referência (P-5: estadoDemo com NOW fixo)
const git = (ref, f) => { try { return execFileSync("git", ["show", `${ref}:${f}`], { cwd: RAIZ, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return null; } };

// DOM mínimo para o sala_vida.js real (como no sala_cima_test do Office)
const el = () => ({ dataset: {}, style: {}, children: [], classList: { add() {}, remove() {} }, setAttribute() {}, append() {}, remove() {}, lastChild: null, innerHTML: "" });
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.document = { hidden: false, documentElement: { dataset: {} }, addEventListener() {}, createElementNS: el,
  createElement: () => { const d = el(); Object.defineProperty(d, "innerHTML", { set() { d.children = [el(), el(), el()]; } }); return d; } };

// nomes que o bloco usa mas que o index.html declara fora dele (só se o bloco não os declarar)
const FORA = { topo: "null", lat: "null", fab: "null", amb: "null", rp: "null", vida: "null", vidaP: "null", sv: "null", V: "null", AJ: "null",
  rot: "(s) => s", hA: "() => 0" };
// bloco do index.html da config até ao separador de salas (room() e tudo o que ele usa) num vm; vidaUrl = sala_vida.js a usar
async function harness(html, vidaUrl, cfg) {
  const i = html.indexOf("const ROLES = {"), j = html.indexOf("\n// separador de salas", i);
  assert.ok(i > 0 && j > i, "bloco do room() no index.html");
  const bloco = html.slice(i, j), decl = (n) => new RegExp(`(let|const|function)\\s[^;=]*\\b${n}\\b`).test(bloco);
  const pre = Object.entries(FORA).filter(([n]) => !decl(n)).map(([n, v]) => `let ${n} = ${v};`).join("");
  const vida = await import(`${vidaUrl}?v=${Math.random()}`);
  const q = el();
  const ctx = vm.createContext({ location: { hash: "", search: "" }, document: { querySelector: () => q, activeElement: null }, CSS: { escape: String }, console,
    ACTIVIDADE: globalThis.ACTIVIDADE });
  vm.runInContext(pre + bloco + `;aplicarCfg(__cfg);globalThis.__f = { vida: (v) => (vida = v), cor, nome: (r) => esc(rl(r).name), salas: () => SQS, ROOMS: () => ROOMS,
    pinta: (k, t, aprs) => { roomKey = k; vida?.render(t, k, R(), aprs, false); return room(t); } };`, Object.assign(ctx, { __cfg: cfg }));
  const f = ctx.__f;
  vida.iniciar({ raiz: el(), cor: f.cor, nome: f.nome, salas: f.salas, repintar() {}, abrir() {} });
  f.vida(vida);
  return f;
}

// ---- casos (todos com vista: frente; o main ignora a chave)
const CFG = { marca: "Squad Office", fuso: "Europe/Lisbon", utilizador: { nome: "Ana" }, projectos: [{ id: "exemplo", nome: "Exemplo" }],
  squads: [{ id: "dev", nome: "Dev", lead: "tech-lead", personagem: "Maestro", formato: "worktree", vista: "frente" },
    { id: "ops", nome: "Operações", lead: "sre", personagem: null, formato: "sessao", vista: "frente" },
    { id: "atendimento", nome: "Atendimento", lead: "responsavel", personagem: "Clara", formato: "sessao", vista: "frente" }] };
function casos() {
  const st = estadoDemo(AGORA, 1, CFG), tk = (id) => structuredClone(st.tasks.find((x) => x.id === id)), apr = st.aprovacoes;
  const dev = tk("demo-dev-1"), A0 = dev.agents[1];
  const ag = (role, o = {}) => ({ ...structuredClone(A0), role, desc: "tarefa de " + role, active: false, finished: false, act: null, ...o });
  const ci = tk("demo-dev-1"); ci.gh.ci = "vermelho"; ci.working = ["test-engineer"]; ci.agents.push(ag("test-engineer", { active: true, act: { kind: "testes", tool: "Bash", error: false, at: dev.started } }));
  const copa = tk("demo-dev-1"); copa.agents.push(ag("code-reviewer", { finished: true, end: "2026-11-30T09:59:00Z" }));
  copa.agents[1].finished = true; copa.agents[1].end = "2026-11-30T10:00:00Z";
  const gen = (n) => { const t = tk("demo-atendimento-1"); t.working = ["triagem"];
    t.agents = Array.from({ length: n }, (_, i) => ag(["triagem", "redaccao", "vigia", "faturas", "Explore", "agenda", "general-purpose", "respostas", "arquivo"][i], { active: i % 3 === 0, finished: i % 4 === 3 }));
    return t; };
  return {
    dev: ["dev", dev, apr], sessao: ["ops", tk("demo-ops-1"), []], "lead-desconhecido": ["atendimento", tk("demo-atendimento-1"), []],
    apagada: ["dev", tk("demo-dev-2"), []], vazia: ["dev", null, []], "ci-vermelho": ["dev", ci, []], copa: ["dev", copa, []],
    "generica-3": ["atendimento", gen(2), []], "generica-6": ["atendimento", gen(5), []], "generica-10": ["atendimento", gen(9), []],
  };
}
const nos = (svg) => (svg.match(/<[a-zA-Z]/g) || []).length; // elementos do <svg> (CA-21)

// main → pasta temporária (index.html, sala_vida.js e o que este importar)
function deRef(ref) {
  const html = git(ref, "static/index.html"), sv = git(ref, "static/sala_vida.js");
  if (!html || !sv) return null;
  const d = mkdtempSync(join(tmpdir(), "sala-frente-"));
  for (const f of ["sala_vida.js", ...[...sv.matchAll(/from "\.\/([\w.]+)"/g)].map((m) => m[1])]) writeFileSync(join(d, f), git(ref, "static/" + f) ?? "");
  return { html, vida: "file://" + join(d, "sala_vida.js") };
}

if (process.env.GRAVAR) {
  const m = deRef("main");
  assert.ok(m, "sem main");
  const f = await harness(m.html, m.vida, CFG);
  mkdirSync(FIX, { recursive: true });
  writeFileSync(join(FIX, "cfg.json"), JSON.stringify(CFG, null, 1) + "\n");
  for (const [nome, [sala, tarefa, aprovacoes]] of Object.entries(casos()))
    writeFileSync(join(FIX, nome + ".json"), JSON.stringify({ sala, tarefa, aprovacoes, nos: null, html: f.pinta(sala, tarefa, aprovacoes) }, null, 1) + "\n");
  for (const n of readdirSync(FIX).filter((x) => x !== "cfg.json")) { const o = JSON.parse(readFileSync(join(FIX, n), "utf8")); o.nos = nos(o.html); writeFileSync(join(FIX, n), JSON.stringify(o, null, 1) + "\n"); }
}

const HTML = readFileSync(new URL("../static/index.html", import.meta.url), "utf8"), VIDA = new URL("../static/sala_vida.js", import.meta.url).href;
const lidos = () => readdirSync(FIX).filter((n) => n !== "cfg.json").sort().map((n) => [n.slice(0, -5), JSON.parse(readFileSync(join(FIX, n), "utf8"))]);

test("CA-10: vista frente — #sala igual byte a byte às fixtures do main (Dev, sessão, lead desconhecido, apagada, CI vermelho, copa, genérica)", async () => {
  const cfg = JSON.parse(readFileSync(join(FIX, "cfg.json"), "utf8")), f = await harness(HTML, VIDA, cfg), L = lidos();
  assert.deepEqual(L.map(([n]) => n), Object.keys(casos()).sort());
  assert.ok(cfg.squads.every((s) => s.vista === "frente"));
  for (const [n, o] of L) {
    const h = f.pinta(o.sala, o.tarefa, o.aprovacoes);
    assert.equal(h, o.html, n);
    assert.equal(nos(h), o.nos, n);
  }
});

test("fixtures têm os sinais de cada caso (o que se guarda é o que a SPEC pede)", () => {
  const o = Object.fromEntries(lidos());
  assert.match(o.dev.html, /Maestro/);
  assert.match(o.sessao.html, /a correr|sessao/);
  assert.match(o["lead-desconhecido"].html, /Clara/);
  assert.match(o["lead-desconhecido"].html, /Biscate/);
  assert.match(o.apagada.html, /sala apagada/);
  assert.match(o["ci-vermelho"].html, /CI vermelho/);
  assert.match(o.copa.html, /— já entregou<\/title>/);
  assert.equal((o.copa.html.match(/— já entregou<\/title>/g) || []).length, 3);
});

test("frente igual ao origin/main ao vivo (salta sem origin/main)", async (t) => {
  const m = deRef("origin/main");
  if (!m) return t.skip("sem origin/main");
  const [a, b] = [await harness(m.html, m.vida, CFG), await harness(HTML, VIDA, CFG)];
  for (const [n, [sala, tarefa, aprs]] of Object.entries(casos())) assert.equal(b.pinta(sala, tarefa, aprs), a.pinta(sala, tarefa, aprs), n);
});
