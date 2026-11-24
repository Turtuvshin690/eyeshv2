import type { QuizProgress } from './progress';

export const DAILY_GOAL_CHANGED = 'eyesh:daily-goal-changed';
export const DAILY_TARGETS = [5, 10, 20] as const;
export type DailyTarget = (typeof DAILY_TARGETS)[number];
export type DailyGoal = { version: 1; day: string; target: DailyTarget; answeredIds: string[] };
export const dailyGoalKey = (userId: string | null) => `eyesh:daily-goal:v1:${userId ?? 'guest'}`;

const dayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ulaanbaatar', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function dailyDateKey(now = Date.now()): string {
  const parts = dayFormatter.formatToParts(now);
  const get = (type: string) => parts.find(part => part.type === type)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Find the next calendar boundary without relying on the device's time zone. */
export function nextDailyResetAt(now = Date.now()): number {
  const today = dailyDateKey(now);
  let low = Math.floor(now);
  let high = low + 36 * 60 * 60 * 1000;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (dailyDateKey(middle) === today) low = middle;
    else high = middle;
  }
  return high;
}

export function parseDailyGoal(raw: string | null, now = Date.now()): DailyGoal {
  const today = dailyDateKey(now);
  const empty: DailyGoal = { version: 1, day: today, target: 10, answeredIds: [] };
  try {
    const saved = JSON.parse(raw ?? 'null');
    if (!saved || saved.version !== 1 || !DAILY_TARGETS.includes(saved.target)
      || typeof saved.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(saved.day)
      || !Array.isArray(saved.answeredIds) || saved.answeredIds.length > 1000
      || !saved.answeredIds.every((id: unknown) => typeof id === 'string' && /^[a-z]+(?:-[a-z]+)*-[a-d]?[1-9]\d{0,3}$/.test(id))) return empty;
    return { version: 1, day: today, target: saved.target,
      answeredIds: saved.day === today ? [...new Set<string>(saved.answeredIds)] : [] };
  } catch { return empty; }
}

export function readDailyGoal(userId: string | null, now = Date.now()): { goal: DailyGoal; available: boolean } {
  try { return { goal: parseDailyGoal(localStorage.getItem(dailyGoalKey(userId)), now), available: true }; }
  catch { return { goal: parseDailyGoal(null, now), available: false }; }
}

function writeDailyGoal(userId: string | null, goal: DailyGoal): boolean {
  try {
    localStorage.setItem(dailyGoalKey(userId), JSON.stringify(goal));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(DAILY_GOAL_CHANGED));
    return true;
  } catch { return false; }
}

export function setDailyGoalTarget(userId: string | null, target: number, now = Date.now()): boolean {
  if (!DAILY_TARGETS.some(value => value === target)) return false;
  const { goal, available } = readDailyGoal(userId, now);
  return available && writeDailyGoal(userId, { ...goal, target: target as DailyTarget });
}

export function recordDailyAnswer(userId: string | null, questionId: string, mode: QuizProgress['mode'], now = Date.now()): boolean {
  if (mode === 'mock') return true;
  if (!/^[a-z]+(?:-[a-z]+)*-[a-d]?[1-9]\d{0,3}$/.test(questionId)) return false;
  const { goal, available } = readDailyGoal(userId, now);
  if (!available) return false;
  if (goal.answeredIds.includes(questionId)) return true;
  if (goal.answeredIds.length >= 1000) return false;
  if (!writeDailyGoal(userId, { ...goal, answeredIds: [...goal.answeredIds, questionId] })) return false;
  recordStreakDay(userId, now);
  return true;
}

export type Streak = { version: 1; lastDay: string; streak: number; best: number };
export const streakKey = (userId: string | null) => `eyesh:streak:v1:${userId ?? 'guest'}`;

function parseStreak(raw: string | null): Streak {
  const empty: Streak = { version: 1, lastDay: '', streak: 0, best: 0 };
  try {
    const saved = JSON.parse(raw ?? 'null');
    if (!saved || saved.version !== 1 || typeof saved.lastDay !== 'string'
      || !/^\d{4}-\d{2}-\d{2}$/.test(saved.lastDay)
      || !Number.isInteger(saved.streak) || saved.streak < 1 || saved.streak > 10000
      || !Number.isInteger(saved.best) || saved.best < saved.streak || saved.best > 10000) return empty;
    return saved;
  } catch { return empty; }
}

/** Current streak shows as zero once a full day passes without activity; best is kept. */
export function readStreak(userId: string | null, now = Date.now()): { current: number; best: number; available: boolean } {
  try {
    const saved = parseStreak(localStorage.getItem(streakKey(userId)));
    const today = dailyDateKey(now);
    const current = saved.lastDay === today || saved.lastDay === dailyDateKey(now - 86_400_000) ? saved.streak : 0;
    return { current, best: Math.max(saved.best, current), available: true };
  } catch { return { current: 0, best: 0, available: false }; }
}

function recordStreakDay(userId: string | null, now: number): void {
  let saved: Streak;
  try { saved = parseStreak(localStorage.getItem(streakKey(userId))); }
  catch { return; } // unreadable storage: the goal write below still reports the failure
  const today = dailyDateKey(now);
  if (saved.lastDay === today) return;
  const streak = saved.lastDay === dailyDateKey(now - 86_400_000) ? saved.streak + 1 : 1;
  try {
    localStorage.setItem(streakKey(userId), JSON.stringify(
      { version: 1, lastDay: today, streak, best: Math.max(saved.best, streak) } satisfies Streak));
  } catch { /* goal write surfaces storage failures */ }
}
