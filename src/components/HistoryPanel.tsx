'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/useAuth';
import { getSupabase, type Attempt } from '@/lib/supabase';

export default function HistoryPanel() {
  const user = useAuth();
  const uid = user?.id;
  const [snapshot, setSnapshot] = useState<{ owner: string; items: Attempt[] | null; failed: boolean } | null>(null);
  useEffect(() => {
    if (!uid) return;
    const sb = getSupabase();
    if (!sb) return;
    let alive = true;
    sb.from('attempts').select('subject,label,score,total,answered,mode,created_at').eq('user_id', uid).order('created_at', { ascending: false }).limit(10).then(({ data, error }) => {
      if (alive) setSnapshot({ owner: uid, items: error ? null : data ?? [], failed: !!error });
    });
    return () => { alive = false; };
  }, [uid]);
  const items = snapshot?.owner === uid ? snapshot?.items : null;
  const failed = snapshot?.owner === uid && snapshot?.failed;
  return <section className="learning-history"><div className="section-heading"><h2>Чиний хийсэн алхмууд</h2><p>Сүүлийн дасгалууд · Шалгалтын дүнгээ тусдаа хараарай</p></div>
    <div className="history-table-wrap">{!uid ? <p className="history-empty">Нэвтэрсэн үед дуусгасан дасгал, шалгалтын түүх энд хадгалагдана.</p> : failed ? <p role="status" className="history-empty">Түүхийг ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p> : !items ? <p className="history-empty">Түүх ачаалж байна…</p> : items.length === 0 ? <p className="history-empty">Эхний дасгалаа дуусгахад хийсэн алхам чинь энд харагдана.</p> : <table className="history-table"><thead><tr><th>Огноо</th><th>Хичээл</th><th>Бодсон</th><th>Оноо</th><th>Төрөл</th></tr></thead><tbody>{items.map((a, i) => <tr key={a.created_at + i}><td>{new Date(a.created_at).toLocaleString('mn-MN', { timeZone: 'Asia/Ulaanbaatar', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td><td>{a.label || a.subject}</td><td>{a.answered} асуулт</td><td>{a.score} / {a.total}</td><td>{a.mode === 'mock' ? 'Жишиг шалгалт' : 'Дасгал'}</td></tr>)}</tbody></table>}</div>
  </section>;
}
