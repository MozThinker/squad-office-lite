// Capturas da sala com vida (SPEC lite-office-vida, CA-9/13/15/18/19/25 [C]). Não corre na CI.
// Sobe o server.py real em 127.0.0.1 com um office.yaml FALSO numa pasta temporária (1 squad Dev); o /api/state é injectado no
// browser: o estado base vem do estadoDemo (static/demo.js) e cada cenário troca as tarefas e as aprovações em 2 sondagens
// (antes → depois), para a camada animar a diferença; a captura sai a meio da transição e/ou na pose final.
//
// Como correr (Playwright fica fora do repo; não há package.json):
//   npm i --prefix /tmp/pw-music playwright@1.64.1
//   PLAYWRIGHT_DIR=/tmp/pw-music node tools/capturas_sala.mjs [pasta-de-saída] [--larguras=390,1440] [--so=cenario,…]
// Saída por omissão: <tmp>/capturas-sala; ficheiros sala-<cenário>-<largura>.png (só o #office; tema escuro). Sai com código 1
// se houver erros na consola ou se uma verificação falhar.
//
// Fase 7 (sala 3/4 com a planta A+, ADR-028). A config falsa tem a squad «dev» (tech-lead) e a «atendimento» (lead
// «responsavel», formato sessao: sala genérica); as cenas genérica-3/6/10 são o lead + 2/5/9 agentes inventados.
//   --so-arranque            só sobe o servidor e monta os dados (sem browser)
//   --raiz=<checkout>        serve outro checkout (o «antes»: git worktree add /tmp/lite-main origin/main)
//   --browser=webkit         WebKit (executável em WK_EXE, se definido); por omissão Chromium
//   --nos                    nós do <svg> do #sala em dev, generica-3/6/10 (pose final; --so= filtra)
//   --desempenho --sala=dev|generica-10   4 a escrever e 2 a ir e vir de 4,5 em 4,5 s, 12 s de requestAnimationFrame,
//                            2 corridas por largura (Chromium com CPU 4× mais lenta); % de fotogramas > 33 ms e nº > 100 ms
//                            depois do 1.º s
//   --video [--antes]        cenas dev, generica-3/6/10, generica-nomes (8 lugares, ids de 15 a 40 caracteres) e demo (?demo=1):
//                            sala-fase7-<cena>-<largura>-<depois|antes>.png, .mp4 e .gif (≈ 10 s: entram, um vai à copa, «preso?»,
//                            CI vermelho); depois (sem --antes) também sala-fase7-dev-apoio-<largura>.png (ajudante e general chamados) e sala-fase7-generica-6-reduzir-
//                            <largura>.png. MP4/GIF pelo ffmpeg em FFMPEG (sem ele: só PNG e aviso); --so-png só os PNG.
//                            Cada ficheiro ≤ 1 MB (falha se passar). Ex.: FFMPEG=<ffmpeg> … --video docs/capturas
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1], tem = (k) => process.argv.includes(`--${k}`);
const ROOT = arg("raiz") ? path.resolve(arg("raiz")) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PW = process.env.PLAYWRIGHT_DIR || "/tmp/pw-music", BROWSER = arg("browser") || "chromium";
let pw;
try { pw = createRequire(path.join(PW, "x.js"))("playwright"); } catch {
  console.error(`Playwright não encontrado em ${PW}. Instala com: npm i --prefix ${PW} playwright@1.64.1`);
  process.exit(2);
}
const { estadoDemo } = await import(path.join(ROOT, "static/demo.js"));
const OUT = process.argv.slice(2).find((a) => !a.startsWith("--")) || path.join(os.tmpdir(), "capturas-sala");
const LARG = (arg("larguras") || "390,1440").split(",").map(Number), ALTURA = { 390: 844, 1440: 900 };
const SO = arg("so")?.split(",");
const DIA = Date.parse("2026-11-17T12:00:00Z"), NOITE = Date.parse("2026-11-17T22:30:00Z"); // fuso Europe/Lisbon
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.error("FALHA: " + msg); } return cond; };
const MODO = ["nos", "desempenho", "video"].find(tem);

