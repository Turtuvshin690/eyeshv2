import test from 'node:test';
import assert from 'node:assert/strict';
import { mockDurationMinutes } from '../src/lib/mock.ts';

test('exam duration accepts only the three offered choices', () => {
  for (const minutes of [60, 90, 120]) assert.equal(mockDurationMinutes(String(minutes)), minutes);
});
test('old links and malformed durations retain the one-hour default', () => {
  for (const value of [null, '', '0', '-1', '91', 'Infinity', '90.0', ' 90', '999999']) assert.equal(mockDurationMinutes(value), 60);
});
