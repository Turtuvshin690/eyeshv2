'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { bookmarkSubject, changeBookmark } from '@/lib/bookmarks';
import { useBookmarks } from '@/lib/useBookmarks';
import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';
import { SUBJECTS, getSubject, type SubjectKey } from '@/lib/subjects';
import { loadSubjectQuestions } from '@/lib/questions';

type SavedQuestion = {
  id: string; question: string; topic?: string; points: number;
  subject: SubjectKey; index: number; number: number;
};

export default function BookmarkCollection() {
  const user = useAuth();
  const owner = user?.id ?? null;
  const { ids, available, ready } = useBookmarks(owner, !getSupabase() || !!user);
  const [subjectFilter, setSubjectFilter] = useState('');
  const [query, setQuery] = useState('');
  const [removeError, setRemoveError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [loaded, setLoaded] = useState<{ key: string; questions: SavedQuestion[]; failed: string[] } | null>(null);
  const needed = SUBJECTS.filter(subject => ids.some(id => bookmarkSubject(id) === subject.key));
  const requestKey = ready ? `${owner ?? 'guest'}:${needed.map(subject => subject.key).join(',')}` : '';

  useEffect(() => {
    if (!ready) return;
    let active = true;
    setLoaded(null);
    Promise.allSettled(needed.map(subject => loadSubjectQuestions(subject.key))).then(results => {
      if (!active) return;
      const questions: SavedQuestion[] = [];
      const failed: string[] = [];
      results.forEach((result, i) => {
        const subject = needed[i].key;
        if (result.status === 'rejected') { failed.push(subject); return; }
        result.value.forEach((question, index) => {
          questions.push({ id: question.id, question: question.question, topic: question.topic,
            points: question.points, number: question.number, subject, index: index + 1 });
        });
      });
      setLoaded({ key: requestKey, questions, failed });
    });
    return () => { active = false; };
  }, [requestKey, ready, retry]);

  const current = ready && loaded?.key === requestKey ? loaded : null;
  const byId = new Map(current?.questions.map(question => [question.id, question]) ?? []);
  const term = query.trim().toLowerCase();
  const visible = ids.slice().reverse().filter(id => {
    const subject = bookmarkSubject(id);
    if (subjectFilter && subject !== subjectFilter) return false;
    const question = byId.get(id);
    return !term || `${question?.question ?? ''} ${question?.topic ?? ''} ${getSubject(subject ?? '')?.label ?? ''} ${id}`.toLowerCase().includes(term);
  });
  const groups = new Map<string, string[]>();
  for (const id of visible) {
    const subject = bookmarkSubject(id)!;
    groups.set(subject, [...(groups.get(subject) ?? []), id]);
  }

  function remove(id: string) {
    setRemoveError(!changeBookmark(owner, id, false));
  }

  return (
    <div className="fade-in mx-auto max-w-3xl">
      <Link href="/app" className="btn btn-ghost btn-sm mb-8">← Хичээлүүд</Link>
      <div className="border-b border-line pb-6">
        <p className="label">Миний цуглуулга</p>
        <h1 className="h-display mt-3 text-[2rem] sm:text-[2.5rem]">Хадгалсан асуултууд</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">Дараа давтах асуултаа эндээс нээгээрэй. Энэ төхөөрөмж дээр хадгалагдана.</p>
      </div>

      {(!available || removeError) && <p role="status" className="mt-5 text-[13px] text-muted">Хадгалсан асуултын жагсаалтыг шинэчилж чадсангүй. Энэ хөтөч дээр хадгалах боломжтой эсэхийг шалгана уу.</p>}
      {!ready || !current ? (
        <p role="status" className="mt-6 text-[13px] text-muted">Хадгалсан асуултуудыг ачаалж байна…</p>
      ) : ids.length === 0 ? (
        <section className="mt-8 rounded-[var(--r)] border border-line bg-surface p-6">
          <h2 className="h-section">Одоогоор хадгалсан асуулт алга</h2>
          <p className="mt-3 text-[14px] leading-relaxed text-muted">Дасгал, сорил эсвэл давтлагын үеэр асуултын дэргэдэх ☆ товчийг дараарай.</p>
          <Link href="/app" className="btn btn-primary mt-6">Хичээл сонгох →</Link>
        </section>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_1.5fr]">
            <div className="min-w-0">
              <label htmlFor="bookmark-subject" className="text-[13px] font-bold">Хичээл</label>
              <select id="bookmark-subject" value={subjectFilter} onChange={event => setSubjectFilter(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-3 py-2 text-[14px]">
                <option value="">Бүх хичээл ({ids.length})</option>
                {SUBJECTS.map(subject => <option key={subject.key} value={subject.key}>{subject.label} ({ids.filter(id => bookmarkSubject(id) === subject.key).length})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="bookmark-search" className="text-[13px] font-bold">Асуулт хайх</label>
              <input id="bookmark-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Асуулт эсвэл сэдэв…" className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-4 py-2 text-[14px]" />
            </div>
          </div>
          <p role="status" aria-live="polite" className="mt-4 text-[13px] text-muted">{ids.length} асуултаас {visible.length}-г харуулж байна.</p>
          {current.failed.length > 0 && (
            <div role="status" className="mt-4 flex flex-wrap items-center gap-3 text-[13px] text-muted">
              <p>Зарим хичээлийн асуултыг ачаалж чадсангүй.</p>
              <button type="button" onClick={() => setRetry(value => value + 1)} className="btn btn-ghost btn-sm">Дахин ачаалах</button>
            </div>
          )}
          {visible.length === 0 && <p className="mt-8 text-[14px] text-muted">Энэ хайлт, хичээлд тохирох хадгалсан асуулт алга.</p>}
          {[...groups].map(([key, savedIds]) => (
            <section key={key} aria-labelledby={`bookmarks-${key}`} className="mt-7">
              <h2 id={`bookmarks-${key}`} className="h-section mb-3">{getSubject(key)?.label ?? 'Бусад асуулт'} <span className="text-[13px] text-muted">({savedIds.length})</span></h2>
              <ul className="divide-y divide-line overflow-hidden rounded-[var(--r)] border border-line bg-surface">
                {savedIds.map(id => {
                  const question = byId.get(id);
                  return (
                    <li key={id} className="flex items-start gap-3 p-4 sm:p-5">
                      {question ? (
                        <Link href={`/quiz/${question.subject}?q=${question.index}`} className="min-w-0 flex-1 rounded-md text-left hover:underline">
                          <p className="text-[12px] font-semibold text-muted">Асуулт {question.number} · {question.points} оноо{question.topic ? ` · ${question.topic}` : ''}</p>
                          <p className="mt-2 whitespace-pre-wrap text-[14px] font-semibold leading-relaxed">{question.question}</p>
                          <span className="mt-2 inline-block text-[12px] font-semibold text-muted">Асуулт нээх →</span>
                        </Link>
                      ) : (
                        <div className="min-w-0 flex-1 text-[14px] text-muted">
                          <p>{current.failed.includes(key) ? 'Асуулт ачаалж чадсангүй.' : 'Энэ асуулт одоо байхгүй байна.'}</p>
                          <p className="mt-1 text-[12px]">{id}</p>
                        </div>
                      )}
                      <button type="button" onClick={() => remove(id)} aria-label={`${getSubject(key)?.label ?? key} — ${question?.number ?? id} дугаар асуултыг хадгалснаас хасах`} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line text-[20px] hover:border-ink/30">
                        <span aria-hidden="true">★</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
