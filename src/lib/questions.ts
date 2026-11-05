import type { SubjectKey } from './subjects';

export const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
export type Letter = (typeof LETTERS)[number];

export type Question = {
  id: string;
  number: number;
  question: string;
  options: Record<Letter, string>;
  answer: Letter;
  explanation: string;
  /** 1–3, derived from the source material's difficulty (easy/medium/hard). */
  points: number;
  /** Topic label retained from the practice bank. */
  topic?: string;
  /** Path to the diagram this question needs, e.g. "/figures/math-47.svg". */
  figure?: string;
  /** Equivalent description for readers who cannot see the diagram. */
  figureAlt?: string;
};

export type SubjectQuestion = Question & { subject: SubjectKey };

// One chunk per subject, so a quiz route only downloads the ~60KB it needs.
const LOADERS = {
  biology: () => import('@/data/questions/biology.json'),
  chemistry: () => import('@/data/questions/chemistry.json'),
  english: () => import('@/data/questions/english.json'),
  geography: () => import('@/data/questions/geography.json'),
  history: () => import('@/data/questions/history.json'),
  math: () => import('@/data/questions/math.json'),
  mongolian: () => import('@/data/questions/mongolian.json'),
  physics: () => import('@/data/questions/physics.json'),
  russian: () => import('@/data/questions/russian.json'),
  'social-studies': () => import('@/data/questions/social-studies.json'),
} satisfies Record<SubjectKey, () => Promise<unknown>>;

export async function loadSubjectQuestions(key: SubjectKey): Promise<SubjectQuestion[]> {
  const mod = (await LOADERS[key]()) as { default: Question[] };
  return mod.default.map((q) => ({ ...q, subject: key }));
}
