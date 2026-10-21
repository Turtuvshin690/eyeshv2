import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import SubjectIcon from '@/components/SubjectIcon';
import { SUBJECT_KEYS, getSubject } from '@/lib/subjects';
import { loadSubjectQuestions } from '@/lib/questions';
import { totalPoints } from '@/lib/quiz';

export const dynamicParams = false;

export function generateStaticParams() {
  return SUBJECT_KEYS.map((key) => ({ key }));
}

export default async function SubjectPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const subject = getSubject(key);
  if (!subject) notFound();

  const questions = await loadSubjectQuestions(subject.key);

  return (
    <div className="fade-in max-w-3xl">
      <div className="mb-8 flex items-center justify-between gap-3">
        <Link href="/" className="btn btn-ghost btn-sm">
          ← Буцах
        </Link>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
        <div className="flex items-center gap-4">
          <span
            className="icon-tile grid h-14 w-14 shrink-0 place-items-center rounded-2xl"
            style={{ '--c': subject.hue } as CSSProperties}
          >
            <SubjectIcon subject={subject.key} size={30} />
          </span>
          <div>
            <p className="label">Хичээл</p>
            <h1 className="h-display mt-1.5 text-[2rem]">{subject.label}</h1>
            <p className="mt-1 text-[14px] text-muted">
              {questions.length} асуулт · {totalPoints(questions)} оноо
            </p>
          </div>
        </div>
        <Link href={`/quiz/${subject.key}`} className="btn btn-primary">
          Эхнээс эхлэх →
        </Link>
      </div>

      <div className="mb-3 mt-8 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="h-section">Бүх асуулт</h2>
        <span className="text-[13px] font-semibold text-muted">Асуулт дарж шууд эхэлнэ</span>
      </div>

      <div className="card divide-y divide-line overflow-hidden">
        {questions.map((q, i) => (
          <Link
            key={q.id}
            href={`/quiz/${subject.key}?q=${i + 1}`}
            className="qrow flex w-full items-start gap-4 px-5 py-4 text-left"
          >
            <span className="qnum w-7 shrink-0 pt-px font-display text-[12px] font-bold">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="line-clamp-2 flex-1 text-[14px] leading-relaxed">{q.question}</span>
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
      </div>
    </div>
  );
}