const PORT = await new Promise((r) => { const s = net.createServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
const BASE = `http://127.0.0.1:${PORT}/`;
const tmp = mkdtempSync(path.join(os.tmpdir(), "capturas-sala-"));
for (const d of ["tasks", "squads", "claude", "fila", "quadro", "aprov", "mini", "bib"]) mkdirSync(path.join(tmp, d), { recursive: true });
writeFileSync(path.join(tmp, "office.yaml"), `versao: 1
marca: Squad Office
utilizador:
  nome: Ana
fuso: Europe/Lisbon
squads:
  - id: dev
    nome: Dev
    lead: tech-lead
    personagem: Maestro
    tipos: [feat, fix]
    modos: [goal, task]
  - id: atendimento
    nome: Atendimento
    lead: responsavel
    personagem: Balcão
    formato: sessao
projectos:
  - id: loja
    nome: Loja
`, "utf-8");
const SERVE = `import server; from http.server import ThreadingHTTPServer; ThreadingHTTPServer(("127.0.0.1", ${PORT}), server.Handler).serve_forever()`;
const env = { ...process.env, OFFICE_CONFIG: path.join(tmp, "office.yaml"), TASKS_DIR: path.join(tmp, "tasks"),
  CLAUDE_PROJECTS_DIR: path.join(tmp, "claude"), SQUADS_DIR: path.join(tmp, "squads"), APROVACOES_DIR: path.join(tmp, "aprov"),
  DECISOES_FILA_DIR: path.join(tmp, "fila"), QUADRO_DIR: path.join(tmp, "quadro"), BIBLIOTECA_DIR: path.join(tmp, "bib"),
  BIBLIOTECA_MINI_DIR: path.join(tmp, "mini"), PORT: String(PORT) };
const srv = spawn("python3", ["-c", SERVE], { cwd: ROOT, env, stdio: "ignore" });

// ---- cenários: tarefas da sala Dev
const ag = (role, o = {}) => ({ role, desc: o.desc || "trabalho de exemplo", start: null, end: null, last: null, finished: false, active: false, act: null,
  stuck: false, tarefas: null, linhas: null, modelo: null, ramo: null, ...o });
const act = (kind) => ({ kind, tool: null, error: false, at: null });
const tarefa = (o = {}) => ({ id: "demo-sala-1", squad: "dev", project: "loja", mode: "goal", titulo: "Agenda partilhada", status: "a correr", running: true,
  started: null, finished: null, branch: "feat/agenda", pr: null, last_activity: null, auto_resumes: 0, issues: [], cost_usd: 1.2, turns: 30, duration_s: 1200,
  gh: { pr_url: null, pr: null, ci: null, at: null }, progress: null, fim: null, resultado: null, phases: { SPEC: true, PLAN: true, QA: false },
  working: [], agents: [], lead: { role: "tech-lead", act: null, stuck: false, tarefas: null, linhas: null, modelo: null, ramo: null }, ...o });
const KINDS = { "product-owner": "ler", architect: "pensar", "backend-engineer": "editar", "frontend-engineer": "web", "test-engineer": "testes",
  "devops-engineer": "terminal", "code-reviewer": "pr_aberto" };
const trabalhar = (o = {}) => tarefa({ working: [...Object.keys(KINDS), "tech-lead"], lead: { ...tarefa().lead, act: act("delegar") },
  agents: Object.entries(KINDS).map(([r, k]) => ag(r, { active: true, act: act(k) })), ...o });
const poucos = (o = {}) => tarefa({ working: ["backend-engineer", "test-engineer"], agents: [ag("architect", { finished: true }),
  ag("backend-engineer", { active: true, act: act("editar") }), ag("test-engineer", { active: true, act: act("testes") })], ...o });
const gh = (pr, ci) => ({ pr_url: pr ? "https://github.com/exemplo/demo/pull/12" : null, pr, ci, at: null });
const APR = { fonte: "geral", ficheiro: "pedido-orcamento.md", titulo: "Orçamento da campanha", criado: "2026-11-16", idade_dias: 1, estado: "pendente",
  resumo: "Confirmar o orçamento.", datas: null, sha256: "0".repeat(64), abertas: 1, squad: "dev",
  decisoes: [{ id: "P1", texto: "Aprovar o orçamento", valor: null, lanca: null, lancamento: null, feito: null, data: null, recebido: false, aberta: true }] };

// [nome, relógio, antes, depois, capturas: [ms depois do 2.º poll, sufixo]]; antes = null: só uma sondagem (pose final)
const CENARIOS = [
  ["apagada-dia", DIA, null, { tasks: [] }, [[0, ""]]],
  ["apagada-noite", NOITE, null, { tasks: [] }, [[0, ""]]],
  ["acesa-noite", NOITE, null, { tasks: [poucos()] }, [[0, ""]]],
  ["gestor-entra", DIA, { tasks: [] }, { tasks: [tarefa({ status: "a preparar", running: false })] }, [[700, "-meio"], [3200, ""]]],
  ["chamados-entram", DIA, { tasks: [tarefa()] }, { tasks: [poucos()] }, [[700, "-meio"], [3200, ""]]],
  ["a-trabalhar", DIA, null, { tasks: [trabalhar()] }, [[0, ""]]],
  ["precisa-de-ti", DIA, { tasks: [poucos()] }, { tasks: [poucos()], aprovacoes: [APR] }, [[300, "-meio"], [11000, ""]]],
  ["precisa-de-ti-apagada", NOITE, null, { tasks: [], aprovacoes: [APR] }, [[0, ""]]],
  ["ci-vermelho", DIA, { tasks: [poucos({ gh: gh(null, "verde") })] }, { tasks: [poucos({ gh: gh(null, "vermelho") })] }, [[800, "-meio"], [3500, ""]]],
  ["pr-aberto", DIA, { tasks: [poucos()] }, { tasks: [poucos({ gh: gh("aberto", "verde"),
    agents: [...poucos().agents, ag("code-reviewer", { active: true, act: act("pr_aberto") })], working: ["backend-engineer", "test-engineer", "code-reviewer"] })] },
  [[600, "-meio"], [3500, ""]]],
  ["pr-integrado", DIA, { tasks: [poucos({ gh: gh("aberto", "verde") })] }, { tasks: [poucos({ gh: gh("integrado", "verde") })] }, [[800, "-meio"], [3500, ""]]],
  ["terminada", DIA, { tasks: [poucos()] }, { tasks: [poucos({ status: "concluída", running: false, pr: "https://github.com/exemplo/demo/pull/12",
    agents: poucos().agents.map((a) => ({ ...a, active: false, finished: true })), working: [] })] }, [[800, "-meio"], [3500, ""]]],
  // gestor de pé com balão («a delegar») e «!» enquanto a equipa trabalha; CI vermelho com aprovação (o «!» e o contorno ganham)
  ["a-trabalhar-precisa-de-ti", DIA, null, { tasks: [trabalhar()], aprovacoes: [APR] }, [[0, ""]]],
  ["ci-vermelho-precisa-de-ti", DIA, { tasks: [poucos({ gh: gh(null, "verde") })], aprovacoes: [APR] },
    { tasks: [poucos({ gh: gh(null, "vermelho") })], aprovacoes: [APR] }, [[800, "-meio"], [3500, ""]]],
  ["parado", DIA, { tasks: [tarefa()] }, { tasks: [poucos({ gh: gh(null, "vermelho") })], aprovacoes: [APR] }, [[300, ""]], "reduce"],
];

function estado(agora, cfg, x) {
  const s = estadoDemo(agora, 1, cfg);
  return { ...s, tasks: x.tasks, aprovacoes: x.aprovacoes || [], espera: { n: 0, itens: [] }, alerts: { count: 0, items: [] }, falhas_exec: [] };
}

// ---- fase 7 (ADR-028): cenas da Dev e da genérica com 2 sondagens (antes → depois) servidas no próprio fetch da página (o
// page.route do WebKit só intercepta o 1.º pedido); window.__f7 escolhe a sondagem e tick() pede-a
const ANTES = tem("antes"), SO_PNG = tem("so-png"), FF = process.env.FFMPEG, MB = 1024 * 1024;
const INV = ["triagem", "vendas", "agenda", "respostas", "arquivo", "faturas", "contas", "pesquisa", "apoio"]; // inventados, fora do ROLES
// generica-nomes: ids de 15 a 40 caracteres, com os pares que colidiam na placa (sufixo numérico, mesmo prefixo)
const NOMES = ["suporte-nivel-1", "suporte-nivel-2", "atendimento-vendas", "atendimento-suporte", "vendas-loja-online-norte", "encomendas-internacionais",
  "marketing-campanhas-de-email-semanais-01"];
const fim = (m) => `2026-11-17T11:${String(m).padStart(2, "0")}:00Z`, feito = (r, m) => ag(r, { finished: true, end: fim(m) });
const A = (r, k = "editar", o = {}) => ag(r, { active: true, act: act(k), ...o });
const sessao = (agents) => tarefa({ id: "demo-atendimento-1", squad: "atendimento", mode: "sessao", titulo: null, branch: null, gh: gh(null, null),
  phases: { SPEC: true, PLAN: false, QA: false }, lead: { ...tarefa().lead, role: "responsavel", act: act("delegar") },
  working: agents.filter((a) => a.active).map((a) => a.role), agents });
const devT = (agents, ci) => tarefa({ gh: gh(null, ci), lead: { ...tarefa().lead, act: act("delegar") }, working: agents.filter((a) => a.active).map((a) => a.role), agents });
// dev: 3 a trabalhar → o frontend entra (e fica «preso?»), o test-engineer acaba (vai à copa), CI vermelho
const devSeq = () => [devT(["backend-engineer", "architect", "test-engineer"].map((r) => A(r)), "verde"),
  devT([A("backend-engineer", "ler"), A("frontend-engineer", "editar", { stuck: true }), A("architect", "terminal"), feito("test-engineer", 1)], "vermelho")];
// genérica-N: o lead + N − 1 inventados; o último entra, o 1.º acaba (copa), o 2.º fica «preso?» (N ≥ 4)
const genSeq = (n, a = INV.slice(0, n - 1)) => [sessao(a.slice(0, -1).map((r) => A(r))),
  sessao([feito(a[0], 1), ...a.slice(1).map((r, i) => A(r, ["ler", "editar", "terminal"][i % 3], { stuck: n >= 4 && i === 0 }))])];
const CENAS = [{ nome: "dev", seq: devSeq }, ...[3, 6, 10].map((n) => ({ nome: "generica-" + n, seq: () => genSeq(n) })), { nome: "demo", url: "?demo=1" },
  { nome: "generica-nomes", seq: () => genSeq(8, NOMES) },
  { nome: "dev-apoio", extra: 1, seq: () => [devT(["ajudante", "general", "backend-engineer"].map((r) => A(r)), "verde")] },
  { nome: "generica-6-reduzir", extra: 1, reduzir: 1, seq: () => genSeq(6).slice(1) }];

async function abrir(browser, w, c, cfg, seq = c.seq?.().map((t) => estado(DIA, cfg, { tasks: [t] }))) {
  const ctx = await browser.newContext({ viewport: { width: w, height: ALTURA[w] || 900 }, deviceScaleFactor: w < 600 ? 2 : 1, hasTouch: w < 700,
    colorScheme: "dark", reducedMotion: c.reduzir ? "reduce" : "no-preference" });
  await ctx.addInitScript(() => { try { localStorage.setItem("tema", "escuro"); } catch {} });
  const page = await ctx.newPage(), errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await page.clock.setFixedTime(new Date(DIA));
  if (seq) await page.addInitScript((seq) => { const f0 = window.fetch.bind(window);
    window.fetch = (u, o) => (/api\/state$/.test(String(u)) ? Promise.resolve(new Response(JSON.stringify(seq[Math.min(window.__f7 || 0, seq.length - 1)]),
      { headers: { "content-type": "application/json" } })) : f0(u, o)); }, seq);
  await page.goto(BASE + (c.url || ""));
  await page.waitForFunction(() => document.querySelector("#sala-vida") && document.querySelector("#sala svg"), null, { timeout: 30000 });
  await page.waitForTimeout(1500); // import() da 3/4 e a repintura
  return { ctx, page, errs };
}
// espera que ninguém ande (animações finitas no #office acabadas; as infinitas, como o typing, não contam)
const parado = (page, ms) => page.waitForFunction(() => !document.getAnimations().some((a) => a.playState === "running"
  && Number.isFinite(a.effect?.getComputedTiming().endTime) && document.querySelector("#office").contains(a.effect.target)), null, { timeout: ms, polling: 250 }).catch(() => {});
const correr = (page) => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && document.querySelector("#office").contains(a.effect?.target)).length);

