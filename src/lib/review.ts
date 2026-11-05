import type { Question } from './questions';
import type { SubjectKey } from './subjects';

export type ReviewQueue = Record<string, string[]>;
export const REVIEW_CHANGED = 'eyesh:review-changed';
export const reviewKey = (userId: string | null) => `eyesh:review:v1:${userId ?? 'guest'}`;

export function parseReviewQueue(raw: string | null): ReviewQueue {
  try {
    const value = JSON.parse(raw ?? 'null');
    if (!value || value.version !== 1 || !value.subjects || typeof value.subjects !== 'object' || Array.isArray(value.subjects)) return {};
    const queue: ReviewQueue = {};
    for (const [subject, ids] of Object.entries(value.subjects)) {
      if (!/^[a-z][a-z-]{0,30}$/.test(subject) || !Array.isArray(ids) || ids.length > 1000
        || !ids.every((id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 100)) return {};
      if (ids.length) queue[subject] = [...new Set(ids)];
    }
    return queue;
  } catch { return {}; }
}

export function updateReviewQueue(queue: ReviewQueue, subject: SubjectKey, questionId: string, correct: boolean): ReviewQueue {
  const ids = new Set(queue[subject] ?? []);
  if (correct) ids.delete(questionId);
  else ids.add(questionId);
  const next = { ...queue };
  if (ids.size) next[subject] = [...ids];
  else delete next[subject];
  return next;
}

export function reviewQuestions<T extends Question>(questions: T[], ids: string[]): T[] {
  const byId = new Map(questions.map(question => [question.id, question]));
  return [...new Set(ids)].flatMap(id => {
    const question = byId.get(id);
    return question ? [question] : [];
  });
}

export function readReviewQueue(userId: string | null): { queue: ReviewQueue; available: boolean } {
  try { return { queue: parseReviewQueue(localStorage.getItem(reviewKey(userId))), available: true }; }
  catch { return { queue: {}, available: false }; }
}

function writeReviewQueue(userId: string | null, queue: ReviewQueue): boolean {
  try {
    localStorage.setItem(reviewKey(userId), JSON.stringify({ version: 1, subjects: queue }));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(REVIEW_CHANGED));
    return true;
  } catch { return false; }
}

export function recordReviewAnswer(userId: string | null, subject: SubjectKey, questionId: string, correct: boolean): boolean {
  const { queue, available } = readReviewQueue(userId);
  if (!available) return false;
  return writeReviewQueue(userId, updateReviewQueue(queue, subject, questionId, correct));
}

/** Remove references to questions no longer present in this subject's bank. */
export function pruneReviewQueue(userId: string | null, subject: SubjectKey, questions: Question[]): void {
  const { queue, available } = readReviewQueue(userId);
  const ids = queue[subject];
  if (!available || !ids) return;
  const current = new Set(questions.map(question => question.id));
  const remaining = ids.filter(id => current.has(id));
  if (remaining.length === ids.length) return;
  if (remaining.length) queue[subject] = remaining;
  else delete queue[subject];
  writeReviewQueue(userId, queue);
}
