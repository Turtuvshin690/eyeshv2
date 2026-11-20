export type FillVariant = 'A' | 'B' | 'C' | 'D';

export type FillTask = {
  id: string;
  variant: FillVariant;
  number: string;
  /** Source pages showing the task, its figures and tables. */
  pages: string[];
  /** Every boxed letter on the page, in reading order. */
  letters: string[];
  /** Official digit per letter (null where no verified key exists yet). */
  answers: Record<string, number | null>;
  points: number;
};

/** Only subjects whose second section uses the digit-fill format. */
export const FILL_SUBJECT_KEYS = ['biology', 'chemistry', 'geography', 'math', 'physics'] as const;
export type FillSubjectKey = (typeof FILL_SUBJECT_KEYS)[number];

export const FILL_VARIANTS: FillVariant[] = ['A', 'B', 'C', 'D'];

const LOADERS: Record<FillSubjectKey, () => Promise<unknown>> = {
  biology: () => import('@/data/fill/biology.json'),
  chemistry: () => import('@/data/fill/chemistry.json'),
  geography: () => import('@/data/fill/geography.json'),
  math: () => import('@/data/fill/math.json'),
  physics: () => import('@/data/fill/physics.json'),
};

export async function loadFillTasks(key: FillSubjectKey): Promise<FillTask[]> {
  const mod = (await LOADERS[key]()) as { default: FillTask[] };
  return mod.default;
}

/** Letter-by-letter result. Unverified keys count as neither right nor wrong. */
export function gradeFill(task: FillTask, entered: Record<string, string>): { correct: number; total: number; results: Record<string, boolean | null> } {
  const results: Record<string, boolean | null> = {};
  let correct = 0;
  let total = 0;
  for (const letter of task.letters) {
    const answer = task.answers[letter];
    if (answer === null || answer === undefined) {
      results[letter] = null;
      continue;
    }
    total += 1;
    const ok = entered[letter] === String(answer);
    results[letter] = ok;
    if (ok) correct += 1;
  }
  return { correct, total, results };
}
