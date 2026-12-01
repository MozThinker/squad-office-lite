// Sala com vida (SPEC lite-office-vida): funções puras de static/sala_vida.js e regras do office.css/index.html.
// node --test tests/sala_vida_test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (f) => readFileSync(new URL("../static/" + f, import.meta.url), "utf8");
const HTML = ler("index.html"), OCSS = ler("office.css"), MOD = ler("sala_vida.js");
const SV = await import("../static/sala_vida.js");

// sala como a do salasDe() do index.html (planta da Dev)
const SEATS = { "product-owner": [27, 62], "architect": [91, 62], "tech-lead": [155, 62], "devops-engineer": [219, 62], "infra-engineer": [283, 62],
  "backend-engineer": [27, 140], "frontend-engineer": [91, 140], "test-engineer": [155, 140], "code-reviewer": [219, 140], "security-reviewer": [283, 140],
  "ajudante": [219, 210], "general": [283, 210] };
const SALA = { name: "Dev", lead: "tech-lead", seats: SEATS, optional: ["general", "ajudante"] };
const roleOf = (r) => (SEATS[r] ? r : "general");
const ag = (role, o = {}) => ({ role, active: false, finished: false, stuck: false, act: null, desc: "", ...o });
const tarefa = (o = {}) => ({ id: "t1", squad: "dev", running: true, status: "a correr", working: [], agents: [], lead: { act: null, stuck: false },
  gh: { pr: null, ci: null }, ...o });
const vista = (t, ...r) => SV.vista(t, "dev", SALA, roleOf, ...r);

// ---- fase 1: gestos por ferramenta

