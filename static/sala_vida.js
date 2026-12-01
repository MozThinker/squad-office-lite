// Sala com vida (SPEC lite-office-vida, ADR-026): cada estado real tem pose + lugar. Carregado a pedido pelo index.html na
// 1.ª pintura (import()). Em cada paint() recebe a tarefa visível e reduz-a a uma «vista» (quem está, o que faz); o room()
// pergunta-lhe a pose e o monitor de cada secretária e desenha o SVG estático (pose final). As exportadas no topo são puras
// (testes em node, tests/sala_vida_test.mjs); a parte DOM vem no fim. Cores fixas: o desenho é igual em todos os temas.

// arte de frente (grelhas, copa) no sala_frente.js, reexportada
import { GRELHAS, FIXAS, grelhaSvg, COPA, COPA_COR, MOBILIA, grelhaRle, copaSvg } from "./sala_frente.js";
export { GRELHAS, FIXAS, grelhaSvg, COPA, COPA_COR, MOBILIA, grelhaRle, copaSvg };
// vista 3/4 (ADR-028): o index.html passa a planta do sala_cima.js em sala.G; sem G tudo como de frente (ADR-026/027)
import { penteadoDe, tons, linhaAndar, andarSvg } from "./sala_arte.js";

// ---- puras

// ícones 5×4 do ecrã do monitor por kind da actividade (act.js): «#» tinta, «.» ecrã
const ICONES = {
  ler: [".#.#.", "##.##", "##.##", "#####"], editar: ["...##", "..##.", ".##..", "#...."], terminal: ["#....", ".#...", "#....", "..###"],
  testes: ["....#", "...#.", "#.#..", ".#..."], web: [".###.", "#.#.#", "#.#.#", ".###."], delegar: ["...#.", "#####", "...#.", "....."],
  pensar: [".....", "#.#.#", ".....", "....."] };
export const GENERICO = ["###..", ".....", "####.", "....."]; // kinds do GitHub (pr_*, push, ci_*) e desconhecidos
export const iconeMonitor = (kind) => (Object.hasOwn(ICONES, kind ?? "") ? ICONES[kind] : GENERICO);

// [ecrã, tinta] por kind, para se distinguirem a 390 px pela cor: testes verde, terminal escuro, ler/web página clara; o resto azul
const AZUL = ["#4fc3f7", "#0d47a1"];
export const CORES_MONITOR = { testes: ["#66bb6a", "#1b5e20"], terminal: ["#000000", "#b9f6ca"], ler: ["#eceff1", "#37474f"], web: ["#eceff1", "#1565c0"] };
export const coresMonitor = (kind) => (Object.hasOwn(CORES_MONITOR, kind ?? "") ? CORES_MONITOR[kind] : AZUL);
const rect = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
// ecrã 5×4 em (x, y), 1 px por célula; null = desligado
export function monitorSvg(kind, x, y) {
  if (kind === null) return rect(x, y, 5, 4, "#263238");
  const [ecra, tinta] = coresMonitor(kind);
  let s = rect(x, y, 5, 4, ecra);
  iconeMonitor(kind).forEach((l, j) => [...l].forEach((c, i) => { if (c === "#") s += rect(x + i, y + j, 1, 1, tinta); }));
  return s;
}

// «!» âmbar (14×20) à direita da cabeça do gestor de mão no ar (coordenadas do viewBox; o lugar é o canto do sprite antes da escala ×2)
const AMBAR = "#ffb74d";
export const exclamacao = (x, y) => rect(x + 16, y - 13, 14, 20, AMBAR) + rect(x + 21, y - 10, 4, 10, "#212121") + rect(x + 21, y + 2, 4, 3, "#212121");
// contorno âmbar FIXO à volta da secretária do gestor (nunca anima: o único âmbar a pulsar é o «!»); ganha ao véu do CI vermelho
export const contornoGestor = (x, y) => `<rect x="${x - 21}" y="${y + 5}" width="52" height="30" fill="none" stroke="${AMBAR}" stroke-width="2"/>`;
// o balão de quem está de pé sobe 8 unidades para não tapar a cabeça
export const subidaBalao = (p) => (["de-pe", "mao-no-ar", "palmas"].includes(p) ? 8 : 0);

