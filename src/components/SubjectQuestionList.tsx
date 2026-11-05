'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { SubjectQuestion } from '@/lib/questions';

export default function SubjectQuestionList({
  subjectKey,
  questions,
}: {
  subjectKey: string;
  questions: SubjectQuestion[];
}) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return questions;
    return questions.filter((item) => item.question.toLowerCase().includes(q));
  }, [questions, query]);

  return (
    <>
      <div className="mb-3 mt-8 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="h-section">Бүх асуулт</h2>
        <span className="text-[13px] font-semibold text-muted">Асуулт дарж шууд эхэлнэ</span>
      </div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Асуулт хайх…"
        className="mb-3 w-full rounded-xl border border-line bg-surface px-4 py-2 text-[14px]"
      />
      <div className="card divide-y divide-line overflow-hidden">
        {filtered.map((q, i) => (
          <Link
            key={q.id}
            href={`/quiz/${subjectKey}?q=${questions.indexOf(q) + 1}`}
            className="qrow flex w-full items-start gap-4 px-5 py-4 text-left"
          >
            <span className="qnum w-7 shrink-0 pt-px font-display text-[12px] font-bold">
              {String(questions.indexOf(q) + 1).padStart(2, '0')}
            </span>
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 text-[14px] leading-relaxed">{q.question}</span>
              {q.topic && <span className="mt-1 block text-[12px] text-muted">{q.topic}</span>}
            </span>
            <span className="shrink-0 rounded-full border border-line bg-paper px-2 py-0.5 text-[11px] font-bold text-ink">
              {q.points} оноо
            </span>
            {q.figure && (
              <span className="shrink-0 rounded-md border border-line px-1.5 py-0.5 text-[10px] font-bold text-muted">
                Зурагтай
              </span>
            )}
            <span className="shrink-0 pt-px text-muted" aria-hidden="true">
              →
            </span>
          </Link>
        ))}
        {filtered.length === 0 && (
          <p className="px-5 py-4 text-[13px] text-muted">Илэрц олдсонгүй.</p>
        )}
      </div>
    </>
  );
}
