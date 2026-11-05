'use client';
import { useState } from 'react';
import { DAILY_TARGETS, setDailyGoalTarget } from '@/lib/daily-goal';
import { useDailyGoal } from '@/lib/useDailyGoal';
import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';
import DesignIcon from './DesignIcon';
export default function DailyGoalPanel() {
  const user = useAuth();
  const owner = user?.id ?? null;
  const { goal, available, ready } = useDailyGoal(owner, !getSupabase() || !!user);
  const [saveError, setSaveError] = useState(false);
  const completed = goal?.answeredIds.length ?? 0;
  return <section className="daily-goal-panel" aria-labelledby="daily-goal-heading"><div className="daily-goal-heading"><h2 id="daily-goal-heading">Өдрийн зорилго</h2><DesignIcon name="imgTarget" screen="daily" /></div>
    {!ready || !goal ? <p className="empty-description">Өдрийн зорилгыг ачаалж байна…</p> : !available ? <p role="status" className="empty-description">Өдрийн зорилго, явцыг энэ хөтөч дээр хадгалах боломжгүй байна.</p> : <>
      <p className="daily-goal-number"><strong>{completed}</strong><span>/ {goal.target}</span><small>асуулт</small></p>
      <div role="progressbar" aria-labelledby="daily-goal-heading" aria-valuemin={0} aria-valuemax={goal.target} aria-valuenow={Math.min(completed, goal.target)} aria-valuetext={`Өнөөдөр ${completed} / ${goal.target} асуулт`} className="progress-track"><span style={{ width: `${Math.min(100, completed / goal.target * 100)}%` }} /></div>
      <fieldset className="daily-targets"><legend className="sr-only">Өдөрт хийх асуултын тоо</legend>{DAILY_TARGETS.map(target => <label key={target}><input type="radio" name="daily-goal" value={target} checked={goal.target === target} onChange={() => setSaveError(!setDailyGoalTarget(owner, target))} /><span>{target} асуулт</span></label>)}</fieldset>
      <p role="status" aria-live="polite" className="sr-only">{completed >= goal.target ? 'Өнөөдрийн зорилгоо биелүүллээ.' : `${goal.target - completed} асуулт үлдлээ.`}</p>
      {saveError && <p role="status" className="empty-description">Зорилгыг хадгалж чадсангүй. Дахин сонгоно уу.</p>}
    </>}
  </section>;
}