// aprovações com decisões abertas por sala (squad do frontmatter; null ou desconhecida → 1.ª sala), mais antigas primeiro
export function aprovacoesDaSala(aprovacoes, salas) {
  const out = Object.fromEntries(salas.map((s) => [s, []])), k = (p) => `${p.criado}\0${p.fonte}\0${p.ficheiro}`;
  for (const p of [...(aprovacoes || [])].sort((a, b) => (k(a) > k(b)) - (k(a) < k(b))))
    if (p.abertas > 0) out[Object.hasOwn(out, p.squad ?? "") ? p.squad : salas[0]].push(p);
  return out;
}

// pés de quem entra (viewBox): porta → corredor de baixo → corredor à direita da coluna (à esquerda na última) → corredor de trás
// da fila → lugar; só segmentos horizontais e verticais. A saída é o mesmo caminho ao contrário
export function caminho([x, y]) {
  const ax = x + 37 > 300 ? x - 27 : x + 37, fy = y - 10;
  return fy === 200 ? [[19, 246], [19, 200], [x + 5, 200]] : [[19, 246], [19, 200], [ax, 200], [ax, fy], [x + 5, fy]];
}
// da secretária (o fim do caminho()) ou da porta (null) até ao lugar i do sofá: corredor da coluna, corredor y = 200 e desce
// para o lugar (pés em y 244); quem volta ou sai faz o caminho ao contrário
export function caminhoCopa(seat, i) {
  const cx = 82 + 20 * i;
  return (seat ? caminho(seat).slice(2).reverse() : [[19, 246], [19, 200]]).concat([[cx, 200], [cx, 244]]);
}
// no máximo 2 a andar ao mesmo tempo (saídas primeiro); os restantes vão logo para a pose final
export function filaAndar(entradas, saidas, aAndar = 0) {
  const todos = [...saidas, ...entradas], n = Math.max(0, 2 - aAndar);
  return { andar: todos.slice(0, n), directo: todos.slice(n) };
}

// copa 3/4 por desenho (Office ADR-031/034): s = sofá de n lugares, m = máquina, t = tapete; a genérica ancorada ao fundo (h − 258)
export const COPAS = { dev: { s: [50, 224], n: 4, m: [34, 216], t: 1, k: 2, a: [128], sai: 1 } };
COPAS.generica = { ...COPAS.dev, a: [] };
export const copaDe = (d, h = 258) => { const G = Object.hasOwn(COPAS, d ?? "") ? COPAS[d] : undefined, y = h - 258;
  return d === "generica" ? { ...G, s: [G.s[0], G.s[1] + y], m: [G.m[0], G.m[1] + y] } : G; };
// pés de quem se senta no lugar i do sofá
export const pe = (G, i) => [G.s[0] + 12 + 20 * i, G.s[1] + 20];

