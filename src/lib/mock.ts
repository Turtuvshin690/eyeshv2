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

/** Build a mock exam that mirrors the real paper's length and difficulty mix. */
export function buildMockTest(key: SubjectKey, questions: Question[]): Question[] {
  const target = MOCK_COUNTS[key];
  const easy = questions.filter((q) => q.points === 1);
  const medium = questions.filter((q) => q.points === 2);
  const hard = questions.filter((q) => q.points === 3);
  const easyCount = Math.round(target * 0.3);
  const mediumCount = Math.round(target * 0.5);
  const hardCount = target - easyCount - mediumCount;
  return [
    ...easy.slice(0, easyCount),
    ...medium.slice(0, mediumCount),
    ...hard.slice(0, hardCount),
  ];
}