test("CA-4: iconeMonitor dá 7 grelhas 5×4 distintas e um genérico; monitorSvg(null) = desligado", () => {
  const kinds = ["ler", "editar", "terminal", "testes", "web", "delegar", "pensar"];
  const gs = kinds.map((k) => SV.iconeMonitor(k).join("/"));
  assert.equal(new Set([...gs, SV.GENERICO.join("/")]).size, 8);
  for (const k of [...kinds, "pr_aberto", "ci_vermelho", "push", "xpto", undefined]) {
    const g = SV.iconeMonitor(k);
    assert.equal(g.length, 4);
    for (const l of g) assert.match(l, /^[#.]{5}$/);
  }
  for (const k of ["pr_aberto", "pr_integrado", "ci_vermelho", "push", "xpto", "", undefined]) assert.deepEqual(SV.iconeMonitor(k), SV.GENERICO, String(k));
  assert.equal(SV.monitorSvg(null, 10, 20), '<rect x="10" y="20" width="5" height="4" fill="#263238"/>');
  const on = SV.monitorSvg("ler", 10, 20);
  assert.match(on, /^<rect x="10" y="20" width="5" height="4" fill="#eceff1"\/>/);
  assert.equal((on.match(/#37474f/g) || []).length, SV.iconeMonitor("ler").join("").split("#").length - 1);
});

test("UX A4: ícones do monitor por cor (a 390 px): testes verde, terminal escuro, ler/web página clara, o resto azul; cores fixas", () => {
  const ecra = (k) => SV.coresMonitor(k)[0], tinta = (k) => SV.coresMonitor(k)[1];
  assert.equal(ecra("testes"), "#66bb6a");
  assert.equal(ecra("terminal"), "#000000");
  assert.equal(ecra("ler"), ecra("web"));
  assert.notEqual(tinta("ler"), tinta("web"));
  for (const k of ["editar", "delegar", "pensar", "pr_aberto", "xpto", "", undefined]) assert.deepEqual(SV.coresMonitor(k), ["#4fc3f7", "#0d47a1"], String(k));
  assert.equal(new Set(["testes", "terminal", "ler", "editar"].map(ecra)).size, 4);
  // ligado ≠ desligado (#263238), também no terminal escuro; tinta ≠ ecrã em todos
  for (const k of ["ler", "editar", "terminal", "testes", "web", "delegar", "pensar", "push"]) {
    assert.notEqual(ecra(k), "#263238", k);
    assert.notEqual(ecra(k), tinta(k), k);
    assert.match(SV.monitorSvg(k, 0, 0), new RegExp(`^<rect x="0" y="0" width="5" height="4" fill="${ecra(k)}"/>`), k);
  }
});

test("CA-5: só está na sala quem a tarefa chamou e não acabou; o gestor enquanto a tarefa corre", () => {
  const t = tarefa({ working: ["backend-engineer", "Explore"],
    agents: [ag("backend-engineer", { active: true, act: { kind: "editar" } }), ag("Explore", { active: true }), ag("architect", { finished: true }),
      ag("code-reviewer")] });
  const P = SV.poses(vista(t));
  assert.equal(P["tech-lead"], "sentado");
  assert.equal(P["backend-engineer"], "sentado");
  assert.equal(P.general, "sentado");          // tipo desconhecido → Biscate
  assert.equal(P["code-reviewer"], "sentado"); // chamado, à espera (não acabou)
  assert.equal(P.architect, "copa");            // acabou com a tarefa a correr: vai para a copa (fase 6, ADR-027)
  for (const r of ["product-owner", "devops-engineer", "frontend-engineer", "test-engineer", "security-reviewer", "ajudante"]) assert.equal(P[r], "ausente", r);
  const V = vista(t);
  assert.equal(V.kinds["backend-engineer"], "editar");
  assert.deepEqual(V.feitos, ["architect"]);
  // «a preparar» (ADR-025) conta como sala com tarefa
  assert.equal(SV.poses(vista(tarefa({ running: false, status: "a preparar" })))["tech-lead"], "sentado");
});

test("CA-6: nenhuma animação da sala em ciclo eterno com menos de 1 s; mãos e ecrã deixam de piscar", () => {
  const css = OCSS.replace(/\/\*.*?\*\//gs, "");
  for (const [, sel, d] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/svg|#office|#sala-vida/.test(sel)) continue;
    const a = d.match(/animation:\s*([^;]+)/);
    if (!a || !/infinite/.test(a[1])) continue;
    if (/^svg \.sv-(escrever|devagar) \.sv-t[ab]$/.test(sel.trim())) continue; // mãos a escrever: excepção do dono do produto (adenda ao ADR-026; sala_typing_test)
    if (/^(svg \.ev-[ro]|\.v34 \.am)$/.test(sel.trim()) && /^\S+ var\(--[rot]\) /.test(a[1])) continue; // 3/4: ≥ 3 s (sala_cima_test) e ≥ 2 s (sala_cenario_test)
    const dur = a[1].match(/(\d*\.?\d+)(m?s)/);
    assert.ok(dur && (dur[2] === "ms" ? +dur[1] / 1000 : +dur[1]) >= 1, sel.trim());
  }
  assert.doesNotMatch(css, /\.typeA[^{]*\{[^}]*blink/);
  assert.doesNotMatch(css, /\.glow/);
  assert.doesNotMatch(HTML, /"glow"/);
});

test("CA-21: sala_vida.js só por import() na pintura e sem <script src>", () => {
  assert.match(HTML, /vidaP \|\|= import\("\.\/sala_vida\.js"\)/);
  assert.doesNotMatch(HTML, /<script[^>]+sala_vida/);
  assert.match(HTML, /<section id="office" aria-label="Escritório da squad"><div id="sala"><\/div><\/section>/);
});

// ---- fase 2: «precisa de ti»

const apr = (ficheiro, o = {}) => ({ fonte: "geral", ficheiro, titulo: "Pedido " + ficheiro, criado: "2026-11-20", abertas: 1, squad: null, ...o });
const APRS = [{ fonte: "geral", ficheiro: "a.md", titulo: "Pedido a.md" }];

test("CA-8: aprovacoesDaSala pela squad; null ou desconhecida → 1.ª sala; só abertas; mais antiga primeiro", () => {
  const r = SV.aprovacoesDaSala([apr("c.md", { criado: "2026-11-22", squad: "notas" }), apr("b.md", { squad: "xpto" }), apr("a.md", { criado: "2026-11-19" }),
    apr("z.md", { abertas: 0 }), apr("n.md", { criado: "2026-11-18", squad: "notas" }), apr("d.md", { squad: "dev" })], ["dev", "notas"]);
  assert.deepEqual(r.dev.map((p) => p.ficheiro), ["a.md", "b.md", "d.md"]);
  assert.deepEqual(r.notas.map((p) => p.ficheiro), ["n.md", "c.md"]);
  assert.deepEqual(SV.aprovacoesDaSala(undefined, ["dev"]), { dev: [] });
  assert.deepEqual(SV.aprovacoesDaSala([apr("x.md", { squad: undefined })], ["dev", "notas"]).dev.length, 1); // antes da frente B (sem campo)
});

test("CA-9: com aprovação o gestor fica de mão no ar, também sem tarefa (só ele aparece)", () => {
  const P = SV.poses(vista(null, APRS));
  assert.equal(P["tech-lead"], "mao-no-ar");
  assert.deepEqual(Object.entries(P).filter(([, p]) => p !== "ausente").map(([r]) => r), ["tech-lead"]);
  assert.equal(SV.poses(vista(tarefa(), APRS))["tech-lead"], "mao-no-ar");
  assert.equal(SV.poses(vista(null))["tech-lead"], "ausente");
});

test("CA-1 (aprovações): levantar + 5 pulsos ao aparecer; baixar ao acabar; ao carregar só a pose final", () => {
  const sem = vista(tarefa()), com = vista(tarefa(), APRS);
  assert.deepEqual(SV.transicoes(sem, com), [{ alvo: "tech-lead", transicao: "levantar", poseFinal: "mao-no-ar", ms: 300 },
    { alvo: "!", transicao: "pulsos", poseFinal: "fixo", ms: 10000 }]);
  assert.deepEqual(SV.transicoes(com, sem), [{ alvo: "tech-lead", transicao: "baixar", poseFinal: "sentado", ms: 300 }]);
  assert.deepEqual(SV.transicoes(vista(null, APRS), vista(null)), [{ alvo: "tech-lead", transicao: "baixar", poseFinal: "ausente", ms: 300 }]);
  assert.ok(SV.transicoes(null, com).every((x) => x.transicao === "pose" && x.ms === 0));
  assert.deepEqual(SV.transicoes(com, com), []);
});

test("CA-11: só o «!» do gestor usa âmbar com animação; o «preso?» fica fixo", () => {
  const css = OCSS.replace(/\/\*.*?\*\//gs, "");
  const regras = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, s, d]) => [s.trim(), d]);
  for (const [s, d] of regras) if (/--warn|#ffb74d|#ffa000/i.test(d)) assert.doesNotMatch(d, /animation/, s);
  assert.deepEqual(regras.filter(([s, d]) => /animation/.test(d) && /sv-pulso/.test(s)).map(([s]) => s), ["#sala-vida .sv-pulso"]);
  assert.equal(MOD.split("#ffb74d").length - 1, 1);
  assert.doesNotMatch(MOD, /#ffa000|--warn/);
  for (const [s, d] of regras) if (/\.tag\b/.test(s)) assert.doesNotMatch(d, /animation/, s);
});

test("CA-24: rótulo «precisa de ti: N aprovação(ões)»", () => {
  assert.equal(SV.rotulo(vista(tarefa())), "");
  assert.equal(SV.rotulo(vista(tarefa(), APRS)), " · precisa de ti: 1 aprovação");
  assert.equal(SV.rotulo(vista(tarefa(), [...APRS, { ...APRS[0], ficheiro: "b.md" }])), " · precisa de ti: 2 aprovações");
});

test("CA-25: o gestor é um <button> na camada, rótulo por setAttribute, keydown sem chegar ao #office e alvo de 44 px no toque", () => {
  assert.match(MOD, /<button type="button" class="sv-gestor" hidden><\/button>/);
  assert.match(MOD, /btn\.setAttribute\("aria-label", "Abrir aprovação: " \+ V\.aprs\[0\]\.titulo\)/);
  assert.match(MOD, /btn\.onkeydown = \(e\) => \{ if \(e\.key === "Enter" \|\| e\.key === " "\) e\.stopPropagation\(\); \}/);
  assert.doesNotMatch(MOD, /innerHTML = [^;]*titulo/);
  const toque = OCSS.match(/@media \(pointer: coarse\) \{(.*?)\n\}/s)[1];
  assert.match(toque, /#sala-vida \.sv-gestor \{ min-width: 44px; min-height: 44px; \}/);
  assert.match(OCSS, /#sala-vida \.sv-gestor:focus-visible \{ outline: 2px solid var\(--focus\)/);
});

test("CA-16 (de pé): grelhas com 10 colunas, 14 linhas e só .hsecpb", () => {
  for (const k of ["DE_PE", "MAO_NO_AR"]) {
    const g = SV.GRELHAS[k];
    assert.equal(g.length, 14, k);
    for (const l of g) assert.match(l, /^[.hsecpb]{10}$/, k);
  }
  assert.notDeepEqual(SV.GRELHAS.DE_PE, SV.GRELHAS.MAO_NO_AR);
  const s = SV.grelhaSvg(["h.", ".p"], { h: "#111111" }, 3, 4);
  assert.equal(s, '<rect x="3" y="4" width="1" height="1" fill="#111111"/><rect x="4" y="5" width="1" height="1" fill="#37474f"/>');
});

// ---- fase 3: festa e alarme

test("CA-1 (PR/CI): casa PR, confete e palmas; faixa do integrado; feixe e véu do CI; Testes de pé", () => {
  const T = (gh, o = {}) => tarefa({ gh, working: ["test-engineer"], agents: [ag("test-engineer", { active: true, act: { kind: "testes" } })], ...o });
  assert.deepEqual(SV.transicoes(vista(T({ pr: null, ci: null })), vista(T({ pr: "aberto", ci: null }))), [
    { alvo: "quadro", transicao: "casa-pr", poseFinal: "cheia", ms: 0 }, { alvo: "tech-lead", transicao: "confete", poseFinal: "sentado", ms: 1500 },
    { alvo: "tech-lead", transicao: "palmas", poseFinal: "sentado", ms: 1200 }]);
  assert.deepEqual(SV.transicoes(vista(T({ pr: "aberto", ci: null })), vista(T({ pr: "integrado", ci: null }))),
    [{ alvo: "quadro", transicao: "faixa", poseFinal: "integrado", ms: 3000 }]);
  assert.deepEqual(SV.transicoes(vista(T({ pr: null, ci: "verde" })), vista(T({ pr: null, ci: "vermelho" }))), [
    { alvo: "test-engineer", transicao: "levantar", poseFinal: "de-pe", ms: 300 },
    { alvo: "porta", transicao: "feixe", poseFinal: "oculto", ms: 3000 }, { alvo: "sala", transicao: "veu-ci", poseFinal: "vermelho", ms: 0 }]);
  assert.deepEqual(SV.transicoes(vista(T({ pr: null, ci: "vermelho" })), vista(T({ pr: null, ci: "verde" }))), [
    { alvo: "test-engineer", transicao: "sentar", poseFinal: "sentado", ms: 300 }, { alvo: "sala", transicao: "veu-ci", poseFinal: "normal", ms: 300 }]);
  // P-3: com o Testes ausente ninguém se levanta
  assert.equal(SV.poses(vista(tarefa({ gh: { pr: null, ci: "vermelho" } })))["test-engineer"], "ausente");
  // gestor de mão no ar não bate palmas
  assert.ok(!SV.transicoes(vista(T({ pr: null, ci: null }), APRS), vista(T({ pr: "aberto", ci: null }), APRS)).some((x) => x.transicao === "palmas"));
});

test("CA-12: alvoConfete = quem tem pr_aberto agora, senão na sondagem anterior, senão o gestor; caixa ≤ 10 % da sala", () => {
  const com = (r) => vista(tarefa({ working: [r], agents: [ag(r, { active: true, act: { kind: "pr_aberto" } })] }));
  assert.equal(SV.alvoConfete(com("backend-engineer"), vista(tarefa())), "backend-engineer");
  assert.equal(SV.alvoConfete(vista(tarefa()), com("code-reviewer")), "code-reviewer");
  assert.equal(SV.alvoConfete(vista(tarefa()), vista(tarefa())), "tech-lead");
  assert.equal(SV.alvoConfete(vista(tarefa()), null), "tech-lead");
  assert.ok((48 * 60) / (320 * 258) <= 0.1);
  assert.match(MOD, /x0 = sx - 16 \+ Math\.random\(\) \* 38, y0 = sy - 11 \+ Math\.random\(\) \* 12/);
});

test("CA-13: o feixe do CI não roda sempre: 2 voltas de 1,5 s em steps e desaparece; ≤ 7 % da sala; sem som novo", () => {
  const css = OCSS.replace(/\/\*.*?\*\//gs, "");
  assert.match(css, /svg \.beam, #sala-vida \.sv-feixe \{ transform-origin: 19px 198px; \}/);
  assert.match(css, /#sala-vida \.sv-feixe \{ animation: spin 1\.5s steps\(8\) 2; \}/);
  // UX A3: com a sala com vida (data-luz) o feixe parado nunca fica estacionado sobre uma secretária
  assert.match(css, /#office\[data-luz\] \.beam \{ opacity: 0; \}/);
  const [, x0, y0, x1, y1, , y2] = MOD.match(/<path d="M(\d+) (\d+) L(\d+) (\d+) L(\d+) (\d+) Z" fill="#ff1744"/).map(Number);
  assert.ok(x1 <= 190 && (Math.abs(y2 - y1) * (x1 - x0)) / 2 / (320 * 258) <= 0.07, `feixe M${x0} ${y0} L${x1} ${y1}`);
  assert.doesNotMatch(css, /\.beam[^{]*\{[^}]*infinite/);
  assert.doesNotMatch(ler("som.js"), /pr_aberto|feixe/);
});

test("CA-16 (palmas): 2 fotogramas 10×14 diferentes", () => {
  const [a, b] = SV.GRELHAS.PALMAS;
  for (const g of [a, b]) { assert.equal(g.length, 14); for (const l of g) assert.match(l, /^[.hsecpb]{10}$/); }
  assert.notDeepEqual(a, b);
});

// ---- fase 4: entradas e saídas

test("CA-14: filaAndar nunca põe mais de 2 a andar; saídas primeiro; os outros vão logo para a pose final", () => {
  const e = ["a", "b", "c", "d", "e"];
  assert.deepEqual(SV.filaAndar(e, []), { andar: ["a", "b"], directo: ["c", "d", "e"] });
  assert.deepEqual(SV.filaAndar(e, [], 1), { andar: ["a"], directo: ["b", "c", "d", "e"] });
  assert.deepEqual(SV.filaAndar(e, [], 2).andar, []);
  assert.deepEqual(SV.filaAndar(["a"], ["x"]), { andar: ["x", "a"], directo: [] });
  // 5 chamados de uma vez: 2 entram a andar (1500 ms), 3 aparecem sentados (0 ms)
  const cinco = ["backend-engineer", "frontend-engineer", "test-engineer", "code-reviewer", "security-reviewer"];
  const tr = SV.transicoes(vista(tarefa()), vista(tarefa({ working: cinco, agents: cinco.map((r) => ag(r, { active: true })) })));
  assert.deepEqual(tr.map((x) => [x.alvo, x.transicao, x.poseFinal, x.ms]), cinco.map((r, i) => [r, "entrar", "sentado", i < 2 ? 1500 : 0]));
  assert.ok(SV.transicoes(vista(tarefa()), vista(tarefa({ working: cinco, agents: cinco.map((r) => ag(r, { active: true })) })), { aAndar: 2 }).every((x) => x.ms === 0));
});

test("CA-1 (entrar/sair): quem é chamado entra; quem acaba vai para a copa (e volta); o gestor entra quando a sala vazia ganha tarefa", () => {
  const a = vista(tarefa({ working: ["backend-engineer"], agents: [ag("backend-engineer", { active: true })] }));
  const b = vista(tarefa({ working: [], agents: [ag("backend-engineer", { finished: true })] }));
  assert.deepEqual(SV.transicoes(a, b), [{ alvo: "backend-engineer", transicao: "ir-copa", poseFinal: "copa", ms: 1500, lugar: 0 }]);
  assert.deepEqual(SV.transicoes(b, a), [{ alvo: "backend-engineer", transicao: "voltar", poseFinal: "sentado", ms: 1500, lugar: 0 }]);
  assert.deepEqual(SV.transicoes(vista(tarefa()), a), [{ alvo: "backend-engineer", transicao: "entrar", poseFinal: "sentado", ms: 1500 }]);
  assert.ok(SV.transicoes(vista(null), vista(tarefa({ running: false, status: "a preparar" })))
    .some((x) => x.alvo === "tech-lead" && x.transicao === "entrar" && x.ms === 1500));
  // outra sala ou outra tarefa: só poses finais
  assert.ok(SV.transicoes(a, { ...b, sala: "notas" }).every((x) => x.transicao === "pose" && x.ms === 0));
  assert.ok(SV.transicoes(vista(tarefa({ id: "t0" })), a).every((x) => x.transicao === "pose" && x.ms === 0));
});

test("CA-15: camada própria #sala-vida fora do SVG refeito; um andarilho por papel; sai o voo", () => {
  assert.match(HTML, /setHtml\(\$\("#sala"\), room\(t\)\);/);
  assert.match(MOD, /A\.raiz\.append\(c\)/);
  assert.match(MOD, /andam\.get\(r\)\?\.\(\);/);
  assert.match(MOD, /\.animate\([^;]*easing: "steps\(12\)"/);
  for (const x of ["function fly(", "prevWorking", 'id="fly"', "newPr", "function confetti("]) assert.ok(!HTML.includes(x), x);
  assert.doesNotMatch(OCSS, /#fly/);
  // idempotente: a mesma vista não dá transições
  const v = vista(tarefa({ working: ["architect"], agents: [ag("architect", { active: true, act: { kind: "ler" } })] }));
  assert.deepEqual(SV.transicoes(v, structuredClone(v)), []);
});

test("CA-16 (andar) e caminho: 2 fotogramas 10×16; da porta ao lugar só com segmentos rectos, nos 12 lugares", () => {
  const [a, b] = SV.GRELHAS.ANDAR;
  for (const g of [a, b]) { assert.equal(g.length, 16); for (const l of g) assert.match(l, /^[.hsecpb]{10}$/); }
  assert.notDeepEqual(a, b);
  for (const [r, [x, y]] of Object.entries(SEATS)) {
    const c = SV.caminho([x, y]);
    assert.deepEqual(c[0], [19, 246], r);
    assert.deepEqual(c.at(-1), [x + 5, y - 10], r);
    for (let i = 1; i < c.length; i++) assert.ok(c[i][0] === c[i - 1][0] || c[i][1] === c[i - 1][1], r);
    for (let i = 1; i < c.length; i++) assert.notDeepEqual(c[i], c[i - 1], r);
  }
  assert.equal(SV.caminho([219, 210]).length, 3);
});

// ---- fase 5: ciclo da sala e transversais

test("CA-1 (luz): acende quando a sala vazia ganha tarefa; apaga depois de quem sai a andar", () => {
  const corre = vista(tarefa({ working: ["architect"], agents: [ag("architect", { active: true })] }));
  const fim = vista(tarefa({ running: false, status: "concluída", agents: [ag("architect", { finished: true })] }));
  assert.deepEqual(SV.transicoes(vista(null), vista(tarefa())), [{ alvo: "sala", transicao: "acender", poseFinal: "acesa", ms: 400 },
    { alvo: "tech-lead", transicao: "entrar", poseFinal: "sentado", ms: 1500 }]);
  assert.deepEqual(SV.transicoes(corre, fim), [{ alvo: "architect", transicao: "sair", poseFinal: "ausente", ms: 1500 },
    { alvo: "tech-lead", transicao: "sair", poseFinal: "ausente", ms: 1500 },
    { alvo: "sala", transicao: "apagar", poseFinal: "apagada", ms: 400, atraso: 1500 }]);
  assert.deepEqual(SV.transicoes(corre, fim, { aAndar: 2 }).at(-1), { alvo: "sala", transicao: "apagar", poseFinal: "apagada", ms: 400, atraso: 0 });
});

test("CA-2: nenhuma duração passa 3 s (salvo os 5 pulsos de 10 s); nada infinito no módulo", () => {
  const T = (o) => tarefa({ working: ["test-engineer", "code-reviewer"], agents: [ag("test-engineer", { active: true }), ag("code-reviewer", { active: true, act: { kind: "pr_aberto" } })], ...o });
  const estados = [vista(null), vista(null, APRS), vista(tarefa()), vista(T({ gh: { pr: "aberto", ci: "vermelho" } }), APRS), vista(T({ gh: { pr: "integrado", ci: "verde" } })),
    vista(T({ running: false, status: "concluída" })), vista(tarefa({ running: false, status: "a preparar" }), APRS)];
  let n = 0;
  for (const a of estados) for (const b of estados) for (const x of SV.transicoes(a, b)) {
    n++;
    if (x.transicao === "pulsos") assert.equal(x.ms, SV.PULSOS_MS);
    else assert.ok((x.atraso || 0) + x.ms <= SV.MAX_MS, JSON.stringify(x));
  }
  assert.ok(n > 20);
  assert.doesNotMatch(MOD, /infinite|iterations: Infinity/);
});

test("CA-3: tarefa terminada vista do histórico: sala apagada, cadeiras vazias, ✓ em quem foi usado, sem transição", () => {
  const t = tarefa({ running: false, status: "concluída", agents: [ag("architect", { finished: true }), ag("backend-engineer")] });
  const V = vista(t);
  assert.equal(V.comTarefa, false);
  assert.deepEqual(V.feitos, V.usados);
  assert.ok(Object.values(SV.poses(V)).every((p) => p === "ausente"));
  const tr = SV.transicoes(null, V);
  assert.ok(tr.every((x) => x.transicao === "pose" && x.ms === 0));
  assert.deepEqual(tr.at(-1), { alvo: "sala", transicao: "pose", poseFinal: "apagada", ms: 0 });
  assert.match(HTML, /task\.agents\.filter\(\(a\) => a\.finished \|\| !task\.running\)/);
});

test("CA-17: luzSala dá 4 combinações distintas no que se vê; apagada nunca usa a camada da noite", () => {
  const ls = [[true, false], [true, true], [false, false], [false, true]].map(([comTarefa, noite]) => SV.luzSala({ comTarefa, noite }));
  assert.equal(new Set(ls.map((l) => `${l.luz}/${l.veu}/${l.candeeiros}/${l.janela}`)).size, 4);
  assert.doesNotMatch(MOD, /amb-n"|luz-\$\{|className/); // sem classes luz-* mortas; a luz vê-se pelo data-luz do #office
  assert.deepEqual(ls.map((l) => [l.luz, l.veu, l.candeeiros, l.janela]),
    [["acesa", false, false, "clara"], ["acesa", false, true, "escura"], ["apagada", true, false, "clara"], ["apagada", true, false, "escura"]]);
  assert.match(OCSS, /#office\[data-luz="apagada"\] \.sv-veu \{ opacity: \.5; \}/);
  assert.match(OCSS, /#office\[data-luz="apagada"\] \.amb-l \{ opacity: 0; \}/);
  // véu: buraco só na secretária do gestor de mão no ar (CA-9)
  assert.doesNotMatch(SV.veuSvg(258, null), /z M|zM/);
  assert.match(SV.veuSvg(258, [155, 62]), /zM136 51h48v60h-48z"/);
});

test("CA-19/CA-20: parado (reduzir movimento, Animações desligado, separador escondido) → só poses finais", () => {
  assert.equal(SV.parado({ reduz: true }), true);
  assert.equal(SV.parado({ anim: "off" }), true);
  assert.equal(SV.parado({ oculto: true }), true);
  assert.equal(SV.parado({ anim: "on" }), false);
  const a = vista(tarefa()), b = vista(tarefa({ gh: { pr: "aberto", ci: "vermelho" }, working: ["test-engineer"], agents: [ag("test-engineer", { active: true })] }), APRS);
  const tr = SV.transicoes(a, b, { parado: true });
  assert.ok(tr.every((x) => x.transicao === "pose" && x.ms === 0));
  assert.deepEqual(Object.fromEntries(tr.map((x) => [x.alvo, x.poseFinal])), { ...SV.poses(b), sala: "acesa" });
  assert.match(MOD, /document\.addEventListener\("visibilitychange", \(\) => \{ oculto\(\); if \(!document\.hidden\) ant = null; concluir\(\); \}\)/);
});

test("CA-24: rótulo «sala apagada» e «precisa de ti» podem coexistir", () => {
  assert.equal(SV.rotulo(vista(null)), " · sala apagada");
  assert.equal(SV.rotulo(vista(null, APRS)), " · sala apagada · precisa de ti: 1 aprovação");
  assert.equal(SV.rotulo(vista(tarefa({ running: false, status: "a preparar" }))), "");
  assert.match(HTML, /\$\{V \? V\.rotuloSala\(\) : ""\}/);
});

test("CA-21: animações da sala só com transform/opacity e steps(); WAAPI do módulo com steps()", () => {
  const css = OCSS.replace(/\/\*.*?\*\//gs, "");
  const kf = Object.fromEntries([...css.matchAll(/@keyframes ([\w-]+) \{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)].map(([, n, c]) => [n, c]));
  const usados = new Set();
  for (const [, sel, d] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/svg|#sala-vida|#office/.test(sel)) continue;
    const a = d.match(/animation:\s*([^;]+)/), t = d.match(/transition:\s*([^;]+)/);
    if (a && !/none/.test(a[1])) { assert.match(a[1], /steps\(/, sel.trim()); usados.add(a[1].trim().split(/\s+/)[0]); }
    if (t && /sv-veu/.test(sel)) assert.match(t[1], /^opacity [^,]*steps\(/, sel.trim());
  }
  assert.ok(usados.size >= 6);
  for (const n of usados) {
    assert.ok(kf[n], n);
    for (const [, p] of kf[n].matchAll(/([\w-]+)\s*:/g)) assert.ok(["transform", "opacity"].includes(p), `${n}: ${p}`);
  }
  // de frente steps(12); o andar 3/4 (andarSvg) leva keyframes em degrau (step-end, tests/sala_andar_test.mjs)
  for (const m of MOD.matchAll(/\.animate\(/g)) assert.match(MOD.slice(m.index, MOD.indexOf(");", m.index)), /steps\(12\)|^\.animate\(a\.vis\[i\], /);
  assert.ok(HTML.length <= 95106);
});

// ---- revisão (CR-1, CR-3, CR-4): a parte DOM com um DOM falso mínimo; cada teste importa um módulo novo (estado próprio)

async function camadaFalsa() {
  const M = await import(`../static/sala_vida.js?dom=${Math.random()}`);
  const efeitos = [], ouvintes = {};
  const el = () => ({ dataset: {}, style: {}, children: [], classList: { add() {}, remove() {} }, lastChild: { classList: { add() {}, remove() {} } }, setAttribute() {}, remove() {}, animate() {},
    append(...c) { this.children.push(...c); } });
  const svg = el(), btn = el();
  svg.append = (g) => efeitos.push(g);
  globalThis.matchMedia = () => ({ matches: false });
  globalThis.document = { hidden: false, documentElement: { dataset: {} }, addEventListener: (n, f) => (ouvintes[n] = f),
    createElement: () => { const d = el(); Object.defineProperty(d, "innerHTML", { set() { d.children = [svg, btn]; } }); return d; },
    createElementNS: el };
  const raiz = el();
  M.iniciar({ raiz, cor: () => ({}), nome: (r) => r, salas: () => ["dev"], repintar() {}, abrir() {} });
  const render = (t, animate = true) => M.render(t, "dev", SALA, [], animate);
  return { M, efeitos, ouvintes, btn, raiz, render };
}
const HIST = tarefa({ id: "h1", running: false, status: "integrado", gh: { pr: "integrado", ci: "vermelho" }, agents: [ag("test-engineer", { finished: true })] });

test("CR-1: tarefa do histórico que reaparece (sala vazia → histórico com PR integrado e CI vermelho) = só poses finais", async () => {
  const tr = SV.transicoes(vista(null), vista(HIST));
  assert.ok(tr.every((x) => x.transicao === "pose" && x.ms === 0));
  assert.deepEqual(tr.at(-1), { alvo: "sala", transicao: "pose", poseFinal: "apagada", ms: 0 });
  // a partir da sala vazia continua a animar quando a tarefa corre (ou está a preparar)
  assert.ok(SV.transicoes(vista(null), vista(tarefa())).some((x) => x.transicao === "acender"));
  assert.ok(SV.transicoes(vista(null), vista(tarefa({ running: false, status: "a preparar" }))).some((x) => x.transicao === "acender"));
  const d = await camadaFalsa();
  d.render(null); d.render(HIST);
  assert.equal(d.efeitos.length, 0); // sem faixa, feixe nem confete
  assert.equal(d.raiz.dataset.luz, "apagada");
  d.M.concluir();
});

test("CR-1: paint(false) (pesquisa, período, clique) passa animate ao render(): só pose final; a sondagem anima", async () => {
  assert.match(HTML, /vida\?\.render\(t, roomKey, R\(\), vivo\.aprovacoes, animate\)/);
  const a = tarefa(), b = tarefa({ gh: { pr: "integrado", ci: "vermelho" } });
  const d = await camadaFalsa();
  d.render(a); d.render(b, false);
  assert.equal(d.efeitos.length, 0);
  d.render(a); d.render(b);
  assert.ok(d.efeitos.length >= 2); // faixa e feixe
  d.M.concluir();
});

test("CR-3: ao voltar ao separador a próxima render só mostra a pose final (os eventos perdidos não se repetem)", async () => {
  const a = tarefa(), b = tarefa({ gh: { pr: "integrado", ci: "vermelho" } });
  const d = await camadaFalsa();
  d.render(a);
  document.hidden = true; d.ouvintes.visibilitychange();
  document.hidden = false; d.ouvintes.visibilitychange();
  d.render(b);
  assert.equal(d.efeitos.length, 0);
  assert.equal(d.raiz.dataset.luz, "acesa");
  d.M.concluir();
});

test("CR-4: o keydown do gestor só pára Enter e Espaço (os atalhos do documento continuam)", async () => {
  const d = await camadaFalsa();
  const parou = (key) => { let p = false; d.btn.onkeydown({ key, stopPropagation: () => (p = true) }); return p; };
  assert.deepEqual(["Enter", " ", "Escape", "a", "Tab", "?"].map(parou), [true, true, false, false, false, false]);
});

// ---- fase 6: copa (SPEC lite-zonas, ADR-027)

const fimEm = (m) => `2026-11-29T10:${String(m).padStart(2, "0")}:00+00:00`; // formato do server.py (_iso_ts, UTC)
const fe = (role, m, o = {}) => ag(role, { finished: true, end: fimEm(m), ...o });
const activo = (role) => ag(role, { active: true });

test("CA-1/2 (copa): quem acabou vai para a copa; 4 lugares pela hora de fim, empate pelo SEATS; o mesmo estado dá o mesmo", () => {
  const um = vista(tarefa({ agents: [fe("architect", 1)] }));
  assert.deepEqual(um.copa, ["architect"]);
  assert.equal(SV.poses(um).architect, "copa");
  assert.equal(SV.lugarCopa(um, "architect"), 0);
  assert.equal(SV.lugarCopa(um, "backend-engineer"), null);
  const seis = ["security-reviewer", "code-reviewer", "test-engineer", "frontend-engineer", "backend-engineer", "product-owner"];
  const t6 = tarefa({ agents: seis.map((r, i) => fe(r, i + 1)) }), V = vista(t6), P = SV.poses(V);
  assert.deepEqual(V.copa, seis.slice(0, 4));
  seis.forEach((r, i) => {
    assert.equal(P[r], i < 4 ? "copa" : "ausente", r);
    assert.equal(SV.lugarCopa(V, r), i < 4 ? i : null, r);
  });
  assert.deepEqual(vista(tarefa({ agents: [fe("frontend-engineer", 5), fe("backend-engineer", 5)] })).copa, ["backend-engineer", "frontend-engineer"]);
  assert.deepEqual(vista(t6), vista(structuredClone(t6)));
  assert.deepEqual(vista(tarefa()).copa, []);
});

test("copa: com vários agentes do papel conta o maior end; papel com um agente ainda aberto fica na secretária", () => {
  assert.deepEqual(vista(tarefa({ agents: [fe("backend-engineer", 1), fe("backend-engineer", 9), fe("frontend-engineer", 5)] })).copa,
    ["frontend-engineer", "backend-engineer"]);
  const V = vista(tarefa({ agents: [fe("backend-engineer", 1), ag("backend-engineer"), fe("frontend-engineer", 5)] }));
  assert.deepEqual(V.copa, ["frontend-engineer"]);
  assert.equal(SV.poses(V)["backend-engineer"], "sentado");
});

test("CA-3/4/5 (copa): o gestor nunca vai; não chamado ausente; o «z» sentado; CI vermelho só levanta o Testes da secretária", () => {
  const L = tarefa({ agents: [fe("tech-lead", 1), fe("architect", 2)] });
  assert.deepEqual(vista(L).copa, ["architect"]);
  assert.equal(SV.poses(vista(L))["tech-lead"], "sentado");
  assert.equal(SV.poses(vista(L, APRS))["tech-lead"], "mao-no-ar");
  const P = SV.poses(vista(tarefa({ agents: [ag("code-reviewer"), fe("architect", 1)] })));
  assert.equal(P["code-reviewer"], "sentado");
  assert.equal(P["product-owner"], "ausente");
  const ci = { pr: null, ci: "vermelho" };
  assert.equal(SV.poses(vista(tarefa({ gh: ci, agents: [fe("test-engineer", 1)] })))["test-engineer"], "copa");
  assert.equal(SV.poses(vista(tarefa({ gh: ci, working: ["test-engineer"], agents: [activo("test-engineer")] })))["test-engineer"], "de-pe");
});

test("CA-13 (copa): «a preparar» já tem copa; tarefa parada (histórico) = copa vazia e todos ausentes, só poses finais", () => {
  assert.equal(SV.poses(vista(tarefa({ running: false, status: "a preparar", agents: [fe("architect", 1)] }))).architect, "copa");
  const h = vista(tarefa({ running: false, status: "concluída", agents: [fe("architect", 1), fe("backend-engineer", 2)] }));
  assert.deepEqual(h.copa, []);
  assert.ok(Object.values(SV.poses(h)).every((p) => p === "ausente"));
  const tr = SV.transicoes(null, vista(tarefa({ agents: [fe("architect", 1)] })));
  assert.ok(tr.every((x) => x.transicao === "pose" && x.ms === 0));
  assert.equal(tr.find((x) => x.alvo === "architect").poseFinal, "copa");
});

test("CA-7 (copa): o rótulo diz «na copa: <Nome>, <Nome>» pela ordem dos lugares; sem copa igual ao de antes", () => {
  const nome = (r) => ({ "product-owner": "Ana", architect: "Rui" })[r];
  const V = vista(tarefa({ agents: [fe("architect", 2), fe("product-owner", 1)] }));
  assert.equal(SV.rotulo(V, nome), " · na copa: Ana, Rui");
  assert.equal(SV.rotulo(V), " · na copa: product-owner, architect");
  assert.equal(SV.rotulo(vista(tarefa({ agents: [fe("architect", 2)] }), APRS)), " · na copa: architect · precisa de ti: 1 aprovação");
  assert.equal(SV.rotulo(vista(tarefa()), nome), "");
  assert.equal(SV.rotulo(vista(null), nome), " · sala apagada");
});

test("CA-8: ir-copa, voltar e sair da copa (com lugar) ≤ 1,5 s; a chave lugar só nas transições da copa", () => {
  const sent = vista(tarefa({ working: ["architect"], agents: [activo("architect")] }));
  const copa = vista(tarefa({ agents: [fe("architect", 1)] }));
  const volta = vista(tarefa({ working: ["architect"], agents: [fe("architect", 1), activo("architect")] }));
  assert.deepEqual(SV.transicoes(sent, copa), [{ alvo: "architect", transicao: "ir-copa", poseFinal: "copa", ms: 1500, lugar: 0 }]);
  assert.deepEqual(SV.transicoes(copa, volta), [{ alvo: "architect", transicao: "voltar", poseFinal: "sentado", ms: 1500, lugar: 0 }]);
  const fim = SV.transicoes(copa, vista(tarefa({ running: false, status: "concluída", agents: [fe("architect", 1)] })));
  assert.deepEqual(fim, [{ alvo: "architect", transicao: "sair", poseFinal: "ausente", ms: 1500, lugar: 0 },
    { alvo: "tech-lead", transicao: "sair", poseFinal: "ausente", ms: 1500 }, { alvo: "sala", transicao: "apagar", poseFinal: "apagada", ms: 400, atraso: 1500 }]);
  for (const x of [...SV.transicoes(sent, copa), ...SV.transicoes(copa, volta), ...fim]) assert.ok(x.ms <= 1500);
});

test("CA-9: caminhoCopa só H/V, do fim do caminho() (ou da porta) ao lugar; sem repetidos; não atravessa secretárias nem a porta", () => {
  const mesas = Object.values(SEATS).map(([x, y]) => [x - 19, y + 7, x + 29, y + 33]), porta = [6, 206, 32, 246];
  const corta = ([x0, y0], [x1, y1], [a, b, c, d]) => Math.max(x0, x1) >= a && Math.min(x0, x1) <= c && Math.max(y0, y1) >= b && Math.min(y0, y1) <= d;
  for (const s of [...Object.values(SEATS), null]) for (let i = 0; i < 4; i++) {
    const c = SV.caminhoCopa(s, i), k = JSON.stringify([s, i]);
    assert.deepEqual(c[0], s ? SV.caminho(s).at(-1) : [19, 246], k);
    assert.deepEqual(c.at(-1), [82 + 20 * i, 244], k);
    assert.equal(new Set(c.map(String)).size, c.length, k);
    for (let j = 1; j < c.length; j++) {
      assert.ok(c[j][0] === c[j - 1][0] || c[j][1] === c[j - 1][1], k);
      for (const m of mesas) assert.ok(!corta(c[j - 1], c[j], m), `${k} ${c[j - 1]}→${c[j]} × ${m}`);
      if (s || j > 1) assert.ok(!corta(c[j - 1], c[j], porta), `${k} porta`);
    }
  }
});

// 5 papéis acabam na mesma sondagem: o architect (o último a acabar) fica de fora
const CINCO = ["architect", "backend-engineer", "frontend-engineer", "test-engineer", "code-reviewer"], FIM5 = { architect: 5, "backend-engineer": 1,
  "frontend-engineer": 2, "test-engineer": 3, "code-reviewer": 4 };
const aTrabalhar5 = vista(tarefa({ working: CINCO, agents: CINCO.map(activo) })), cheia = vista(tarefa({ agents: CINCO.map((r) => fe(r, FIM5[r])) }));

test("CA-10: 5 acabam de uma vez → 4 ir-copa + 1 sai (excedente); só 2 a andar (o sair primeiro), os outros ms 0", () => {
  const tr = SV.transicoes(aTrabalhar5, cheia);
  assert.deepEqual(tr.map((x) => [x.alvo, x.transicao, x.poseFinal, x.ms, x.lugar]), [["architect", "sair", "ausente", 1500, undefined],
    ["backend-engineer", "ir-copa", "copa", 1500, 0], ["frontend-engineer", "ir-copa", "copa", 0, 1], ["test-engineer", "ir-copa", "copa", 0, 2],
    ["code-reviewer", "ir-copa", "copa", 0, 3]]);
  assert.equal(SV.transicoes(aTrabalhar5, cheia, { aAndar: 1 }).filter((x) => x.ms > 0).length, 1);
  assert.ok(SV.transicoes(aTrabalhar5, cheia, { aAndar: 2 }).every((x) => x.ms === 0));
});

test("CA-11: com a copa cheia, um volta ao trabalho → os outros mudam de lugar e o excedente entra, tudo directo (ms 0)", () => {
  const b = vista(tarefa({ working: ["backend-engineer"], agents: [...CINCO.map((r) => fe(r, FIM5[r])), activo("backend-engineer")] }));
  assert.deepEqual(b.copa, ["frontend-engineer", "test-engineer", "code-reviewer", "architect"]);
  assert.deepEqual(SV.transicoes(cheia, b), [{ alvo: "architect", transicao: "copa", poseFinal: "copa", ms: 0 },
    { alvo: "frontend-engineer", transicao: "copa", poseFinal: "copa", ms: 0 }, { alvo: "test-engineer", transicao: "copa", poseFinal: "copa", ms: 0 },
    { alvo: "code-reviewer", transicao: "copa", poseFinal: "copa", ms: 0 }, { alvo: "backend-engineer", transicao: "voltar", poseFinal: "sentado", ms: 1500, lugar: 0 }]);
});

test("CA-12: fim da tarefa com 2 na copa, 1 sentado e o gestor → todos saem (2 a andar) e a luz apaga depois", () => {
  const a = vista(tarefa({ working: ["test-engineer"], agents: [fe("backend-engineer", 1), fe("frontend-engineer", 2), activo("test-engineer")] }));
  const b = vista(tarefa({ running: false, status: "concluída", agents: [fe("backend-engineer", 1), fe("frontend-engineer", 2), fe("test-engineer", 3)] }));
  const tr = SV.transicoes(a, b), saem = tr.slice(0, -1);
  assert.deepEqual(saem.map((x) => [x.alvo, x.transicao, x.lugar]), [["tech-lead", "sair", undefined], ["backend-engineer", "sair", 0],
    ["frontend-engineer", "sair", 1], ["test-engineer", "sair", undefined]]);
  assert.equal(saem.filter((x) => x.ms > 0).length, 2);
  assert.deepEqual(tr.at(-1), { alvo: "sala", transicao: "apagar", poseFinal: "apagada", ms: 400, atraso: 1500 });
  assert.deepEqual(b.copa, []);
});

test("CA-14 (copa): parado → só poses finais; quem acabou aparece logo na copa", () => {
  const tr = SV.transicoes(aTrabalhar5, cheia, { parado: true });
  assert.ok(tr.every((x) => x.transicao === "pose" && x.ms === 0));
  assert.equal(tr.find((x) => x.alvo === "backend-engineer").poseFinal, "copa");
  assert.equal(tr.find((x) => x.alvo === "architect").poseFinal, "ausente");
});

test("CA-15/16/17: mobília e boneco da copa em grelhas nossas (linhas iguais, só a paleta), na faixa de baixo e sem tapar nada", () => {
  const dims = { SOFA: [44, 11], MAQUINA: [7, 15], TAPETE: [40, 4] }, chaves = new Set([".", ...Object.keys(SV.COPA_COR)]);
  for (const [k, [w, h]] of Object.entries(dims)) {
    const g = SV.MOBILIA[k];
    assert.equal(g.length, h, k);
    for (const l of g) { assert.equal(l.length, w, k); for (const c of l) assert.ok(chaves.has(c), `${k}: ${c}`); }
  }
  assert.equal(SV.GRELHAS.COPA.length, 14);
  for (const l of SV.GRELHAS.COPA) assert.match(l, /^[.hsecpb]{10}$/);
  for (const v of Object.values(SV.COPA_COR)) { assert.match(v, /^#[0-9a-f]{6}$/); assert.notEqual(v, "#ffb74d"); }
  // caixas (×2) no viewBox
  const cx = (p, [w, h]) => [p[0], p[1], p[0] + 2 * w, p[1] + 2 * h];
  const caixas = [cx(SV.COPA.maquina, dims.MAQUINA), cx(SV.COPA.sofa, dims.SOFA), cx(SV.COPA.tapete, dims.TAPETE), ...SV.COPA.lugares.map((p) => cx(p, [10, 14]))];
  assert.equal(SV.COPA.lugares.length, 4);
  const [aj] = [SEATS.ajudante].map(([x, y]) => [x - 19, y - 11, x + 29, y + 49]);
  const toca = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  for (const c of caixas) {
    assert.ok(c[0] >= 40 && c[2] <= 196 && c[1] >= 204 && c[3] <= 256, String(c));
    for (const o of [[6, 206, 32, 246], [29, 193, 73, 202], [0, 0, 320, 200], aj]) assert.ok(!toca(c, o), `${c} × ${o}`);
  }
  // os lugares ficam em cima do sofá, sem se sobreporem
  for (let i = 1; i < 4; i++) assert.ok(caixas[3 + i][0] >= caixas[2 + i][2]);
  const vazia = SV.copaSvg([null, null, null, null], () => ({}));
  assert.doesNotMatch(vazia, /class=|animation|<animate/);
  assert.deepEqual([...vazia.matchAll(/<g transform="translate\((\d+) (\d+)\) scale\(2\)">/g)].map((m) => [+m[1], +m[2]]), [SV.COPA.maquina, SV.COPA.sofa, SV.COPA.tapete]);
  const um = SV.copaSvg([null, "architect", null, null], () => ({ h: "#111111", s: "#222222", e: "#333333", c: "#444444" }));
  assert.match(um, new RegExp(`<g transform="translate\\(${SV.COPA.lugares[1].join(" ")}\\) scale\\(2\\)">.*#444444`));
  assert.equal((um.match(/<g transform/g) || []).length, 4);
  assert.equal(MOD.split("#ffb74d").length - 1, 1);
  assert.doesNotMatch(MOD, /infinite/);
});

test("CA-18/22: a mobília vem do módulo no room() (entre a porta e o véu, também no Replay); o rótulo recebe o nome escapado", () => {
  const i = HTML.indexOf("// porta + receção"), j = HTML.indexOf("V.veu(", i), k = HTML.indexOf("vida?.copa()", i);
  assert.ok(i > 0 && k > i && k < j, `${i} ${k} ${j}`);
  assert.match(HTML, /s \+= vida\?\.copa\(\) \?\? "";/);
  assert.match(HTML, /m\.iniciar\(\{[^\n]*nome: \(r\) => esc\(rl\(r\)\.name\)/);
  assert.match(MOD, /rotuloSala = \(\) => \(V \? rotulo\(V, A\.nome\) : ""\)/);
});

test("CA-21: /?demo=1 tem o architect na copa; /?demo=fluxo enche a copa com 4 e o 5.º sai pela porta", async () => {
  const D = await import("../static/demo.js"), F = await import("../static/fluxo.js");
  const CFG = { fuso: "Africa/Maputo", squads: [{ id: "dev", nome: "Dev", lead: "tech-lead", formato: "worktree" }], projectos: [{ id: "loja", nome: "Loja", glifo: "◆" }] };
  const AG = Date.parse("2026-11-28T12:00:00Z");
  const demo = D.estadoDemo(AG, 1, CFG).tasks.find((t) => t.running);
  assert.equal(SV.poses(vista(demo)).architect, "copa");
  const fl = (s) => vista(F.estadoFluxo(AG, s * 1000, 1, CFG).tasks[0]);
  assert.equal(F.faseEm(53000).fase, "testes");
  assert.deepEqual(fl(53).copa, ["product-owner", "architect", "backend-engineer", "frontend-engineer"]);
  assert.equal(F.faseEm(58000).fase, "revisao");
  assert.deepEqual(fl(58).copa, ["product-owner", "architect", "backend-engineer", "frontend-engineer"]);
  assert.equal(SV.poses(fl(58))["test-engineer"], "ausente");
  assert.equal(SV.poses(fl(58))["code-reviewer"], "sentado");
});

test("copa (DOM): quem vai a andar não está na copa; no fim do passo aparece sentado no lugar; o Replay só tem a mobília", async () => {
  const d = await camadaFalsa(), sent = tarefa({ working: ["architect"], agents: [activo("architect")] }), copa = tarefa({ agents: [fe("architect", 1)] });
  const grupos = () => (d.M.copa().match(/<g transform/g) || []).length;
  d.render(sent); d.render(copa);
  assert.equal(d.efeitos.length, 1); // o andarilho
  assert.equal(d.M.pose("architect"), "fora");
  assert.equal(grupos(), 3);
  d.M.concluir();
  assert.equal(d.M.pose("architect"), "copa");
  assert.equal(grupos(), 4);
  assert.equal(d.M.rotuloSala(), " · na copa: architect");
  d.M.parar();
  assert.equal(grupos(), 3);
});

test("copa: grelhaRle desenha o mesmo que a grelhaSvg com menos rects", () => {
  const px = (svg) => { const out = new Set();
    for (const m of svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="1" fill="([^"]+)"\/>/g))
      for (let i = 0; i < +m[3]; i++) out.add(`${+m[1] + i},${m[2]},${m[4]}`);
    return [...out].sort(); };
  const cor = { h: "#111111", s: "#222222", e: "#333333", c: "#444444" };
  for (const [g, pal] of [[SV.MOBILIA.SOFA, SV.COPA_COR], [SV.MOBILIA.MAQUINA, SV.COPA_COR], [SV.MOBILIA.TAPETE, SV.COPA_COR], [SV.GRELHAS.COPA, cor]]) {
    const a = SV.grelhaSvg(g, pal, 0, 0), b = SV.grelhaRle(g, pal);
    assert.deepEqual(px(b), px(a));
    assert.ok(b.split("<rect").length <= a.split("<rect").length);
  }
  const n = SV.copaSvg([null, null, null, null], () => ({})).split("<rect").length - 1;
  assert.ok(n < 120, String(n));
});

// ---- QA da fase 6 (copa): DOM da pose «copa» e da camada parada

test("CA-6 (QA): papel na copa → secretária sem boneco e com o monitor desligado, ✓ e nome da tarefa; na copa só o boneco", async () => {
  const d = await camadaFalsa();
  d.render(tarefa({ working: ["backend-engineer"], agents: [fe("architect", 1, { act: { kind: "editar" } }), activo("backend-engineer")] }), false);
  assert.equal(d.M.pose("architect"), "copa");
  assert.equal(d.M.figura("architect", 91, 62), ""); // o desk() só desenha o boneco com «sentado»
  assert.equal(d.M.monitor("architect", 86, 64), SV.monitorSvg(null, 86, 64));
  assert.match(HTML, /sit = p === "sentado"/);
  assert.match(HTML, /if \(done\) g \+= `<rect x="\$\{x \+ 13\}"/); // ✓ de done (da tarefa), independente da pose
  assert.match(HTML, /font-weight="\$\{active \|\| used \? "bold" : "normal"\}"/);
  const c = d.M.copa();
  assert.equal((c.match(/<g transform/g) || []).length, 4);
  assert.doesNotMatch(c, /<text|#66bb6a/); // nem nome nem ✓ na copa
  d.M.parar();
});

test("CA-14 (QA): separador escondido, reduzir movimento ou data-anim=off → quem acaba aparece logo na copa; ao voltar não anda", async () => {
  const sent = tarefa({ working: ["architect"], agents: [activo("architect")] }), copa = tarefa({ agents: [fe("architect", 1)] });
  for (const modo of ["oculto", "reduz", "anim"]) {
    const d = await camadaFalsa();
    d.render(sent);
    if (modo === "oculto") { document.hidden = true; d.ouvintes.visibilitychange(); }
    if (modo === "reduz") globalThis.matchMedia = (q) => ({ matches: /reduce/.test(q) });
    if (modo === "anim") document.documentElement.dataset.anim = "off";
    d.render(copa);
    assert.equal(d.efeitos.length, 0, modo);
    assert.equal(d.M.pose("architect"), "copa", modo);
    if (modo === "oculto") { document.hidden = false; d.ouvintes.visibilitychange(); d.render(copa); assert.equal(d.efeitos.length, 0); }
    d.M.parar();
  }
});

test("revisão R1: um andarilho cujo papel muda nesta sondagem não conta para o limite de 2 e é substituído", async () => {
  const { M, efeitos, render } = await camadaFalsa();
  const dois = ["architect", "backend-engineer"];
  render(tarefa({ working: dois, agents: dois.map(activo) }), false);
  render(tarefa({ agents: dois.map((r, i) => fe(r, i + 1)) }));
  const n = efeitos.length;
  assert.equal(M.pose("architect"), "fora");
  // o architect volta a ser chamado enquanto ainda vai a caminho do sofá: anda de volta (não fica com ms 0)
  render(tarefa({ working: ["architect"], agents: [activo("architect"), fe("backend-engineer", 2)] }));
  assert.equal(efeitos.length, n + 1);
  assert.equal(M.pose("architect"), "fora");
  M.concluir();
  assert.equal(M.pose("architect"), "sentado");
});

test("revisão R1: emCurso/muda — só contam andarilhos de papéis que ficam com a mesma pose e lugar", () => {
  const a = vista(tarefa({ working: ["architect", "backend-engineer"], agents: [activo("architect"), activo("backend-engineer")] }));
  const b = vista(tarefa({ working: ["backend-engineer"], agents: [fe("architect", 1), activo("backend-engineer")] }));
  assert.equal(SV.muda(a, b, "architect"), true);
  assert.equal(SV.muda(a, b, "backend-engineer"), false);
  assert.equal(SV.emCurso(a, b, ["architect", "backend-engineer"]), 1);
  assert.equal(SV.emCurso(null, b, ["backend-engineer"]), 0);
  // fim da tarefa com 2 a caminho da copa: há quem saia a andar e a luz só apaga depois
  const c = vista(tarefa({ agents: [fe("architect", 1), fe("backend-engineer", 2)] })), d = vista(tarefa({ running: false, status: "concluída", agents: [fe("architect", 1), fe("backend-engineer", 2)] }));
  const tr = SV.transicoes(c, d, { aAndar: SV.emCurso(c, d, ["architect", "backend-engineer"]) });
  assert.equal(tr.filter((x) => x.transicao === "sair" && x.ms).length, 2); // gestor + 1 (limite de 2); antes ficavam todos com ms 0
  assert.equal(tr.find((x) => x.transicao === "apagar").atraso, 1500);
});

test("revisão R2: papéis com nome de chave herdada (constructor…) não são lugares", () => {
  assert.match(MOD, /\(r\) => \(Object\.hasOwn\(sala\.seats, r \?\? ""\) \? r : "general"\)/);
  assert.match(HTML, /const roleOf = \(r\) => \(Object\.hasOwn\(R\(\)\.seats, r \?\? ""\) \? r : "general"\);/);
  const ro = (r) => (Object.hasOwn(SEATS, r ?? "") ? r : "general");
  const v = SV.vista(tarefa({ agents: [fe("constructor", 1), fe("architect", 2)] }), "dev", SALA, ro);
  assert.deepEqual(v.copa, ["general", "architect"]);
});

test("UX: «Já entregaram» lista todos os que acabaram (também o excedente), só da tarefa da vista; <title> nos ocupantes", async () => {
  const { M, render } = await camadaFalsa();
  const seis = ["product-owner", "architect", "backend-engineer", "frontend-engineer", "test-engineer", "code-reviewer"];
  render(tarefa({ agents: seis.map((r, i) => fe(r, i + 1)) }), false);
  const t6 = tarefa({ agents: [...seis.map((r, i) => fe(r, i + 1)), fe("tech-lead", 9)] });
  assert.equal(M.entreguesH(t6, roleOf, "tech-lead"), `<div class="sub">Já entregaram: ${seis.join(", ")}</div>`);
  M.parar(); // Replay: a camada desliga-se, mas o painel (tarefa ao vivo) continua a mostrar a linha
  assert.equal(M.entreguesH(t6, roleOf, "tech-lead"), `<div class="sub">Já entregaram: ${seis.join(", ")}</div>`);
  assert.equal(M.entreguesH(tarefa({ running: false, status: "concluída", agents: seis.map((r, i) => fe(r, i + 1)) }), roleOf, "tech-lead"), "");
  assert.match(HTML, /nowLine\(t\.lead\) \+ \(vida\?\.entreguesH\(t, roleOf, leadOf\(t\)\.lead\) \?\? ""\)/);
  const um = SV.copaSvg([null, "architect", null, null], () => ({ c: "#444444" }), (r) => "Planta");
  assert.match(um, /<g><title>Planta — já entregou<\/title><g transform/);
});

test("revisão R2.1: andarilho de quem se levanta (aprovação ao gestor que sai; CI vermelho ao Testes que entra) é cortado", async () => {
  const { M, render } = await camadaFalsa();
  const fim = (o) => tarefa({ running: false, status: "concluída", agents: [fe("architect", 1)], ...o });
  render(tarefa({ agents: [fe("architect", 1)] }), false);
  render(fim());
  assert.equal(M.pose("tech-lead"), "fora");
  M.render(fim(), "dev", SALA, [{ fonte: "geral", ficheiro: "a.md", titulo: "Pedido", criado: "2026-11-20", abertas: 1, squad: null }], true);
  assert.equal(M.pose("tech-lead"), "mao-no-ar");
  const { M: N, render: r2 } = await camadaFalsa();
  r2(tarefa({ working: ["architect"], agents: [activo("architect")] }), false);
  r2(tarefa({ working: ["architect", "test-engineer"], agents: [activo("architect"), activo("test-engineer")] }));
  assert.equal(N.pose("test-engineer"), "fora");
  r2(tarefa({ working: ["architect", "test-engineer"], agents: [activo("architect"), activo("test-engineer")], gh: { pr: null, ci: "vermelho" } }));
  assert.equal(N.pose("test-engineer"), "de-pe");
});