const uniq = (a) => [...new Set(a)];
// vista de uma sala: t = tarefa visível (null = sem tarefa); roleOf mapeia papéis desconhecidos para o Biscate
// aprs = aprovações abertas da sala ({fonte, ficheiro, titulo})
export function vista(t, salaId, sala, roleOf, aprs = []) {
  t ||= null;
  const ag = t?.agents || [], working = uniq((t?.working || []).map(roleOf)), usados = uniq(ag.map((a) => roleOf(a.role)));
  const comTarefa = !!t && (t.running || t.status === "a preparar"); // «a preparar» (ADR-025) já acende a sala
  // feitos: todos os agentes do papel acabaram (com a tarefa parada, todos os usados: CA-3)
  const feitos = comTarefa ? usados.filter((r) => !working.includes(r) && ag.every((a) => roleOf(a.role) !== r || a.finished)) : usados;
  const kinds = {};
  for (const a of [...ag.filter((a) => !a.active), ...ag.filter((a) => a.active)]) if (a.act && !a.finished) kinds[roleOf(a.role)] = a.act.kind;
  if (t?.lead?.act) kinds[sala.lead] = t.lead.act.kind;
  // copa: quem já acabou com a tarefa a correr (salvo o gestor), pela hora de fim (ISO UTC: ordem lexical), empate pelo SEATS;
  // 4 lugares (3/4: do sofá, fixos pela 1.ª hora de fim; null = de quem voltou)
  const H = sala.G, G = H || copaDe(sala.desenho, sala.h), seats = Object.keys(sala.seats),
    fim = (r) => ag.filter((a) => roleOf(a.role) === r && (!H || a.finished)).map((a) => a.end ?? "").sort().at(H ? 0 : -1);
  const copa = comTarefa ? (H ? usados : feitos).filter((r) => r !== sala.lead && fim(r) != null).map((r) => [fim(r), seats.indexOf(r), r])
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])).slice(0, G ? G.n : 4).map(([, , r]) => (feitos.includes(r) || !H ? r : null)) : [];
  return { sala: salaId, id: t?.id ?? null, comTarefa, lead: sala.lead, seats, working, usados, feitos, copa, kinds,
    pr: t?.gh?.pr ?? null, ci: t?.gh?.ci ?? null, aprs, ...(sala.G && { G, xy: sala.seats }) };
}

// pose final de cada lugar: só está na secretária quem a tarefa chamou e ainda não acabou; quem acabou na copa (se tiver lugar);
// o gestor enquanto a tarefa corre e de mão no ar (também com a sala apagada) quando há aprovações à espera
export function poses(V) {
  const out = {};
  for (const r of V.seats) {
    out[r] = r === V.lead ? (V.aprs.length ? "mao-no-ar" : V.comTarefa ? "sentado" : "ausente")
      : V.comTarefa && (V.working.includes(r) || (V.usados.includes(r) && !V.feitos.includes(r))) ? "sentado"
      : V.copa.includes(r) ? "copa" : "ausente";
  }
  if (V.ci === "vermelho" && out["test-engineer"] === "sentado") out["test-engineer"] = "de-pe"; // CI vermelho: o Testes levanta-se
  return out;
}
export const lugarCopa = (V, r) => { const i = V?.copa?.indexOf(r) ?? -1; return i < 0 ? null : i; };
// secretária do confete do PR aberto: quem tem act pr_aberto agora ou na sondagem anterior; senão o gestor
export const alvoConfete = (b, a) => [b, a].map((v) => v && Object.keys(v.kinds).find((r) => v.kinds[r] === "pr_aberto" && b.seats.includes(r))).find(Boolean) || b.lead;


