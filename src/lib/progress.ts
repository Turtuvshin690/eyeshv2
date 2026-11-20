import type { Letter, Question } from './questions';
import type { QuizState } from './quiz';
import type { SubjectKey } from './subjects';
import type { PracticeOptions } from './practice';

export type QuizProgress = {
  version: 1;
  subject: string;
  mode: 'practice' | 'mock' | 'review';
  fingerprint: string;
  idx: number;
  choices: (Letter | null)[];
  questionIds?: string[];
  practice?: PracticeOptions;
  selected: Letter | null;
  deadline: number | null;
  minutes?: number;
  updatedAt: number;
};

export const progressKey = (userId: string | null) => `eyesh:progress:v1:${userId ?? 'guest'}`;

// Detect question content or ordering changes without saving the question bank.
function fingerprint(list: Question[]): string {
  // Topic labels are metadata; adding them must not invalidate existing saves.
  const text = JSON.stringify(list.map(({ topic, ...question }) => question));
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16);
}

export function makeProgress(
  subject: SubjectKey,
  mode: QuizProgress['mode'],
  state: QuizState,
  deadline: number | null,
  now = Date.now(),
  practice?: PracticeOptions,
  minutes?: number,
): QuizProgress | null {
  if (!state.list.length || state.finished || (mode === 'mock' && (deadline === null || deadline <= now))) return null;
  return {
    version: 1, subject, mode, fingerprint: fingerprint(state.list), idx: state.idx,
    choices: state.answers.map((answer) => answer?.chosen ?? null),
    questionIds: state.list.map(question => question.id),
    selected: state.selected, deadline, updatedAt: now,
    ...(practice ? { practice } : {}),
    ...(minutes ? { minutes } : {}),
  };
}

const isChoice = (value: unknown): value is Letter | null =>
  value === null || (typeof value === 'string' && ['A', 'B', 'C', 'D', 'E'].includes(value));

export function parseProgress(raw: string | null, now = Date.now()): QuizProgress | null {
  try {
    const p = JSON.parse(raw ?? 'null');
    if (!p || p.version !== 1 || typeof p.subject !== 'string' || !/^[a-z][a-z-]{0,30}$/.test(p.subject)
      || !['practice', 'mock', 'review'].includes(p.mode) || typeof p.fingerprint !== 'string'
      || !Array.isArray(p.choices) || !p.choices.length || p.choices.length > 1000
      || !p.choices.every(isChoice) || !Number.isInteger(p.idx) || p.idx < 0 || p.idx >= p.choices.length
      || !isChoice(p.selected) || !Number.isFinite(p.updatedAt)
      || (p.minutes !== undefined && ![60, 90, 120].includes(p.minutes))
      || (p.mode !== 'mock' ? p.deadline !== null : !Number.isFinite(p.deadline) || p.deadline <= now)
      || ((p.mode === 'review' || p.questionIds !== undefined) && (!Array.isArray(p.questionIds)
        || p.questionIds.length !== p.choices.length || new Set(p.questionIds).size !== p.questionIds.length
        || !p.questionIds.every((id: unknown) => typeof id === 'string' && id.length > 0 && id.length <= 100)))) return null;
    if (p.practice !== undefined) {
      const options = p.practice;
      if (p.mode !== 'practice' || !options || typeof options.topic !== 'string' || options.topic.length > 160
        || !['all', 'easy', 'medium', 'hard'].includes(options.difficulty) || ![5, 10, 20].includes(options.count)
        || !Number.isInteger(options.seed) || options.seed < 0 || options.seed > 4294967295
        || !p.questionIds) return null;
    }
    return p as QuizProgress;
  } catch {
    return null;
  }
}

export function restoreProgress(progress: QuizProgress, list: Question[]): QuizState | null {
  if (progress.choices.length !== list.length || progress.fingerprint !== fingerprint(list)) return null;
  if (progress.choices.some((choice, i) => choice !== null && !list[i].options[choice])
    || (progress.selected !== null && !list[progress.idx]?.options[progress.selected])) return null;
  return {
    list, idx: progress.idx, selected: progress.selected, finished: false,
    answers: progress.choices.map((chosen, i) => chosen === null ? null : {
      chosen, correct: chosen === list[i].answer, points: list[i].points,
    }),
  };
}

export function readProgress(userId: string | null): QuizProgress | null {
  try { return parseProgress(localStorage.getItem(progressKey(userId))); } catch { return null; }
}

export function writeProgress(userId: string | null, progress: QuizProgress): void {
  try { localStorage.setItem(progressKey(userId), JSON.stringify(progress)); } catch { /* Storage may be unavailable. */ }
}

export function clearProgress(userId: string | null, subject: SubjectKey, mode: QuizProgress['mode']): void {
  try {
    const saved = parseProgress(localStorage.getItem(progressKey(userId)), 0);
    if (saved?.subject === subject && saved.mode === mode) localStorage.removeItem(progressKey(userId));
  } catch { /* Quizzes remain usable without storage. */ }
}
