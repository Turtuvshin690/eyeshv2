'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/useAuth';
import { getSupabase, type Attempt } from '@/lib/supabase';

export default function UserStats() {
  const user = useAuth();
  const [items, setItems] = useState<Attempt[] | null>(null);
  useEffect(() => {
    if (!user) { setItems(null); return; }
    const sb = getSupabase();
    if (!sb) return;
    sb.from('attempts')
      .select('subject,label,score,total,answered,mode,created_at')
      .eq('user_id', user.id)
      .then(({ data }) => setItems((data as Attempt[]) ?? []));
  }, [user?.id]);

  if (!user || !items) return null;
  const attempts = items.length;
  const best = items.reduce((a, b) => (a && a.score / a.total > b.score / b.total ? a : b), items[0]);
  const totalScore = items.reduce((s, a) => s + a.score, 0);
  return (
    <div className="card mt-8 grid grid-cols-3 gap-px overflow-hidden border border-line bg-line">
      <div className="bg-surface px-5 py-4">
        <div className="font-display text-2xl font-bold">{attempts}</div>
        <div className="label mt-1">Сорил</div>
      </div>
      <div className="bg-surface px-5 py-4">
        <div className="font-display text-2xl font-bold">{totalScore}</div>
        <div className="label mt-1">Нийт оноо</div>
      </div>
      <div className="bg-surface px-5 py-4">
        <div className="font-display text-lg font-bold">{best?.label ?? '-'}</div>
        <div className="label mt-1">Шилдэг</div>
      </div>
    </div>
  );
}