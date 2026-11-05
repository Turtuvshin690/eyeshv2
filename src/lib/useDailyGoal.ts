'use client';

import { useEffect, useState } from 'react';
import { DAILY_GOAL_CHANGED, nextDailyResetAt, readDailyGoal, readStreak, type DailyGoal } from './daily-goal';

export function useDailyGoal(owner: string | null, enabled = true) {
  const [snapshot, setSnapshot] = useState<{ owner: string | null; goal: DailyGoal; available: boolean; streak: { current: number; best: number } } | null>(null);

  useEffect(() => {
    if (!enabled) { setSnapshot(null); return; }
    let timer: ReturnType<typeof setTimeout> | undefined;
    function refresh() {
      clearTimeout(timer);
      const now = Date.now();
      const { goal, available } = readDailyGoal(owner, now);
      setSnapshot({ owner, goal, available, streak: readStreak(owner, now) });
      timer = setTimeout(refresh, Math.max(1, nextDailyResetAt(now) - Date.now() + 1));
    }
    refresh();
    window.addEventListener(DAILY_GOAL_CHANGED, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(DAILY_GOAL_CHANGED, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [owner, enabled]);

  const current = enabled && snapshot?.owner === owner ? snapshot : null;
  return { goal: current?.goal ?? null, available: current?.available ?? true, streak: current?.streak ?? { current: 0, best: 0 }, ready: current !== null };
}
