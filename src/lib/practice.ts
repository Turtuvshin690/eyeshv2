export const DIFFICULTIES = [
  { value: 'all', label: 'Бүх түвшин' },
  { value: 'easy', label: 'Хялбар' },
  { value: 'medium', label: 'Дунд' },
  { value: 'hard', label: 'Хүнд' },
] as const;
export type Difficulty = (typeof DIFFICULTIES)[number]['value'];
export type PracticeOptions = { topic: string; difficulty: Difficulty; count: 5 | 10 | 20; seed: number };
type PracticeQuestion = { topic?: string; points: number };

export function filterPracticeQuestions<T extends PracticeQuestion>(questions: T[], options: Pick<PracticeOptions, 'topic' | 'difficulty'>): T[] {
  const points = { easy: 1, medium: 2, hard: 3 };
  return questions.filter(question => (!options.topic || question.topic === options.topic)
    && (options.difficulty === 'all' || question.points === points[options.difficulty]));
}

export function buildPracticeSet<T extends PracticeQuestion>(questions: T[], options: PracticeOptions): T[] {
  const pool = filterPracticeQuestions(questions, options);
  // A seed in the URL keeps the same set and order when a tab is refreshed.
  let seed = options.seed >>> 0;
  for (let i = pool.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, options.count);
}

export function parsePracticeOptions(params: { get(key: string): string | null }): PracticeOptions | null {
  if (params.get('set') !== '1') return null;
  const topic = params.get('topic') ?? '';
  const difficulty = params.get('difficulty');
  const count = Number(params.get('count'));
  const rawSeed = params.get('seed');
  const seed = Number(rawSeed);
  if (topic.length > 160 || !DIFFICULTIES.some(level => level.value === difficulty)
    || ![5, 10, 20].includes(count) || rawSeed === null || !/^\d+$/.test(rawSeed)
    || !Number.isInteger(seed) || seed < 0 || seed > 4294967295) return null;
  return { topic, difficulty: difficulty as Difficulty, count: count as PracticeOptions['count'], seed };
}

export function practiceQuery(options: PracticeOptions): string {
  return new URLSearchParams({ set: '1', topic: options.topic, difficulty: options.difficulty,
    count: String(options.count), seed: String(options.seed) }).toString();
}

export function practiceSummary(options: PracticeOptions): string {
  const level = DIFFICULTIES.find(level => level.value === options.difficulty)!.label;
  return `${options.topic || 'Бүх сэдэв'} · ${level}`;
}
