import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import SubjectIcon from '@/components/SubjectIcon';
import SubjectQuestionList from '@/components/SubjectQuestionList';
import AuthGate from '@/components/AuthGate';
import { SUBJECT_KEYS, getSubject } from '@/lib/subjects';
import { FILL_SUBJECT_KEYS } from '@/lib/fill';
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
    <div className="fade-in mx-auto max-w-3xl">
      <div className="mb-8 flex items-center justify-between gap-3">
        <Link href="/app" className="btn btn-ghost btn-sm">
          ← Буцах
        </Link>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
        <div className="flex items-center gap-4">
          <span
            className="icon-tile grid h-14 w-14 shrink-0 place-items-center rounded-2xl"
            style={{ '--c': subject.hue } as CSSProperties}
          >
            <SubjectIcon subject={subject.key} size={32} />
          </span>
          <div>
            <p className="label">Хичээл</p>
            <h1 className="h-display mt-1.5 text-[2rem]">{subject.label}</h1>
            <p className="mt-1 text-[14px] text-muted">
              {questions.length} асуулт · {totalPoints(questions)} оноо
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/quiz/${subject.key}?q=1`} className="btn btn-primary">
            Эхнээс эхлэх →
          </Link>
          <Link href={`/mock/${subject.key}`} className="btn btn-ghost">
            Сорил өгөх →
          </Link>
          {(FILL_SUBJECT_KEYS as readonly string[]).includes(subject.key) && (
            <Link href={`/fill/${subject.key}`} className="btn btn-ghost">
              2-р хэсэг →
            </Link>
          )}
        </div>
      </div>

      <AuthGate>
        <SubjectQuestionList subjectKey={subject.key} questions={questions} />
      </AuthGate>
    </div>
  );
}
