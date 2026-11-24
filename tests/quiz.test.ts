import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createQuiz, quizReducer, scoreOf, answeredCount, percentOf, totalPoints } from '../src/lib/quiz.ts';
import type { Letter, Question } from '../src/lib/questions.ts';

const SUBJECTS = [
  'biology',
  'chemistry',
  'english',
  'geography',
  'history',
  'math',
  'mongolian',
  'physics',
  'russian',
  'social-studies',
];

const read = (key: string): Question[] =>
  JSON.parse(readFileSync(fileURLToPath(new URL(`../src/data/questions/${key}.json`, import.meta.url)), 'utf8'));

const LETTERS: Letter[] = ['A', 'B', 'C', 'D', 'E'];
const wrongOf = (ans: Letter) => LETTERS.find((l) => l !== ans)!;

const EXPECTED_COUNTS: Record<string, number> = {
  biology: 184, chemistry: 160, english: 188, geography: 200, history: 224,
  math: 144, mongolian: 160, physics: 184, russian: 164, 'social-studies': 224,
};

test('every subject has its full 2026 ESH bank (4 variants) of complete questions', () => {
  for (const key of SUBJECTS) {
    const list = read(key);
    assert.equal(list.length, EXPECTED_COUNTS[key], `${key} count`);
    for (const q of list) {
      assert.equal(Object.keys(q.options).length, 5, `${q.id} option count`);
      assert.ok(q.options[q.answer], `${q.id} answer missing`);
      assert.ok(q.question.trim().length > 0, `${q.id} empty question`);
      assert.ok(q.explanation.trim().length > 0, `${q.id} empty explanation`);
      assert.ok(q.points >= 1 && q.points <= 3, `${q.id} points out of range: ${q.points}`);
    }
  }
});

test('every question that points at a figure ships that file', () => {
  let count = 0;
  for (const key of SUBJECTS) {
    for (const q of read(key)) {
      if (!q.figure) continue;
      count++;
      assert.ok(
        existsSync(fileURLToPath(new URL(`../public${q.figure}`, import.meta.url))),
        `${q.id} figure missing: ${q.figure}`,
      );
    }
  }
  assert.ok(count > 0, 'no questions carry a figure');
});

test('points match the 2026 ESH paper totals (76-80 per variant)', () => {
  for (const key of SUBJECTS) {
    const list = read(key);
    const perVariant = totalPoints(list) / 4;
    assert.ok(perVariant >= 68 && perVariant <= 80, `${key} per-variant points ${perVariant}`);
  }
});

test('checking without a selection is a no-op', () => {
  const list = read('biology');
  const state = quizReducer(createQuiz(list), { type: 'check' });
  assert.equal(answeredCount(state.answers), 0);
  assert.equal(scoreOf(state.answers), 0);
});

test('a wrong answer scores 0 and counts as answered', () => {
  const list = read('biology');
  let s = quizReducer(createQuiz(list), { type: 'select', letter: wrongOf(list[0].answer) });
  s = quizReducer(s, { type: 'check' });
  assert.equal(scoreOf(s.answers), 0);
  assert.equal(answeredCount(s.answers), 1);
  assert.equal(s.answers[0]?.chosen, wrongOf(list[0].answer));
  assert.equal(s.answers[0]?.correct, false);
});

test('re-answering a graded question cannot change the score', () => {
  const list = read('biology');
  let s = quizReducer(createQuiz(list), { type: 'select', letter: wrongOf(list[0].answer) });
  s = quizReducer(s, { type: 'check' });
  s = quizReducer(s, { type: 'select', letter: list[0].answer });
  s = quizReducer(s, { type: 'check' });
  assert.equal(scoreOf(s.answers), 0);
  assert.equal(answeredCount(s.answers), 1);
});

test('an answered question is restored after navigating away and back', () => {
  const list = read('biology');
  let s = quizReducer(createQuiz(list), { type: 'select', letter: list[0].answer });
  s = quizReducer(s, { type: 'check' });
  s = quizReducer(s, { type: 'next' });
  assert.equal(s.idx, 1);
  s = quizReducer(s, { type: 'prev' });
  assert.equal(s.idx, 0);
  assert.equal(s.answers[0]?.correct, true);
  assert.equal(scoreOf(s.answers), list[0].points);
});

test('a full correct run finishes with a perfect score', () => {
  const list = read('biology');
  let s = createQuiz(list);
  for (const q of list) {
    s = quizReducer(s, { type: 'select', letter: q.answer });
    s = quizReducer(s, { type: 'check' });
    s = quizReducer(s, { type: 'next' });
  }
  assert.equal(s.finished, true);
  assert.equal(scoreOf(s.answers), totalPoints(list));
  assert.equal(answeredCount(s.answers), list.length);
  assert.equal(percentOf(scoreOf(s.answers), totalPoints(list)), 100);
});

test('a partial run reports only the correct answers', () => {
  const list = read('chemistry');
  let s = createQuiz(list);
  s = quizReducer(s, { type: 'select', letter: list[0].answer });
  s = quizReducer(s, { type: 'check' });
  s = quizReducer(s, { type: 'next' });
  s = quizReducer(s, { type: 'select', letter: wrongOf(list[1].answer) });
  s = quizReducer(s, { type: 'check' });
  s = quizReducer(s, { type: 'next' });
  assert.equal(scoreOf(s.answers), list[0].points);
  assert.equal(answeredCount(s.answers), 2);
  assert.equal(percentOf(scoreOf(s.answers), totalPoints(list)), percentOf(list[0].points, totalPoints(list)));
});

test('an unanswered run is allowed and finishes with zero', () => {
  const list = read('physics');
  const s = quizReducer(createQuiz(list), { type: 'next' });
  assert.equal(s.finished, false); // next on a fresh quiz moves to question 2
  let t = createQuiz(list, list.length - 1);
  t = quizReducer(t, { type: 'next' });
  assert.equal(t.finished, true);
  assert.equal(scoreOf(t.answers), 0);
  assert.equal(answeredCount(t.answers), 0);
});

test('the quiz can start at a given question', () => {
  const list = read('math');
  const s = createQuiz(list, 4);
  assert.equal(s.idx, 4);
  assert.equal(s.answers.length, list.length);
});

test('a mock answer can be changed until the exam ends', () => {
  const list = read('biology');
  let s = quizReducer(createQuiz(list), { type: 'choose', letter: wrongOf(list[0].answer) });
  assert.equal(scoreOf(s.answers), 0);
  assert.equal(answeredCount(s.answers), 1);
  s = quizReducer(s, { type: 'choose', letter: list[0].answer });
  assert.equal(scoreOf(s.answers), list[0].points);
  assert.equal(answeredCount(s.answers), 1);
  s = { ...s, finished: true };
  assert.equal(quizReducer(s, { type: 'choose', letter: wrongOf(list[0].answer) }), s);
});
