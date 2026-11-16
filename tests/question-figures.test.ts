import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const banks = new URL('../src/data/questions/', import.meta.url);
const questions = readdirSync(banks).flatMap(file => JSON.parse(readFileSync(new URL(file, banks), 'utf8')));

test('every referenced figure ships as a local PNG with a description', () => {
  let count = 0;
  for (const q of questions.filter((q: any) => q.figure)) {
    count++;
    assert.match(q.figure, /^\/figures\/[\w-]+\.png$/, q.id);
    const png = readFileSync(new URL(`../public${q.figure}`, import.meta.url));
    assert.equal(png[1], 0x50, `${q.id}: not a PNG`); // 'P' of PNG magic
    assert.equal(png[2], 0x4e, `${q.id}: not a PNG`); // 'N'
    assert.ok(png.length > 2000, `${q.id}: figure suspiciously small (${png.length}B)`);
    assert.ok(q.figureAlt?.trim(), `${q.id}: missing figureAlt`);
  }
  assert.ok(count > 100, `only ${count} figures — expected hundreds across the ESH bank`);
});
