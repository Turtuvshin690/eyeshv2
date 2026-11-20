import type { Question } from './questions';
import type { SubjectKey } from './subjects';

export const TOPIC_EVIDENCE_CHANGED = 'eyesh:topic-evidence-changed';
export const TOPIC_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
export const MIN_TOPIC_QUESTIONS = 3;
export const topicEvidenceKey = (owner: string | null) => `eyesh:topic-evidence:v1:${owner ?? 'guest'}`;

export type TopicAnswer = { subject: string; topic: string; lastCorrect: boolean; lastCheckedAt: number };
export type TopicEvidence = Record<string, TopicAnswer>;
export type TopicInsight = {
  subject: string; topic: string; checked: number; correct: number;
  accuracy: number | null; status: 'insufficient' | 'needs-practice' | 'on-track'; lastCheckedAt: number;
};

export function parseTopicEvidence(raw: string | null): TopicEvidence {
  try {
    const data = JSON.parse(raw ?? 'null');
    if (!data || data.version !== 1 || !data.answers || typeof data.answers !== 'object' || Array.isArray(data.answers)) return {};
    const entries = Object.entries(data.answers);
    if (entries.length > 1000) return {};
    const answers: TopicEvidence = {};
    for (const [id, value] of entries) {
      const row = value as Partial<TopicAnswer> | null;
      const idMatch = /^([a-z]+(?:-[a-z]+)*?)-[a-d]?[1-9]\d{0,3}$/.exec(id);
      if (!row || !idMatch || idMatch[1] !== row.subject
        || typeof row.topic !== 'string' || !row.topic.trim() || row.topic.length > 160
        || typeof row.lastCorrect !== 'boolean' || typeof row.lastCheckedAt !== 'number'
        || !Number.isFinite(row.lastCheckedAt) || row.lastCheckedAt < 0) return {};
      answers[id] = { subject: row.subject, topic: row.topic.trim(), lastCorrect: row.lastCorrect, lastCheckedAt: row.lastCheckedAt };
    }
    return answers;
  } catch { return {}; }
}

export function readTopicEvidence(owner: string | null): { answers: TopicEvidence; available: boolean } {
  try { return { answers: parseTopicEvidence(localStorage.getItem(topicEvidenceKey(owner))), available: true }; }
  catch { return { answers: {}, available: false }; }
}

export function recordTopicAnswer(owner: string | null, subject: SubjectKey, question: Pick<Question, 'id' | 'topic'>, correct: boolean, now = Date.now()): boolean {
  if (!question.topic?.trim()) return true;
  if (!new RegExp(`^${subject}-[a-d]?[1-9]\\d{0,3}$`).test(question.id) || question.topic.length > 160
    || typeof correct !== 'boolean' || !Number.isFinite(now) || now < 0) return false;
  const { answers, available } = readTopicEvidence(owner);
  if (!available || (!answers[question.id] && Object.keys(answers).length >= 1000)) return false;
  answers[question.id] = { subject, topic: question.topic.trim(), lastCorrect: correct, lastCheckedAt: now };
  try {
    localStorage.setItem(topicEvidenceKey(owner), JSON.stringify({ version: 1, answers }));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(TOPIC_EVIDENCE_CHANGED));
    return true;
  } catch { return false; }
}

export function summarizeTopicEvidence(answers: TopicEvidence, now = Date.now()): TopicInsight[] {
  const grouped = new Map<string, TopicInsight>();
  for (const answer of Object.values(answers)) {
    if (answer.lastCheckedAt < now - TOPIC_WINDOW_MS || answer.lastCheckedAt > now) continue;
    const key = JSON.stringify([answer.subject, answer.topic]);
    const row = grouped.get(key) ?? { subject: answer.subject, topic: answer.topic, checked: 0,
      correct: 0, accuracy: null, status: 'insufficient', lastCheckedAt: 0 };
    row.checked++;
    if (answer.lastCorrect) row.correct++;
    row.lastCheckedAt = Math.max(row.lastCheckedAt, answer.lastCheckedAt);
    grouped.set(key, row);
  }
  const rows = [...grouped.values()];
  for (const row of rows) {
    if (row.checked < MIN_TOPIC_QUESTIONS) continue;
    row.accuracy = Math.round(row.correct / row.checked * 100);
    row.status = row.correct / row.checked < 0.7 ? 'needs-practice' : 'on-track';
  }
  const order = { 'needs-practice': 0, insufficient: 1, 'on-track': 2 };
  return rows.sort((a, b) => order[a.status] - order[b.status]
    || (a.accuracy ?? 0) - (b.accuracy ?? 0) || b.checked - a.checked
    || b.lastCheckedAt - a.lastCheckedAt || a.topic.localeCompare(b.topic, 'mn'));
}
