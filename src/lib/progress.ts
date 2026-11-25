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

/** All unfinished quizzes for one account, one per subject and mode. */
export const progressKey = (userId: string | null) => `eyesh:progress:v2:${userId ?? 'guest'}`;
/** Before v2 only the most recent quiz was kept; it is migrated on first read. */
const legacyProgressKey = (userId: string | null) => `eyesh:progress:v1:${userId ?? 'guest'}`;
const slotOf = (subject: string, mode: QuizProgress['mode']) => `${subject}:${mode}`;
const MAX_SAVES = 60;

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
    return validProgress(JSON.parse(raw ?? 'null'), now);
  } catch {
    return null;
  }
}

// Accepts parsed JSON; any shape that is not a valid save is rejected.
function validProgress(p: any, now: number): QuizProgress | null {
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

type SavedQuizzes = Record<string, QuizProgress>;

/** Valid, unexpired saves; throws when storage itself is unavailable. */
function readAll(userId: string | null, now: number): SavedQuizzes {
  const saves: SavedQuizzes = {};
  let stored: unknown = null;
  try { stored = JSON.parse(localStorage.getItem(progressKey(userId)) ?? 'null'); } catch (error) {
    if (error instanceof SyntaxError) stored = null; else throw error;
  }
  if (stored && typeof stored === 'object' && (stored as { version?: unknown }).version === 2) {
    const entries = (stored as { saves?: unknown }).saves;
    if (entries && typeof entries === 'object') {
      for (const [slot, value] of Object.entries(entries).slice(0, MAX_SAVES)) {
        const progress = validProgress(value, now);
        if (progress && slot === slotOf(progress.subject, progress.mode)) saves[slot] = progress;
      }
    }
  }
  const legacy = parseProgress(localStorage.getItem(legacyProgressKey(userId)), now);
  if (legacy) {
    const slot = slotOf(legacy.subject, legacy.mode);
    if (!saves[slot] || saves[slot].updatedAt < legacy.updatedAt) saves[slot] = legacy;
  }
  return saves;
}

function writeAll(userId: string | null, saves: SavedQuizzes): void {
  if (Object.keys(saves).length) localStorage.setItem(progressKey(userId), JSON.stringify({ version: 2, saves }));
  else localStorage.removeItem(progressKey(userId));
  localStorage.removeItem(legacyProgressKey(userId));
}

/** The save for one subject and mode, or — without them — the most recently updated save. */
export function readProgress(userId: string | null, subject?: SubjectKey, mode?: QuizProgress['mode'], now = Date.now()): QuizProgress | null {
  try {
    const saves = readAll(userId, now);
    if (subject && mode) return saves[slotOf(subject, mode)] ?? null;
    return Object.values(saves).reduce<QuizProgress | null>((latest, save) =>
      !latest || save.updatedAt > latest.updatedAt ? save : latest, null);
  } catch { return null; }
}

export function writeProgress(userId: string | null, progress: QuizProgress): void {
  try {
    const saves = readAll(userId, Date.now());
    saves[slotOf(progress.subject, progress.mode)] = progress;
    writeAll(userId, saves);
  } catch { /* Storage may be unavailable. */ }
}

export function clearProgress(userId: string | null, subject: SubjectKey, mode: QuizProgress['mode']): void {
  try {
    const saves = readAll(userId, Date.now());
    const slot = slotOf(subject, mode);
    if (!saves[slot] && !localStorage.getItem(legacyProgressKey(userId))) return;
    delete saves[slot];
    writeAll(userId, saves);
  } catch { /* Quizzes remain usable without storage. */ }
}
