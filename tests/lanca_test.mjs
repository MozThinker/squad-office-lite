// Testes de static/lanca.js (ADR-024): selo, botão e estado depois de aprovar de uma linha de «## Decisões».
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../static/lanca.js";

const L = globalThis.LANCA;

test("com marca e lançamento ligado: selo ▶, «Aprovar e lançar» e o leitor de ecrã diz a tarefa", () => {
  const d = { id: "L1", texto: "Lançar `x`", lanca: "loja-v2", lancamento: "ligado", valor: null };
  assert.deepEqual(L.selo(d), { icone: "▶", texto: "Aprovar lança a tarefa", slug: "loja-v2", classe: "lanca-on" });
  assert.deepEqual(L.botao(d), { rotulo: "Aprovar e lançar", aria: "Aprovar e lançar a tarefa loja-v2" });
  assert.deepEqual(L.botao({ ...d, valor: "30 €" }), { rotulo: "Aprovar e lançar · 30 €", aria: "Aprovar e lançar a tarefa loja-v2 · 30 €" });
  assert.equal(L.lanca(d), true);
});

test("com marca e lançamento desligado (ou estado desconhecido): «Lançamento desligado: aprovar só regista» e «Aprovar»", () => {
  for (const lancamento of ["desligado", undefined, null, "outro"]) {
    const d = { id: "L1", lanca: "x", lancamento };
    assert.deepEqual(L.selo(d), { icone: "⏸\uFE0E", texto: "Lançamento desligado: aprovar só regista", slug: "x", classe: "lanca-off" });
    assert.deepEqual(L.botao(d), { rotulo: "Aprovar", aria: null });
    assert.equal(L.lanca(d), false);
    assert.equal(L.aprovado(d), "Aprovado");
  }
});

test("sem marca (ou slug inválido vindo do servidor): «Aprovar só regista», discreto, sem ícone", () => {
  for (const lanca of [null, undefined, "", "Maius", "a/b", "-x", 3]) {
    const d = { id: "P1", lanca, lancamento: "ligado" };
    assert.deepEqual(L.selo(d), { icone: "", texto: "Aprovar só regista", slug: null, classe: "lanca-reg" });
    assert.deepEqual(L.botao(d), { rotulo: "Aprovar", aria: null });
    assert.equal(L.aprovado(d), "Aprovado");
  }
  assert.deepEqual(L.botao({ valor: "1 200 MT" }), { rotulo: "Aprovar · 1 200 MT", aria: null });
});

test("depois de aprovada: tarefa lançada, à espera do lançamento ou só «Aprovado»", () => {
  assert.equal(L.aprovado({ lanca: "x", lancamento: "lancada" }), "Aprovado: tarefa lançada");
  assert.equal(L.aprovado({ lanca: "x", lancamento: "espera" }), "Aprovado: à espera do lançamento");
  assert.equal(L.aprovado({ lanca: "x", lancamento: "desligado" }), "Aprovado");
});

test("o index.html carrega o lanca.js antes do script principal e usa-o no cartão (sem a marca crua)", () => {
  const h = readFileSync(new URL("../static/index.html", import.meta.url), "utf8");
  assert.match(h, /<script src="lanca\.js"><\/script>\n<script src="act\.js"><\/script>/);
  const b = h.slice(h.indexOf("// ---- aprovações"), h.indexOf("// ---- fim aprovações"));
  assert.match(b, /LZ\.botao\(d\)/);
  assert.match(b, /aSelo\(d, p\.ficheiro\)/);
  assert.doesNotMatch(b, /\[lança:/);
});

test("pedido de acções (ADR-021): sem marca o selo diz que aprovar executa, nunca «Aprovar só regista»", () => {
  const exec = { icone: "⚡", texto: "Aprovar executa esta acção", slug: null, classe: "lanca-acc" };
  const reg = { icone: "", texto: "Aprovar só regista", slug: null, classe: "lanca-reg" };
  for (const f of ["accoes-atendimento-20261119-1.md", "accoes-x-20261201-12.md"]) {
    assert.deepEqual(L.selo({ id: "A1", lanca: null }, f), exec, f);
    assert.equal(L.accoes(f), true);
  }
  // pedido normal (ou sem ficheiro, como antes): continua «Aprovar só regista»
  for (const f of [undefined, null, 3, "", "orcamento-20261119.md", "rel-accoes-20261119-1.md", "Accoes-x.md"]) {
    assert.deepEqual(L.selo({ id: "P1", lanca: null }, f), reg, String(f));
    assert.equal(L.accoes(f), false);
  }
  // com marca manda o ADR-024, em qualquer pedido
  assert.equal(L.selo({ lanca: "x", lancamento: "ligado" }, "accoes-a-20261119-1.md").classe, "lanca-on");
  assert.equal(L.selo({ lanca: "x", lancamento: "desligado" }, "accoes-a-20261119-1.md").classe, "lanca-off");
});

test("o cartão passa o ficheiro do pedido ao selo e mostra o texto certo nos dois casos", async () => {
  const vm = await import("node:vm");
  const h = readFileSync(new URL("../static/index.html", import.meta.url), "utf8");
  const b = h.slice(h.indexOf("// ---- aprovações"), h.indexOf("// ---- fim aprovações"));
  assert.match(b, /\$\{aSelo\(d, p\.ficheiro\)\}/);
  // o mesmo teste do nome que esconde «Aprovar todas» (ADR-021)
  assert.match(b, /const aTodas = \(p, n\) => n >= 2 && !\/\^accoes-\/\.test\(p\.ficheiro\)/);
  assert.match(readFileSync(new URL("../static/lanca.js", import.meta.url), "utf8"), /\/\^accoes-\/\.test\(ficheiro\)/);
  const a = b.indexOf("function aSelo("), fn = b.slice(a, b.indexOf("\n}\n", a) + 2);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  // sem lanca.js (não carregou) não há selo: melhor nada do que um texto errado num pedido de acções
  assert.equal(vm.runInNewContext(`${fn}; aSelo`, { LZ: undefined, esc })({ id: "A1" }, "accoes-a-20261119-1.md"), "");
  {
    const aSelo = vm.runInNewContext(`${fn}; aSelo`, { LZ: L, esc });
    const n = aSelo({ id: "P1", lanca: null }, "pedido-20261119.md"), x = aSelo({ id: "A1", lanca: null }, "accoes-atendimento-20261119-1.md");
    assert.match(n, /class="lanca lanca-reg"><span>Aprovar só regista<\/span>/);
    assert.match(x, /class="lanca lanca-acc"><span class="lanca-i" aria-hidden="true">⚡<\/span> <span>Aprovar executa esta acção<\/span>/);
    assert.doesNotMatch(x, /só regista/);
  }
});
