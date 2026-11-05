import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import type { Question } from '../src/lib/questions.ts';
import { filterPracticeQuestions, buildPracticeSet, parsePracticeOptions, practiceQuery, type PracticeOptions } from '../src/lib/practice.ts';
import { createQuiz, quizReducer } from '../src/lib/quiz.ts';
import { makeProgress, parseProgress, restoreProgress } from '../src/lib/progress.ts';

const list: Question[] = JSON.parse(readFileSync(new URL('../src/data/questions/math.json', import.meta.url), 'utf8'));
const options: PracticeOptions = {topic:'', difficulty:'medium', count:10, seed:42};

test('all question banks carry a real topic label', () => {
  for (const file of readdirSync(new URL('../src/data/questions/', import.meta.url))) {
    const questions: Question[] = JSON.parse(readFileSync(new URL(`../src/data/questions/${file}`, import.meta.url), 'utf8'));
    for (const q of questions) assert.ok(q.topic?.trim(), `${q.id}: missing topic`);
  }
});

test('topic and difficulty filters intersect without changing the source bank', () => {
  const filtered = filterPracticeQuestions(list, {...options, topic:'Уламжлал'});
  assert.ok(filtered.length > 0);
  assert.ok(filtered.every(q=>q.topic==='Уламжлал' && q.points===2));
  assert.equal(filterPracticeQuestions(list, {...options, topic:'Квадрат тэгшитгэл'}).length,0);
  assert.equal(filterPracticeQuestions(list, {...options, topic:'Unknown topic'}).length,0);
  assert.equal(filterPracticeQuestions(list, {...options, difficulty:'all'}).length,100);
  assert.equal(list.length,100);
});

test('practice sets contain 5, 10 or 20 unique matching questions and remain stable on reload', () => {
  const original = list.map(q=>q.id);
  for (const count of [5,10,20] as const) {
    const opts = {...options,count};
    const selected = buildPracticeSet(list,opts);
    assert.equal(selected.length,count);
    assert.equal(new Set(selected.map(q=>q.id)).size,count);
    assert.ok(selected.every(q=>q.points===2));
    assert.deepEqual(buildPracticeSet(list,opts),selected);
  }
  assert.notDeepEqual(buildPracticeSet(list,options).map(q=>q.id),buildPracticeSet(list,{...options,seed:43}).map(q=>q.id));
  assert.deepEqual(list.map(q=>q.id),original);
});

test('small pools use only the available questions, without padding or repeating', () => {
  const opts = {...options, topic:'Уламжлал', count:20 as const};
  const pool = filterPracticeQuestions(list,opts);
  assert.ok(pool.length > 0 && pool.length < 5);
  assert.equal(buildPracticeSet(list,opts).length,pool.length);
  assert.equal(buildPracticeSet(list,{...opts,topic:'Missing'}).length,0);
});

test('practice options survive URL encoding and reject invalid counts, levels and seeds', () => {
  const opts = {...options,topic:'Квадрат тэгшитгэл'};
  assert.deepEqual(parsePracticeOptions(new URLSearchParams(practiceQuery(opts))),opts);
  assert.equal(parsePracticeOptions(new URLSearchParams()),null);
  for (const query of ['set=1&count=999','set=1&count=10&difficulty=unknown&seed=42','set=1&count=10&difficulty=all&seed=-1','set=1&count=10&difficulty=all&seed=1.5']) {
    assert.equal(parsePracticeOptions(new URLSearchParams(query)),null);
  }
});

test('saved targeted practice restores the selected subset and keeps its filters', () => {
  const selected = buildPracticeSet(list,options);
  let state = quizReducer(createQuiz(selected),{type:'select',letter:selected[0].answer});
  state=quizReducer(state,{type:'check'});
  state=quizReducer(state,{type:'next'});
  const saved = makeProgress('math','practice',state,null,Date.now(),options)!;
  const parsed = parseProgress(JSON.stringify(saved));
  assert.ok(parsed);
  assert.deepEqual(parsed.practice,options);
  assert.deepEqual(restoreProgress(parsed,buildPracticeSet(list,parsed.practice!)),state);
  assert.equal(parseProgress(JSON.stringify({...saved,practice:{...options,count:999}})),null);
});

test('adding topic metadata keeps existing saved quizzes resumable', () => {
  const oldList = list.map(({topic, ...q})=>q);
  const saved=makeProgress('math','practice',createQuiz(oldList),null)!;
  assert.ok(restoreProgress(saved,list));
});
