import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import QuizRunner from '@/components/QuizRunner';
import { SUBJECT_KEYS, getSubject } from '@/lib/subjects';

export const dynamicParams = false;

export function generateStaticParams() {
  return SUBJECT_KEYS.map(key => ({ key }));
}

export default async function ReviewPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const subject = getSubject(key);
  if (!subject) notFound();

  return (
    <div className="fade-in mx-auto max-w-3xl">
      <Suspense fallback={<p className="text-[13px] text-muted">Асуултуудыг ачаалж байна…</p>}>
        <QuizRunner subject={subject} mode="review" />
      </Suspense>
    </div>
  );
}
