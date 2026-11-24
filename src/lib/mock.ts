import type { Question } from './questions';
import type { SubjectKey } from './subjects';

/** Supported user-selected practice exam durations; old links retain one hour. */
export function mockDurationMinutes(value: string | null): number {
  return value !== null && ['60', '90', '120'].includes(value) ? Number(value) : 60;
}

/** Number of multiple-choice questions in the real 2026 EYESH paper per subject. */
export const MOCK_COUNTS: Record<SubjectKey, number> = {
  history: 56,
  biology: 46,
  chemistry: 40,
  geography: 50,
  math: 36,
  mongolian: 40,
  english: 47,
  'social-studies': 56,
  russian: 41,
  physics: 46,
};

/** A fresh random 32-bit seed for drawing a new mock paper. */
export const randomMockSeed = () => Math.floor(Math.random() * 4294967296);

/** Fisher–Yates shuffle driven by a 32-bit LCG (same generator as practice sets),
 *  so a seed always gives the same order. Kept local: the test runner loads this file directly. */
function seededShuffle<T>(items: T[], seed: number): T[] {
  const pool = items.slice();
  let state = seed >>> 0;
  for (let i = pool.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 4294967296) * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

/** Build a mock exam that mirrors the real paper's length and difficulty mix.
 *  Some subjects lack a difficulty tier (e.g. History has no 3-point questions),
 *  so any quota a pool cannot fill is topped up from the remaining questions.
 *  Each tier is shuffled with `seed`, so every new seed draws a different paper;
 *  questions stay grouped easy → hard like the real exam. */
export function buildMockTest<T extends Question>(key: SubjectKey, questions: T[], seed: number): T[] {
  const target = MOCK_COUNTS[key];
  const pools = [1, 2, 3].map((points, i) =>
    seededShuffle(questions.filter((q) => q.points === points), (seed + i * 0x9e3779b9) >>> 0));
  const quotas = [Math.round(target * 0.3), Math.round(target * 0.5)];
  quotas.push(target - quotas[0] - quotas[1]);
  const taken = pools.map((pool, i) => pool.slice(0, quotas[i]));
  const used = taken.reduce((sum, t) => sum + t.length, 0);
  if (used < target) {
    const rest = [
      ...pools[0].slice(taken[0].length),
      ...pools[1].slice(taken[1].length),
      ...pools[2].slice(taken[2].length),
    ];
    taken[1].push(...rest.slice(0, target - used));
  }
  return [...taken[0], ...taken[1], ...taken[2]];
}
