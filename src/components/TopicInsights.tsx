'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';
import { SUBJECTS, getSubject } from '@/lib/subjects';
import { useTopicInsights } from '@/lib/useTopicInsights';
import { MIN_TOPIC_QUESTIONS, type TopicInsight } from '@/lib/topic-insights';
import { practiceQuery } from '@/lib/practice';

export default function TopicInsights({ view = 'full' }: { view?: 'full' | 'summary' }) {
  const router = useRouter();
  const user = useAuth();
  const { rows, available, ready } = useTopicInsights(user?.id ?? null, !getSupabase() || !!user);
  const [subjectFilter, setSubjectFilter] = useState('');
  const [showAll, setShowAll] = useState(false);
  const known = rows.filter(row => getSubject(row.subject));
  const filtered = known.filter(row => !subjectFilter || row.subject === subjectFilter);
  const displayed = showAll ? filtered : filtered.slice(0, 6);

  function practice(row: TopicInsight) {
    const subject = getSubject(row.subject);
    if (!subject) return;
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    router.push(`/quiz/${subject.key}?${practiceQuery({ topic: row.topic, difficulty: 'all', count: 5, seed })}`);
  }

  if (view === 'summary') {
    const recommended = known.filter(row => row.status === 'needs-practice').slice(0, 3);
    return (
      <section aria-labelledby="recommended-topics-heading" className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="recommended-topics-heading" className="h-section">Өнөөдөр давтах сэдвүүд</h2>
          <Link href="/insights" className="text-[12px] font-semibold text-muted hover:underline">Сэдвийн ахиц харах →</Link>
        </div>
        {!ready ? <p className="mt-3 text-[13px] text-muted">Санал болгох сэдвүүдийг ачаалж байна…</p>
          : !available ? <p role="status" className="mt-3 text-[13px] text-muted">Сэдвийн ахицыг энэ хөтөч дээр нээх боломжгүй байна.</p>
          : recommended.length === 0 ? <p className="mt-3 text-[13px] leading-relaxed text-muted">{known.some(row => row.status === 'on-track') ? 'Үнэлэхэд хангалттай сэдвүүдэд одоогоор давтах санал алга.' : 'Давтахыг санал болгох хангалттай мэдээлэл одоогоор алга. Хичээлээ сонгоод дасгал хийгээрэй.'}</p>
          : <ul className="mt-3 divide-y divide-line border-y border-line">
            {recommended.map(row => (
              <li key={`${row.subject}:${row.topic}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <h3 className="text-[14px] font-bold">{row.topic} <span className="ml-1 text-[12px] font-medium text-muted">· {getSubject(row.subject)!.label}</span></h3>
                  <p className="mt-1 text-[12px] text-muted">{row.checked} өөр асуулт шалгасан · {row.correct} / {row.checked} зөв</p>
                </div>
                <button type="button" onClick={() => practice(row)} aria-label={`${getSubject(row.subject)!.label} — ${row.topic} сэдвээр давтах`} className="btn btn-ghost btn-sm">Давтах →</button>
              </li>
            ))}
          </ul>}
      </section>
    );
  }

  return (
    <section id="topic-insights" aria-labelledby="topic-insights-heading" className="mt-8 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="topic-insights-heading" className="h-section">Сэдвийн ахиц</h2>
        {ready && available && known.length > 0 && (
          <div className="flex items-center gap-2">
            <label htmlFor="insights-subject" className="text-[12px] font-semibold text-muted">Хичээлээр</label>
            <select id="insights-subject" value={subjectFilter} onChange={event => { setSubjectFilter(event.target.value); setShowAll(false); }} className="min-h-11 max-w-full rounded-lg border border-line bg-surface px-3 text-[13px]">
              <option value="">Бүх хичээл</option>
              {SUBJECTS.map(subject => <option key={subject.key} value={subject.key}>{subject.label}</option>)}
            </select>
          </div>
        )}
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">Сүүлийн 30 хоногт шалгасан өөр асуулт бүрийн хамгийн сүүлийн хариултад үндэслэнэ.</p>
      {!ready ? (
        <p role="status" className="mt-4 text-[13px] text-muted">Сэдвийн ахицыг ачаалж байна…</p>
      ) : !available ? (
        <p role="status" className="mt-4 text-[13px] text-muted">Сэдвийн ахицыг энэ хөтөч дээр хадгалах боломжгүй байна.</p>
      ) : known.length === 0 ? (
        <div className="mt-4 rounded-[var(--r)] border border-line bg-surface p-5">
          <p className="text-[14px] font-semibold">Хараахан дүгнэх мэдээлэл алга</p>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">Асуултаа шалгахад сэдвийн ахиц энд харагдана. Нэг сэдвээр {MIN_TOPIC_QUESTIONS} өөр асуулт шалгасны дараа давтах шаардлагатай эсэхийг харуулна.</p>
          <Link href="/app#subjects" className="btn btn-ghost btn-sm mt-4">Хичээл сонгох →</Link>
        </div>
      ) : (
        <>
          {displayed.length === 0 && <p role="status" className="mt-4 text-[13px] text-muted">Энэ хичээлээр хараахан асуулт шалгаагүй байна.</p>}
          {displayed.length > 0 && <ul className="mt-4 divide-y divide-line overflow-hidden rounded-[var(--r)] border border-line bg-surface">
            {displayed.map(row => (
              <li key={`${row.subject}:${row.topic}`} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-muted">{getSubject(row.subject)!.label}</p>
                  <h3 className="mt-1 text-[15px] font-bold">{row.topic}</h3>
                  <p className="mt-2 text-[13px] text-muted">Шалгасан: {row.checked} өөр асуулт · Зөв: {row.correct} / {row.checked}{row.accuracy !== null ? ` (${row.accuracy}%)` : ''}</p>
                  <p className={`mt-1 text-[13px] font-semibold ${row.status === 'needs-practice' ? 'text-crayon-orange' : 'text-muted'}`}>
                    {row.status === 'insufficient' ? 'Дүгнэхэд хангалттай дасгал хийгээгүй байна'
                      : row.status === 'needs-practice' ? 'Давтах хэрэгтэй' : 'Сүүлийн хариултууд сайн байна'}
                  </p>
                  {row.status === 'insufficient' && <p className="mt-1 text-[12px] text-muted">Үнэлэхэд {MIN_TOPIC_QUESTIONS} өөр асуулт хэрэгтэй.</p>}
                </div>
                <button type="button" onClick={() => practice(row)} aria-label={`${getSubject(row.subject)!.label} — ${row.topic} сэдвээр давтах`} className="btn btn-ghost shrink-0">Энэ сэдвээр давтах →</button>
              </li>
            ))}
          </ul>}
          {filtered.length > 6 && <button type="button" onClick={() => setShowAll(value => !value)} aria-expanded={showAll} className="btn btn-ghost btn-sm mt-3">{showAll ? 'Хураах' : `Бүгдийг харах (${filtered.length})`}</button>}
          <p className="mt-3 text-[12px] leading-relaxed text-muted">{MIN_TOPIC_QUESTIONS} өөр асуулт шалгасан үед зөв хариулт 70%-аас бага бол давтахыг санал болгоно. Явц энэ төхөөрөмж дээр хадгалагдана.</p>
        </>
      )}
    </section>
  );
}
