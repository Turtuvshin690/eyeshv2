'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/useAuth';
import { getSupabase, type Attempt } from '@/lib/supabase';

export default function HistoryPanel() {
  const user = useAuth();
  const uid = user?.id;
  const [items, setItems] = useState<Attempt[] | null>(null);

  useEffect(() => {
    if (!uid) {
      setItems(null);
      return;
    }
    const sb = getSupabase();
    if (!sb) return;
    let alive = true;
    sb.from('attempts')
      .select('subject,label,score,total,answered,mode,created_at')
      .eq('user_id', uid)
      .order('created_at', { ascending: false })
      .limit(10)
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) {
          console.error(error);
          return;
        }
        setItems(data ?? []);
      });
    return () => {
      alive = false;
    };
  }, [uid]);

  if (!uid) return null;

  return (
    <section className="mt-14">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="h-section">Миний түүх</h2>
        <span className="text-[13px] font-semibold text-muted">Сүүлийн 10</span>
      </div>
      <div className="space-y-2">
        {!items ? (
          <p className="px-1 text-[13px] text-muted">Түүх ачааж байна…</p>
        ) : items.length === 0 ? (
          <p className="px-1 text-[13px] text-muted">Түүх хоосон.</p>
        ) : (
          items.map((a, i) => (
            <div key={a.created_at + i} className="card flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <div className="truncate text-[14px] font-bold">
                  {a.label || a.subject}
                  {a.mode === 'mock' && <span className="ml-2 rounded-full border border-line px-1.5 py-0.5 text-[10px] font-bold text-muted">Сорил</span>}
                </div>
                <div className="mt-0.5 text-[12px] font-semibold text-muted">
                  {new Date(a.created_at).toLocaleString()}
                </div>
              </div>
              <div className="shrink-0 font-display text-sm font-bold">
                {a.score}
                <span className="text-muted/60">/{a.total}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
