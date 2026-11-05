import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createQuiz, quizReducer } from '../src/lib/quiz.ts';
import type { Question } from '../src/lib/questions.ts';
import { makeProgress, parseProgress, restoreProgress, progressKey, readProgress, writeProgress, clearProgress } from '../src/lib/progress.ts';

const list: Question[] = JSON.parse(readFileSync(new URL('../src/data/questions/math.json', import.meta.url), 'utf8'));
const now = 1_000_000;

test('resuming preserves checked answers, current question and unchecked selection', () => {
  let state = quizReducer(createQuiz(list), { type: 'select', letter: list[0].answer });
  state = quizReducer(state, { type: 'check' });
  state = quizReducer(state, { type: 'next' });
  state = quizReducer(state, { type: 'select', letter: 'B' });
  const saved = makeProgress('math', 'practice', state, null, now);
  assert.ok(saved);
  const parsed = parseProgress(JSON.stringify(saved), now);
  assert.ok(parsed);
  const restored = restoreProgress(parsed, list);
  assert.deepEqual(restored, state);
  const legacy = { ...saved, questionIds: undefined };
  assert.ok(parseProgress(JSON.stringify(legacy)), 'practice saves from before review remain readable');
  assert.deepEqual(quizReducer(createQuiz([]), { type: 'restore', state: restored! }), state);
});

test('invalid, corrupt and expired saves are ignored', () => {
  const saved = makeProgress('math', 'mock', createQuiz(list), now + 60_000, now)!;
  assert.equal(parseProgress('{broken', now), null);
  assert.equal(parseProgress('null', now), null);
  for (const patch of [
    { subject: '../other' }, { idx: -1 }, { selected: 'Z' },
    { choices: ['Z'] }, { deadline: null }, { version: 99 },
  ]) {
    assert.equal(parseProgress(JSON.stringify({ ...saved, ...patch }), now), null);
  }
  assert.ok(parseProgress(JSON.stringify(saved), now + 59_000));
  assert.equal(parseProgress(JSON.stringify(saved), now + 60_000), null);
});

test('changed question banks cannot restore mismatched progress', () => {
  const saved = makeProgress('math', 'practice', createQuiz(list), null, now)!;
  assert.equal(restoreProgress(saved, list.slice(1)), null);
  const changed = list.map((q, i) => i ? q : { ...q, question: 'Updated question' });
  assert.equal(restoreProgress(saved, changed), null);
});

test('completed quizzes have no resumable save and user storage is separate', () => {
  assert.equal(makeProgress('math', 'practice', { ...createQuiz(list), finished: true }, null, now), null);
  assert.equal(makeProgress('math', 'practice', createQuiz([]), null, now), null);
  assert.notEqual(progressKey('user-a'), progressKey('user-b'));
  assert.notEqual(progressKey(null), progressKey('user-a'));
});

test('local saves stay within an account and clearing an older subject preserves the latest save', () => {
  const data = new Map<string, string>();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  } });
  try {
    const saved = makeProgress('math', 'practice', createQuiz(list), null)!;
    writeProgress('user-a', saved);
    assert.deepEqual(readProgress('user-a'), saved);
    assert.equal(readProgress('user-b'), null);
    assert.equal(readProgress(null), null);
    clearProgress('user-a', 'biology', 'practice');
    assert.deepEqual(readProgress('user-a'), saved);
    clearProgress('user-a', 'math', 'practice');
    assert.equal(readProgress('user-a'), null);
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('Storage disabled'); } });
    assert.equal(readProgress('user-a'), null);
    assert.doesNotThrow(() => writeProgress('user-a', saved));
    assert.doesNotThrow(() => clearProgress('user-a', 'math', 'practice'));
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});
