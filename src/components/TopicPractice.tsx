'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState, type FormEvent } from 'react';
import { DIFFICULTIES, filterPracticeQuestions, practiceQuery, type Difficulty, type PracticeOptions } from '@/lib/practice';
import type { Question } from '@/lib/questions';

export default function TopicPractice({ subjectKey, questions }: {
  subjectKey: string;
  questions: Pick<Question, 'topic' | 'points'>[];
}) {
  const router = useRouter();
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('all');
  const [count, setCount] = useState<PracticeOptions['count']>(10);
  const topics = useMemo(() => {
    const counts = new Map<string, number>();
    for (const question of questions) {
      if (question.topic) counts.set(question.topic, (counts.get(question.topic) ?? 0) + 1);
    }
    return [...counts].sort(([a], [b]) => a.localeCompare(b, 'mn'));
  }, [questions]);
  const available = filterPracticeQuestions(questions, { topic, difficulty }).length;
  const actualCount = Math.min(available, count);
  const controlClass = 'mt-2 min-h-11 w-full rounded-xl border border-line bg-paper px-3 py-2 text-[14px] text-ink';

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!available) return;
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    router.push(`/quiz/${subjectKey}?${practiceQuery({ topic, difficulty, count, seed })}`);
  }

  return (
    <section id="practice" aria-labelledby="practice-heading" className="mt-8 scroll-mt-24 rounded-[var(--r)] border border-line bg-surface p-5 sm:p-6">
      <h2 id="practice-heading" className="h-section">Сэдвээр дасгал хийх</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">Давтах сэдэв, түвшин, асуултын тоогоо сонгоорой.</p>
      <form onSubmit={start} className="mt-5">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <label htmlFor="practice-topic" className="text-[13px] font-bold">Сэдэв</label>
            <select id="practice-topic" value={topic} onChange={event => setTopic(event.target.value)} className={controlClass}>
              <option value="">Бүх сэдэв ({questions.length})</option>
              {topics.map(([label, total]) => <option key={label} value={label}>{label} ({total})</option>)}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="practice-difficulty" className="text-[13px] font-bold">Түвшин</label>
            <select id="practice-difficulty" value={difficulty} onChange={event => setDifficulty(event.target.value as Difficulty)} className={controlClass}>
              {DIFFICULTIES.map(level => <option key={level.value} value={level.value}>{level.label}</option>)}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="practice-count" className="text-[13px] font-bold">Асуултын тоо</label>
            <select id="practice-count" value={count} onChange={event => setCount(Number(event.target.value) as PracticeOptions['count'])} className={controlClass}>
              {[5, 10, 20].map(size => <option key={size} value={size}>{size} асуулт</option>)}
            </select>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p id="practice-availability" role="status" aria-live="polite" aria-atomic="true" className="max-w-md text-[13px] leading-relaxed text-muted">
            {!available ? 'Энэ сэдэв, түвшинд асуулт алга. Өөр сэдэв эсвэл түвшин сонгоно уу.'
              : available < count ? `Энэ шүүлтээр ${available} асуулт байна. Бүгдийг нь давталтгүй оруулна.`
              : `${available} асуултаас ${actualCount}-г давталтгүй сонгоно.`}
          </p>
          <button type="submit" disabled={!available} aria-describedby="practice-availability" className="btn btn-primary shrink-0">
            {actualCount ? `${actualCount} асуултаар эхлэх →` : 'Дасгал эхлэх'}
          </button>
        </div>
      </form>
    </section>
  );
}
