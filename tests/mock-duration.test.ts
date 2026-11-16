import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMockTest, mockDurationMinutes, MOCK_COUNTS } from '../src/lib/mock.ts';
import type { Question } from '../src/lib/questions.ts';

test('exam duration accepts only the three offered choices', () => {
  for (const minutes of [60, 90, 120]) assert.equal(mockDurationMinutes(String(minutes)), minutes);
});
test('old links and malformed durations retain the one-hour default', () => {
  for (const value of [null, '', '0', '-1', '91', 'Infinity', '90.0', ' 90', '999999']) assert.equal(mockDurationMinutes(value), 60);
});
test('mock exams reach the real paper length for every subject', () => {
  for (const key of Object.keys(MOCK_COUNTS) as (keyof typeof MOCK_COUNTS)[]) {
    const bank: Question[] = JSON.parse(readFileSync(new URL(`../src/data/questions/${key}.json`, import.meta.url), 'utf8'));
    const mock = buildMockTest(key, bank);
    assert.equal(mock.length, MOCK_COUNTS[key], `${key} mock length`);
    assert.equal(new Set(mock.map(q => q.id)).size, mock.length, `${key} mock has duplicates`);
  }
});