export const MAX_MS = 3000, PULSOS_MS = 10000;
const luz = (v) => (v.comTarefa ? "acesa" : "apagada");
const finais = (b) => [...Object.entries(poses(b)), ["sala", luz(b)]].map(([alvo, p]) => ({ alvo, transicao: "pose", poseFinal: p, ms: 0 }));
// transições entre duas vistas (sondagens) da mesma sala e tarefa: [{alvo, transicao, poseFinal, ms, atraso?}]. Sem anterior, outra
// sala, outra tarefa (salvo vinda de uma sala vazia ou apagada para uma tarefa a correr/a preparar) ou parado: só poses finais (ms 0)
export function transicoes(a, b, o = {}) {
  if (o.parado || !a || a.sala !== b.sala || (a.id !== b.id && (a.comTarefa || !b.comTarefa))) return finais(b);
  const pa = poses(a), pb = poses(b), out = [], ent = [], sai = [], mov = [], add = (alvo, transicao, poseFinal, ms) => out.push({ alvo, transicao, poseFinal, ms });
  if (!a.comTarefa && b.comTarefa) add("sala", "acender", "acesa", 400);
  for (const r of b.seats) {
    const x = pa[r], y = pb[r];
    // copa: mudar de lugar ou entrar nela vindo de fora (excedente) é directo (ms 0, sem caminho)
    if (x === y) { if (y === "copa") { if (lugarCopa(a, r) !== lugarCopa(b, r)) add(r, "copa", y, 0); } else if (y !== "ausente" && a.kinds[r] !== b.kinds[r]) add(r, "icone", b.kinds[r] ?? "", 0); }
    else if (y === "mao-no-ar") { add(r, "levantar", y, 300); add("!", "pulsos", "fixo", PULSOS_MS); }
    else if (x === "mao-no-ar" && !(b.G && y === "ausente")) add(r, "baixar", y, 300);
    else if (y === "copa") { if (x === "ausente") add(r, "copa", y, 0); else mov.push(r); }
    else if (x === "copa") (y === "ausente" ? sai : mov).push(r);
    else if (x === "ausente") ent.push(r);
    else if (y === "ausente") sai.push(r);
    else add(r, y === "de-pe" ? "levantar" : "sentar", y, 300);
  }
  // no limite de 2 a andar contam entradas, saídas, idas à copa e regressos; lugar (só da copa) = o lugar no sofá.
  // 3/4: sem caminho limpo na planta (G.ce/cc/sc), directo; fila: vez()
  const G = b.G, lg = (r) => lugarCopa(pa[r] === "copa" ? a : b, r),
    cam = (r) => !G || !!(lg(r) == null ? G.ce(b.xy[r]) : pb[r] === "ausente" ? G.sc(lg(r)) : G.cc(b.xy[r], lg(r)));
  const f = filaAndar([...ent, ...mov].filter(cam), sai.filter(cam), b.G ? -1 / 0 : o.aAndar);
  for (const r of [...sai, ...ent, ...mov]) {
    const tr = sai.includes(r) ? "sair" : ent.includes(r) ? "entrar" : pa[r] === "copa" ? "voltar" : "ir-copa";
    add(r, tr, pb[r], f.andar.includes(r) ? 1500 : 0);
    if (pa[r] === "copa" || pb[r] === "copa") out.at(-1).lugar = lugarCopa(pa[r] === "copa" ? a : b, r);
  }
  if (!a.pr && b.pr === "aberto") {
    const c = alvoConfete(b, a);
    add("quadro", "casa-pr", "cheia", 0);
    add(c, "confete", pb[c], 1500);
    if (pb[b.lead] === "sentado") add(b.lead, "palmas", "sentado", 1200);
  }
  if (a.pr !== "integrado" && b.pr === "integrado") add("quadro", "faixa", "integrado", MAX_MS);
  if (a.ci !== "vermelho" && b.ci === "vermelho") { add("porta", "feixe", "oculto", MAX_MS); add("sala", "veu-ci", "vermelho", 0); }
  if (a.ci === "vermelho" && b.ci !== "vermelho") add("sala", "veu-ci", "normal", 300);
  // o último a sair apaga a luz
  if (a.comTarefa && !b.comTarefa) out.push({ alvo: "sala", transicao: "apagar", poseFinal: "apagada", ms: 400, atraso: out.some((x) => x.transicao === "sair" && x.ms) ? 1500 : 0 });
  return out;
}
// andarilhos que contam para o limite de 2: só os de papéis cuja pose (ou lugar na copa) não muda entre a e b
export const muda = (a, b, r) => !a || poses(a)[r] !== poses(b)[r] || lugarCopa(a, r) !== lugarCopa(b, r);
export const emCurso = (a, b, andando) => [...andando].filter((r) => !muda(a, b, r)).length;
// 3/4: espera (ms) até ≤ 1 outro (fins f) andar e p acabar; n > 0: ≥ 700
export const vez = (f, a, p = 0, n = 0) => Math.max(n && 700, [...f, 0, 0].sort((x, y) => y - x)[1] - a, p - a);
// fotogramas 3/4 de x; + ms no 1.º (espera)
export function passos34({ alvo: r, transicao: t, lugar: l, poseFinal: p }, V, Pa, ms = 0) {
  const s = V.xy[r], G = V.G, pts = l == null ? G.ce(s) : t == "sair" ? G.sc(l) : G.cc(s, l);
  if (t == "sair" || t == "voltar") pts.reverse();
  return linhaAndar(t == "entrar" || t == "voltar" ? [...pts, G.pe(s)] : t == "sair" && l != null ? pts : [G.pe(s), ...pts],
    { de: ["sentado", "copa"].includes(Pa[r]), sentar: p == "sentado" || (p == "copa" && "sofa"), corte: t == "entrar" || t == "ir-copa" ? "inicio" : "fim" }).map((q) => ({ ...q, t: q.t && q.t + ms }));
}
// sem movimento: reduzir movimento, «Animações» desligado (data-anim=off) ou separador escondido
export const parado = ({ reduz, anim, oculto } = {}) => !!(reduz || anim === "off" || oculto);
// fim do aria-label do SVG da sala (CA-24); nome(papel) já vem escapado do index.html
export const rotulo = (V, nome = (r) => r) => { const n = V.aprs.length, c = V.copa.filter(Boolean);
  return (V.comTarefa ? "" : " · sala apagada") + (c.length ? " · na copa: " + c.map(nome).join(", ") : "")
    + (n ? ` · precisa de ti: ${n} ${n === 1 ? "aprovação" : "aprovações"}` : ""); };
