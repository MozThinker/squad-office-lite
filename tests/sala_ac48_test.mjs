// SPEC fase 7 A+ CA-29 (AC-48): o nome da referência externa dos pareceres («referência (H.)») não entra em static/,
// tools/, docs/, README* nem CHANGELOG; o caminho do ffmpeg também não (o tool só lê FFMPEG do ambiente).
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";

const RAIZ = new URL("..", import.meta.url);
const REF = /habbl[a]ud/i; // escrito assim para o próprio teste não aparecer num git grep do nome
// já no main antes da fase 7 (parecer de 28/11, PR #43): fora do âmbito desta SPEC, registado no QA
const ANTES = new Set(); // o parecer de 28/11 (#43) foi limpo na fase 7

// a árvore pública não tem docs/ (scripts/preparar-publico.sh): aí só essa pasta pode faltar
const ficheiros = (dir) => dir === "docs/" && !existsSync(new URL(dir, RAIZ)) ? [] : readdirSync(new URL(dir, RAIZ), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? ficheiros(`${dir}${e.name}/`) : [`${dir}${e.name}`]));
const raiz = readdirSync(RAIZ).filter((f) => /^(README.*\.md|CHANGELOG\.md)$/.test(f));

test("CA-29 (AC-48): o nome da referência externa não está em static/, tools/, docs/ (incl. capturas), README* nem CHANGELOG", () => {
  const todos = [...["static/", "tools/", "docs/"].flatMap(ficheiros), ...raiz];
  if (existsSync(new URL("docs/", RAIZ))) {
    assert.ok(todos.some((f) => f.startsWith("docs/capturas/sala-fase7-")), "as capturas da fase 7 são verificadas");
  }
  const com = todos.filter((f) => !ANTES.has(f) && REF.test(readFileSync(new URL(f, RAIZ)).toString("latin1")));
  assert.deepEqual(com, []);
});

test("CA-29: nenhum caminho absoluto do ffmpeg em tools/, tests/, static/ nem nos docs", () => {
  const todos = [...["static/", "tools/", "tests/"].flatMap(ficheiros), ...raiz, "DECISIONS.md"].filter((f) => !/\.(png|gif|mp4)$/.test(f));
  const com = todos.filter((f) => /\/(usr|opt|home|snap|tmp)\/[^\s"'`]*ffmpeg/i.test(readFileSync(new URL(f, RAIZ), "utf8")));
  assert.deepEqual(com, []);
});
