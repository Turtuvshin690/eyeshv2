import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gradeFill, FILL_SUBJECT_KEYS, FILL_VARIANTS, type FillTask } from '../src/lib/fill.ts';

test('grading counts only letters with a verified key', () => {
  const task: FillTask = {
    id: 'x-A-2.1', variant: 'A', number: '2.1', pages: [], points: 6,
    letters: ['a', 'b', 'c'], answers: { a: 2, b: null, c: 5 },
  };
  const result = gradeFill(task, { a: '2', b: '1', c: '4' });
  assert.equal(result.correct, 1);
  assert.equal(result.total, 2);
  assert.deepEqual(result.results, { a: true, b: null, c: false });
});

test('every fill subject has four variants with four tasks and valid keys', () => {
  for (const subject of FILL_SUBJECT_KEYS) {
    const tasks: FillTask[] = JSON.parse(readFileSync(new URL(`../src/data/fill/${subject}.json`, import.meta.url), 'utf8'));
    assert.equal(tasks.length, 16, `${subject} task count`);
    for (const variant of FILL_VARIANTS) {
      for (const number of ['2.1', '2.2', '2.3', '2.4']) {
        const task = tasks.find((t) => t.variant === variant && t.number === number);
        assert.ok(task, `${subject} ${variant} ${number}`);
        assert.ok(task.pages.length > 0, `${task.id} has a source page`);
        assert.deepEqual(Object.keys(task.answers).sort(), [...task.letters].sort(), `${task.id} keys`);
        for (const value of Object.values(task.answers)) {
          assert.ok(value === null || (Number.isInteger(value) && value >= 0 && value <= 9), `${task.id} digit`);
        }
      }
    }
  }
});
