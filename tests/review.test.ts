import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { Question } from '../src/lib/questions.ts';
import { parseReviewQueue, updateReviewQueue, reviewQuestions, readReviewQueue, recordReviewAnswer, reviewKey, pruneReviewQueue } from '../src/lib/review.ts';
import { createQuiz, quizReducer } from '../src/lib/quiz.ts';
import { makeProgress, parseProgress, restoreProgress } from '../src/lib/progress.ts';

const list: Question[] = JSON.parse(readFileSync(new URL('../src/data/questions/math.json', import.meta.url), 'utf8'));

test('wrong answers are queued once; correct answers remove only that question', () => {
  let queue = updateReviewQueue({}, 'math', list[0].id, false);
  queue = updateReviewQueue(queue, 'math', list[0].id, false);
  queue = updateReviewQueue(queue, 'math', list[1].id, false);
  queue = updateReviewQueue(queue, 'biology', 'biology-1', false);
  assert.deepEqual(queue.math, [list[0].id, list[1].id]);
  assert.deepEqual(updateReviewQueue(queue, 'math', list[0].id, true), {
    math: [list[1].id], biology: ['biology-1'],
  });
  assert.deepEqual(queue.math, [list[0].id, list[1].id], 'input is not mutated');
});

test('review contains only queued, existing questions in the saved order', () => {
  const review = reviewQuestions(list, [list[3].id, 'removed-question', list[0].id, list[3].id]);
  assert.deepEqual(review.map(q => q.id), [list[3].id, list[0].id]);
  assert.deepEqual(reviewQuestions(list, []), []);
});

test('malformed review storage is ignored and duplicate ids are normalized', () => {
  for (const raw of [null, '{broken', 'null', '[]', '{"version":2,"subjects":{}}', '{"version":1,"subjects":{"math":"bad"}}']) {
    assert.deepEqual(parseReviewQueue(raw), {});
  }
  assert.deepEqual(parseReviewQueue(JSON.stringify({version:1, subjects:{math:['a','a','b']}})), {math:['a','b']});
});

test('an unfinished review restores its original questions even after correct answers leave the queue', () => {
  const original = reviewQuestions(list, [list[0].id, list[2].id]);
  let state = quizReducer(createQuiz(original), {type:'select', letter: original[0].answer});
  state = quizReducer(state, {type:'check'});
  state = quizReducer(state, {type:'next'});
  const saved = makeProgress('math', 'review', state, null)!;
  const parsed = parseProgress(JSON.stringify(saved));
  assert.ok(parsed);
  const queue = updateReviewQueue({math:original.map(q=>q.id)}, 'math', original[0].id, true);
  assert.deepEqual(queue.math, [original[1].id]);
  assert.deepEqual(restoreProgress(parsed, reviewQuestions(list, parsed.questionIds!)), state);
  assert.equal(parseProgress(JSON.stringify({...saved, questionIds:undefined})), null);
});

test('review storage isolates owners, persists removals, and handles blocked storage', () => {
  const data = new Map<string,string>();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {configurable:true, value:{
    getItem:(key:string)=>data.get(key) ?? null,
    setItem:(key:string,value:string)=>{data.set(key,value);},
  }});
  try {
    assert.equal(recordReviewAnswer('a','math',list[0].id,false), true);
    assert.deepEqual(readReviewQueue('a').queue, {math:[list[0].id]});
    assert.deepEqual(readReviewQueue('b').queue, {});
    assert.deepEqual(readReviewQueue(null).queue, {});
    assert.notEqual(reviewKey(null),reviewKey('a'));
    recordReviewAnswer('a','math','removed-question',false);
    pruneReviewQueue('a','math',list);
    assert.deepEqual(readReviewQueue('a').queue, {math:[list[0].id]});
    recordReviewAnswer('a','math',list[0].id,true);
    assert.deepEqual(readReviewQueue('a').queue, {});
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('Blocked');}});
    assert.equal(recordReviewAnswer('a','math',list[0].id,false),false);
    assert.equal(readReviewQueue('a').available,false);
  } finally {
    if (original) Object.defineProperty(globalThis,'localStorage',original);
    else Reflect.deleteProperty(globalThis,'localStorage');
  }
});