// luz da sala: apagada (sem tarefa) ≠ noite (hora); combináveis. Apagada = véu neutro sobre chão e secretárias, monitores e
// candeeiros desligados; a janela segue a hora (ambiente.js); nunca reutiliza a camada da noite (.amb-n)
export const luzSala = ({ comTarefa, noite }) =>
  ({ luz: comTarefa ? "acesa" : "apagada", veu: !comTarefa, candeeiros: !!(comTarefa && noite), janela: noite ? "escura" : "clara" });
// véu da sala apagada (opacidade no office.css por #office[data-luz]); com buraco na secretária do gestor de mão no ar
export const veuSvg = (h, b) => `<path class="sv-veu" fill-rule="evenodd" fill="#101214" d="M0 33h320v${h - 33}H0z${b ? `M${b[0] - 19} ${b[1] - 11}h48v60h-48z` : ""}"/>`;

// ---- DOM (só no browser): camada #sala-vida, irmã do SVG da sala (#sala), nunca refeita pelo setHtml

let A = null, ant = null, V = null, P = {}, Pa = {}, S = null, svg = null, btn = null, excl = null, pulsar = false, pend = 0, palma = null, nr = 0, nv = 0;
const andam = new Map(), fora = new Set(); // papel → fim do andarilho; quem anda não está desenhado no SVG
const vivos = new Set(); // fim de cada efeito em curso (concluir() corre-os todos)
const rep = () => { pend ||= setTimeout(() => { pend = 0; A.repintar(); }); };
function depois(ms, fim) {
  const f = () => { clearTimeout(id); if (vivos.delete(f)) { fim(); rep(); } }, id = setTimeout(f, ms);
  vivos.add(f);
  return f;
}
const pc = (v, t) => `${(v / t) * 100}%`;
// <g> na camada que sai ao fim de ms (ou com concluir())
function efeito(html, ms, cls = "", fim, p = svg) {
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.innerHTML = html;
  if (cls) g.setAttribute("class", cls);
  p.append(g);
  g.fim = depois(ms, () => { g.remove(); fim?.(); });
  return g;
}
// andarilho na camada: 2 fotogramas, translate pelo caminho com velocidade constante (steps); um por papel (CA-15)
function andar(x) {
  if (V.G) return andar34(x);
  const r = x.alvo, c = A.cor(r), pts = x.lugar == null ? caminho(S.seats[r]) : caminhoCopa(x.transicao === "sair" ? null : S.seats[r], x.lugar);
  andam.get(r)?.();
  if (x.transicao === "sair" || x.transicao === "voltar") pts.reverse();
  const g = efeito(`<g transform="translate(-10 -32) scale(2)">${GRELHAS.ANDAR.map((q, i) => `<g class="sv-${"ab"[i]}">${grelhaSvg(q, c, 0, 0)}</g>`).join("")}</g>`,
    x.ms, "", () => { andam.delete(r); fora.delete(r); });
  let d = 0;
  const l = pts.map((p, i) => (d += i ? Math.abs(p[0] - pts[i - 1][0]) + Math.abs(p[1] - pts[i - 1][1]) : 0));
  g.animate(pts.map((p, i) => ({ transform: `translate(${p[0]}px,${p[1]}px)`, offset: l[i] / d })), { duration: x.ms, easing: "steps(12)", fill: "forwards" });
  andam.set(r, g.fim);
  fora.add(r);
}
// 3/4 (Office ADR-032/033): pela planta, ≤ 15 s, recorte; vez(): espera no 1.º fotograma, invisível (w) a
// entrar ou até a anterior (q) acabar
function andar34(x) {
  const r = x.alvo, s = S.seats[r], G = V.G, pen = penteadoDe(r), q = andam.get(r), h = performance.now(),
    dl = vez([...andam].map(([k, f]) => k != r && f.t || 0), h, q?.t, nv++), w = x.transicao == "entrar" ? dl : (q?.t || h) - h,
    a = andarSvg(passos34(x, V, Pa, dl - w), { ...tons((S.cor || A.cor)(r), pen), ...G.t }, pen, s, S.h || 258, "sv-r" + ++nr, G.rc(s)),
    g = efeito(a.html, a.ms + w, "", () => { q?.(); if (andam.get(r) === g.fim) { andam.delete(r); fora.delete(r); } }, G.andam());
  g.querySelectorAll("[style]").forEach((c, i) => c.animate(a.vis[i], { duration: a.ms, delay: w, fill: "forwards" }));
  g.fim.t = h + a.ms + w;
  andam.set(r, g.fim);
  fora.add(r);
}
const EFEITOS = {
  entrar: andar, sair: andar, "ir-copa": andar, voltar: andar,
  pulsos: (x) => { pulsar = true; depois(x.ms, () => excl?.lastChild.classList.remove("sv-pulso")); },
  palmas: (x) => { palma = x.alvo; depois(x.ms, () => (palma = null)); },
  // confete só sobre a secretária de quem fez o PR (12 papelinhos na caixa do lugar, ≈ 3,5 % da sala)
  confete: (x) => {
    const [sx, sy] = S.seats[x.alvo], cs = ["#ff7043", "#ffd54f", "#ec407a", "#66bb6a", "#64b5f6", "#ab47bc"];
    const g = efeito(cs.concat(cs).map((c) => `<rect width="3" height="2" fill="${c}"/>`).join(""), x.ms);
    for (const r of g.children) {
      const x0 = sx - 16 + Math.random() * 38, y0 = sy - 11 + Math.random() * 12, d = (Math.random() - .5) * 6;
      r.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${x0 + d}px,${y0 + 20 + Math.random() * 16}px)`, opacity: 0 }],
        { duration: x.ms, easing: "steps(12)", fill: "forwards" });
    }
  },
  faixa: (x) => efeito(rect(104, 4, 112, 24, "#2e7d32") + `<text x="160" y="19.5" text-anchor="middle" font-size="9" font-weight="bold" fill="#ffffff" font-family="ui-monospace,monospace">PR integrado</text>`, x.ms),
  // o feixe do CI (≈ 7 % da sala) dá 2 voltas em 3 s e desaparece; o parado do index.html fica escondido (office.css)
  feixe: (x) => efeito(`<path d="M19 198 L190 165 L190 231 Z" fill="#ff1744" opacity=".22"/>`, x.ms, "sv-feixe"),
};

// api = { raiz: #office, cor(role), salas(), repintar(), abrir(p) }
export function iniciar(api) {
  A = api;
  const c = document.createElement("div");
  c.id = "sala-vida";
  c.innerHTML = `<svg viewBox="0 0 320 258" shape-rendering="crispEdges" aria-hidden="true" focusable="false"></svg><button type="button" class="sv-gestor" hidden></button>`;
  A.raiz.append(c);
  [svg, btn] = c.children;
  btn.onclick = () => V?.aprs[0] && A.abrir(V.aprs[0]);
  btn.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") e.stopPropagation(); }; // o keydown do #office faz preventDefault nelas
  // ao voltar ao separador, os eventos perdidos não se repetem: a próxima render só mostra a pose final
  const oculto = () => { if (document.hidden) A.raiz.dataset.oculto = ""; else delete A.raiz.dataset.oculto; }; // mãos paradas (office.css)
  oculto();
  document.addEventListener("visibilitychange", () => { oculto(); if (!document.hidden) ant = null; concluir(); });
}

// em cada paint(), antes do room(); idempotente (a mesma vista não faz nada). animate falso (pesquisa, período, clique): só pose final
export function render(t, salaId, sala, aprovacoes, animate) {
  sala = sala.G?.A?.(sala, t, (r) => (Object.hasOwn(sala.seats, r ?? "") ? r : "general")) || sala; // planta A+ (sala_planta.js)
  const aprs = (aprovacoesDaSala(aprovacoes, A.salas())[salaId] || []).map(({ fonte, ficheiro, titulo }) => ({ fonte, ficheiro, titulo }));
  const b = vista(t, salaId, sala, (r) => (Object.hasOwn(sala.seats, r ?? "") ? r : "general"), aprs);
  if (ant && JSON.stringify(ant) === JSON.stringify(b)) return;
  const tr = transicoes(ant, b, { parado: parado({ reduz: matchMedia("(prefers-reduced-motion: reduce)").matches,
    anim: document.documentElement.dataset.anim, oculto: document.hidden }) || !animate, aAndar: emCurso(ant, b, andam.keys()) }), velha = ant;
  if (tr[0]?.transicao === "pose") for (const f of [...vivos]) f();
  V = b; Pa = P; P = poses(b); S = sala; ant = b; nv = 0;
  svg.setAttribute("viewBox", `0 0 320 ${sala.h || 258}`);
  // quem muda de pose ou lugar sem novo andarilho (ms 0, levantar, sentar…) cai já na pose final; um novo andar segue o antigo
  for (const x of tr) if (andam.has(x.alvo) && muda(velha, b, x.alvo) && !(x.ms && EFEITOS[x.transicao] === andar)) andam.get(x.alvo)();
  for (const x of tr) if (x.ms) EFEITOS[x.transicao]?.(x);
  for (const x of tr) { // 3/4: apaga no fim do último
    if (x.alvo === "sala" && x.transicao === "pose") acender(x.poseFinal === "acesa");
    if (x.transicao === "acender" || x.transicao === "apagar") depois(V.G && x.atraso ? Math.max(...[...andam].map(([, f]) => f.t - performance.now() || 0))
      : x.atraso || 0, () => acender(x.poseFinal === "acesa")); // depois do setHtml: o véu transita
  }
  gestor();
}

// gestor com aprovações: «!» na camada e botão por cima do lugar (nunca recriado: o foco fica entre sondagens)
function gestor() {
  const [x, y] = S.seats[V.lead], h = S.h || 258, n = V.aprs.length, G = V.G, k = `${x},${y},${!G}`;
  btn.hidden = !n;
  if (excl && (!n || excl.dataset.k !== k)) { excl.remove(); excl = null; }
  if (!n) return;
  btn.setAttribute("aria-label", "Abrir aprovação: " + V.aprs[0].titulo);
  Object.assign(btn.style, G ? { left: pc(x - 8, 320), top: pc(y - 33, h), width: pc(40, 320), height: pc(40, h) } // 3/4: por cima do «!»
    : { left: pc(x - 20, 320), top: pc(y - 25, h), width: pc(50, 320), height: pc(74, h) });
  if (!excl) {
    excl = document.createElementNS("http://www.w3.org/2000/svg", "g");
    excl.dataset.k = k;
    excl.innerHTML = G ? G.ex(x, y) : contornoGestor(x, y) + `<g>${exclamacao(x, y)}</g>`;
    svg.append(excl);
  }
  if (pulsar) excl.lastChild.classList.add("sv-pulso"); // só o «!» pulsa; o contorno fica fixo
  pulsar = false;
}

function acender(sim) {
  A.raiz.dataset.luz = luzSala({ comTarefa: sim }).luz;
}

// replay: a camada desliga-se (sem «!», botão, véu, nem efeitos) e esquece a vista anterior
export function parar() {
  for (const f of [...vivos]) f();
  if (A) delete A.raiz.dataset.luz;
  excl?.remove(); excl = null; ant = V = null; P = {};
  if (btn) btn.hidden = true;
}

// fim de todos os efeitos (separador escondido/visível): pose final do estado actual
export function concluir() {
  for (const f of [...vivos]) f();
  if (A) rep();
}

// pose desenhada agora no SVG
export const pose = (role) => (fora.has(role) ? "fora" : palma === role && P[role] === "sentado" ? "palmas" : P[role] ?? "ausente");
// gesto de quem trabalha sentado, por act.kind (ADR-026, adenda): ler = cabeça e mãos paradas; editar (Edit/Write) e terminal =
// mãos a escrever; testes e o resto = mãos a escrever devagar. gesto() = classe do <g> das mãos no index.html (office.css)
export const gestoDe = (kind) => (kind === "ler" ? "ler" : ["editar", "terminal"].includes(kind) ? "escrever" : "devagar");
export const gesto = (role) => "sv-" + gestoDe(V?.kinds[role]);
// ecrã do monitor: ligado (ícone do kind) só em quem está e trabalha
export const monitor = (role, x, y) => monitorSvg(!["ausente", "fora"].includes(pose(role)) && V?.working.includes(role) ? V.kinds[role] ?? "" : null, x, y);

// pessoa de pé (de pé, mão no ar, palmas em 2 fotogramas); "" para sentado (desenha o index.html) e ausente
export function figura(role, x, y) {
  const p = pose(role), c = A.cor(role);
  if (p === "palmas") return GRELHAS.PALMAS.map((g, i) => `<g class="sv-${"ab"[i]}">${grelhaSvg(g, c, x, y - 6)}</g>`).join("");
  const g = { "de-pe": GRELHAS.DE_PE, "mao-no-ar": GRELHAS.MAO_NO_AR }[p];
  return g ? `<g>${grelhaSvg(g, c, x, y - 6)}</g>` : "";
}

export const subida = (role) => subidaBalao(pose(role));
export const rotuloSala = () => (V ? rotulo(V, A.nome) : "");
// mobília da copa (sempre, também no Replay) e quem lá está sentado agora (quem anda não está desenhado)
export const copa = () => copaSvg((V?.copa || []).map((r) => (pose(r) === "copa" ? r : null)), A.cor, A.nome);
// linha visível do painel da tarefa: todos os que já entregaram com a tarefa a correr (também os que não couberam na copa);
// calculada da tarefa (não da vista da camada) para valer também no Replay, onde o painel continua ao vivo
export const entreguesH = (t, ro, lead) => { const v = vista(t, null, { lead, seats: {} }, ro), f = v.comTarefa ? v.feitos.filter((r) => r !== lead) : [];
  return f.length ? `<div class="sub">Já entregaram: ${f.map(A.nome).join(", ")}</div>` : ""; };
export const veu = (h) => veuSvg(h, V && P[V.lead] === "mao-no-ar" && S.seats[V.lead]);