// --nos: nós do <svg> do #sala na pose final (CA-22: 3/4 vs. frente do main)
async function nos(browser, cfg) {
  for (const c of CENAS.filter((c) => !c.extra && c.seq && (!SO || SO.includes(c.nome)))) for (const w of LARG) {
    const { ctx, page, errs } = await abrir(browser, w, c, cfg, c.seq().slice(-1).map((t) => estado(DIA, cfg, { tasks: [t] })));
    await parado(page, 20000);
    const [n, b, v, v34] = await page.evaluate(() => [document.querySelectorAll("#sala svg *").length, document.querySelector("#sala svg").outerHTML.length,
      document.querySelectorAll("#sala-vida svg *").length, !!document.querySelector("#sala svg.v34")]);
    console.log(`nos ${w} ${c.nome} ${v34 ? "3/4" : "frente"}: ${n} nós no #sala svg (${b} B), ${v} na camada`);
    ok(!errs.length, `nos ${c.nome} ${w}: erros ${errs.join(" | ")}`);
    await ctx.close();
  }
}

// --desempenho: 4 a escrever; de 4,5 em 4,5 s 2 vão e vêm (Dev: chamados ou não; genérica-10: acabam e voltam, os outros 3 sentados)
async function desempenho(browser, cfg) {
  const SALA = arg("sala") || "dev", g = INV, ed = (r) => A(r, r === "test-engineer" ? "terminal" : "editar");
  const t = SALA === "dev" ? (com) => devT([...["backend-engineer", "frontend-engineer", "test-engineer", "code-reviewer"].map(ed), ...(com ? ["devops-engineer", "infra-engineer"].map(ed) : [])], "verde")
    : SALA === "generica-10" ? (com) => sessao([...g.slice(0, 4).map(ed), ...g.slice(4, 6).map((r, i) => (com ? ed(r) : feito(r, i + 1))), ...g.slice(6).map((r) => ag(r))]) : null;
  if (!ok(t, `--sala=${SALA}: dev ou generica-10`)) return;
  for (const w of LARG) for (const n of [1, 2]) {
    const { ctx, page, errs } = await abrir(browser, w, { nome: SALA }, cfg, [0, 1].map((i) => estado(DIA, cfg, { tasks: [t(i)] })));
    if (BROWSER === "chromium") await (await ctx.newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await parado(page, 20000);
    const r = await page.evaluate(() => new Promise((fim) => {
      const ts = [], t0 = performance.now(), camada = () => document.querySelectorAll("#sala-vida svg *").length, max = [0];
      window.__f7 = 1; tick();
      const ticks = [[4500, 0], [9000, 1]].map(([ms, k]) => setTimeout(() => { window.__f7 = k; tick(); }, ms));
      const f = (t) => { ts.push(t); max[0] = Math.max(max[0], camada()); if (t - t0 < 12000) requestAnimationFrame(f); else { ticks.forEach(clearTimeout); fim({ ts, t0, camada: max[0] }); } };
      requestAnimationFrame(f);
    }));
    const d = r.ts.slice(1).map((t, i) => [t - r.t0, t - r.ts[i]]), lentos = d.filter(([, x]) => x > 33).length, d1 = d.filter(([t]) => t > 1000);
    const muito = d1.filter(([, x]) => x > 100).length, pior = Math.max(0, ...d1.map(([, x]) => x)), pc = (100 * lentos) / d.length;
    console.log(`desempenho ${SALA} ${BROWSER}${BROWSER === "chromium" ? " cpu4x" : ""} ${w} corrida ${n}: ${d.length} fotogramas, > 33 ms ${lentos} (${pc.toFixed(2)} %), `
      + `> 100 ms depois do 1.º s ${muito} (pior ${pior.toFixed(1)} ms), camada até ${r.camada} nós`);
    ok(!errs.length, `desempenho ${SALA} ${w} #${n}: erros ${errs.join(" | ")}`);
    await ctx.close();
  }
}

// --video: PNG da pose final + MP4/GIF de ≈ 10 s depois da 2.ª sondagem (demo: 10 s depois de abrir), cada ficheiro ≤ 1 MB
async function video(browser, cfg) {
  const filme = !SO_PNG && FF;
  if (!SO_PNG && !FF) console.warn("aviso: sem FFMPEG no ambiente, só PNG");
  for (const c of CENAS.filter((c) => (!SO || SO.includes(c.nome)) && !(ANTES && c.extra))) for (const w of LARG) {
    const tag = `${c.nome} ${w}`, nome = `sala-fase7-${c.nome}-${w}${c.extra ? "" : ANTES ? "-antes" : "-depois"}`, feitos = [];
    const { ctx, page, errs } = await abrir(browser, w, c, cfg);
    ok(!!(await page.$("#sala svg.v34")) === !ANTES, `${tag}: ${ANTES ? "de frente" : "em 3/4"}`);
    await parado(page, 16000);
    const dir = mkdtempSync(path.join(os.tmpdir(), "f7-")), t0 = Date.now(), dpr = w < 600 ? 2 : 1;
    if (c.seq?.().length > 1) await page.evaluate(() => { window.__f7 = 1; tick(); });
    if (filme && !c.extra) for (let n = 0; Date.now() - t0 < 10000; n++) await page.locator("#office").screenshot({ path: path.join(dir, `f${String(n).padStart(4, "0")}.png`) });
    const dt = Date.now() - t0;
    await parado(page, 16000);
    if (c.reduzir) ok(!(await correr(page)), `${tag}: reduzir movimento sem animações no #office`);
    await page.locator("#office").screenshot({ path: path.join(OUT, nome + ".png") });
    feitos.push(nome + ".png");
    const fr = readdirSync(dir).length;
    if (fr > 1) {
      const fps = String(Math.max(1, Math.round((1000 * fr) / dt))), src = ["-y", "-loglevel", "error", "-framerate", fps, "-i", path.join(dir, "f%04d.png")];
      const esc = w > 700 ? 2 : dpr, mp4 = path.join(OUT, nome + ".mp4"), gif = path.join(OUT, nome + ".gif");
      // 1.ª tentativa com a qualidade de leitura; a 2.ª mais leve, só se passar de 1 MB
      for (const crf of [28, 36]) { try { execFileSync(FF, [...src, "-vf", `pad=ceil(iw/2)*2:ceil(ih/2)*2`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", String(crf), "-movflags", "+faststart", mp4]); }
        catch { execFileSync(FF, [...src, "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-c:v", "mpeg4", "-q:v", String(crf / 4), mp4]); } // ffmpeg sem x264
        if (statSync(mp4).size <= MB) break; }
      for (const [f, cores] of [[10, 64], [6, 32]]) { execFileSync(FF, [...src, "-vf", `fps=${f},scale=iw/${esc}:-1:flags=neighbor,split[a][b];[a]palettegen=max_colors=${cores}[p];[b][p]paletteuse=dither=none`, gif]);
        if (statSync(gif).size <= MB) break; }
      feitos.push(nome + ".mp4", nome + ".gif");
    }
    rmSync(dir, { recursive: true, force: true });
    for (const f of feitos) { const b = statSync(path.join(OUT, f)).size; console.log(`${f} (${b} B${f.endsWith(".png") ? "" : `, ${fr} fotogramas`})`); ok(b <= MB, `${f}: ≤ 1 MB (${b} B)`); }
    ok(!errs.length, `${tag}: erros na consola ${errs.join(" | ")}`);
    await ctx.close();
  }
}

try {
  for (let i = 0; ; i++) {
    try { if ((await fetch(BASE + "healthz")).ok) break; } catch {}
    if (i > 50) throw new Error("server.py não respondeu em /healthz");
    await new Promise((r) => setTimeout(r, 100));
  }
  const cfg = await (await fetch(BASE + "api/config")).json();
  ok(cfg.squads?.some((q) => q.id === "atendimento"), "a config tem a squad genérica «atendimento»");
  mkdirSync(OUT, { recursive: true });
  const browser = tem("so-arranque") ? null : await pw[BROWSER].launch(BROWSER === "webkit" && process.env.WK_EXE ? { executablePath: process.env.WK_EXE } : {});
  if (browser && MODO) await { nos, desempenho, video }[MODO](browser, cfg);
  if (browser && !MODO) for (const [nome, agora, antes, depois, caps, movimento] of CENARIOS) {
    if (SO && !SO.includes(nome)) continue;
    for (const w of LARG) {
      const ctx = await browser.newContext({ viewport: { width: w, height: ALTURA[w] || 900 }, colorScheme: "dark", reducedMotion: movimento || "no-preference" });
      await ctx.addInitScript(() => { try { localStorage.setItem("tema", "escuro"); localStorage.setItem("aprSecao", "1"); } catch {} });
      const page = await ctx.newPage(), errs = [];
      await page.clock.setFixedTime(new Date(agora)); // só o Date fica fixo; temporizadores e animações correm em tempo real
      page.on("pageerror", (e) => errs.push(String(e)));
      page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
      const seq = [antes, depois].filter(Boolean).map((x) => estado(agora, cfg, x));
      let n = 0;
      await page.route("**/api/state", (r) => r.fulfill({ json: seq[Math.min(n++, seq.length - 1)] }));
      await page.route("**/api/entregas", (r) => r.fulfill({ json: { itens: [] } }));
      await page.goto(BASE);
      await page.waitForFunction(() => document.querySelector("#sala-vida") && document.querySelector("#sala svg"));
      if (antes) await page.evaluate(() => tick());
      let t0 = 0;
      for (const [ms, suf] of caps) {
        await page.waitForTimeout(ms - t0); t0 = ms;
        const f = path.join(OUT, `sala-${nome}${suf}-${w}.png`);
        await page.locator("#office").screenshot({ path: f });
        console.log(path.basename(f));
      }
      // mãos (adenda ao ADR-026): a correr só em quem escreve, com o ritmo do gesto; paradas com «reduzir movimento»
      const m = await page.evaluate(() => {
        const g = (k) => [...document.querySelectorAll(`#sala .sv-${k} .sv-ta, #sala .sv-${k} .sv-tb`)];
        const corre = (e) => e.getAnimations().filter((a) => a.playState === "running").map((a) => a.effect.getTiming().duration);
        const cab = [...document.querySelectorAll("#sala .work .cab")].filter((e) => corre(e).length).length; // só quem lê
        return { cab, ...Object.fromEntries(["escrever", "devagar", "ler"].map((k) => [k, { n: g(k).length, ms: [...new Set(g(k).flatMap(corre))] }])) };
      });
      if (nome === "a-trabalhar") {
        ok(m.escrever.n && String(m.escrever.ms) === "500" && m.devagar.n && String(m.devagar.ms) === "1000" && m.ler.n && !m.ler.ms.length && m.cab === m.ler.n / 2,
          `${nome} ${w}: mãos a escrever (500 ms), devagar (1000 ms), paradas a ler e só aí a cabeça mexe (${JSON.stringify(m)})`);
      }
      if (movimento === "reduce") ok(!m.escrever.ms.length && !m.devagar.ms.length && !m.cab, `${nome} ${w}: mãos e cabeça paradas (${JSON.stringify(m)})`);
      const rot = await page.getAttribute("#sala svg", "aria-label");
      if (nome.startsWith("apagada")) ok(/sala apagada/.test(rot), `${nome} ${w}: aria-label sem «sala apagada» (${rot})`);
      if (nome.startsWith("precisa")) {
        ok(/precisa de ti: 1 aprovação/.test(rot), `${nome} ${w}: aria-label (${rot})`);
        const b = await page.locator("#sala-vida .sv-gestor").boundingBox();
        ok(b && b.width >= 44 && b.height >= 44, `${nome} ${w}: botão do gestor com ${b?.width}×${b?.height}`);
        await page.locator("#sala-vida .sv-gestor").focus();
        await page.evaluate(() => tick());
        ok(await page.evaluate(() => document.activeElement?.matches(".sv-gestor")), `${nome} ${w}: o foco saiu do gestor depois da sondagem`);
        await page.keyboard.press("Enter");
        ok(await page.evaluate(() => !document.querySelector("#aprovacoes").hidden && document.activeElement?.closest("#apr-list")), `${nome} ${w}: Enter no gestor não abriu a aprovação`);
      }
      ok(!errs.length, `${nome} ${w}: erros ${errs.join(" | ")}`);
      await ctx.close();
    }
  }
  await browser?.close();
  if (!browser) for (const c of CENAS) c.seq?.().forEach((t) => ok(estado(DIA, cfg, { tasks: [t] }).tasks.length === 1, `${c.nome}: estado montado`));
  console.log(browser ? `capturas em ${OUT}` : `arranque: server.py em ${BASE} e ${CENAS.length} cenas da fase 7 montadas`);
} finally {
  srv.kill();
}
console.log(falhas ? `${falhas} falha(s)` : "tudo bem");
process.exit(falhas ? 1 : 0);
