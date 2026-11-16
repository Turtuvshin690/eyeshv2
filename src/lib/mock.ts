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

/** Build a mock exam that mirrors the real paper's length and difficulty mix.
 *  Some subjects lack a difficulty tier (e.g. History has no 3-point questions),
 *  so any quota a pool cannot fill is topped up from the remaining questions. */
export function buildMockTest(key: SubjectKey, questions: Question[]): Question[] {
  const target = MOCK_COUNTS[key];
  const pools = [
    questions.filter((q) => q.points === 1),
    questions.filter((q) => q.points === 2),
    questions.filter((q) => q.points === 3),
  ];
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
