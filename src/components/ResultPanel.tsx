'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const RING_R = 54;
const CIRCUMFERENCE = 2 * Math.PI * RING_R;

export default function ResultPanel({
  score,
  maxPoints,
  answered,
  count,
  label,
  message,
  savedText,
  mode = 'practice',
  reviewHref,
  reviewCount = 0,
  reviewWarning,
  practiceLabel,
  dailyGoalWarning,
  topicInsightWarning,
  onRetry,
  onReviewAnswers,
  onHome,
}: {
  score: number;
  maxPoints: number;
  answered: number;
  count: number;
  label: string;
  message: string;
  savedText: string;
  mode?: 'practice' | 'mock' | 'review';
  reviewHref?: string;
  reviewCount?: number;
  reviewWarning?: string;
  practiceLabel?: string;
  dailyGoalWarning?: string;
  topicInsightWarning?: string;
  onRetry?: () => void;
  onReviewAnswers?: () => void;
  onHome: () => void;
}) {
  const pct = maxPoints ? Math.round((score / maxPoints) * 100) : 0;
  const [offset, setOffset] = useState(CIRCUMFERENCE);

  useEffect(() => {
    const id = requestAnimationFrame(() => setOffset(CIRCUMFERENCE * (1 - pct / 100)));
    return () => cancelAnimationFrame(id);
  }, [pct]);

  const ringColor = pct >= 70 ? 'var(--green)' : pct >= 50 ? 'var(--accent)' : 'var(--red)';
  const pctColor = pct >= 70 ? 'text-crayon-green' : pct >= 50 ? 'text-crayon-orange' : 'text-crayon-red';

  return (
    <div className="mx-auto max-w-xl">
      <div className="card px-6 py-12 text-center sm:px-10 sm:py-14">
        <div className="relative mx-auto mb-8 h-40 w-40">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle cx="60" cy="60" r={RING_R} fill="none" style={{ stroke: 'var(--ring-track)' }} strokeWidth="8" />
            <circle
              cx="60"
              cy="60"
              r={RING_R}
              fill="none"
              stroke={ringColor}
              strokeWidth="8"
              strokeLinecap="round"
              style={{
                strokeDasharray: CIRCUMFERENCE,
                strokeDashoffset: offset,
                transition: 'stroke-dashoffset .9s cubic-bezier(.2,.8,.3,1)',
              }}
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <div>
              <div className="flex items-baseline justify-center gap-0.5 font-display font-bold leading-none">
                <span className="text-[2.2rem]">{score}</span>
                <span className="text-base text-muted/50">
                  /<span>{maxPoints}</span>
                </span>
              </div>
              <div className={`label mt-1.5 ${pctColor}`}>{pct}%</div>
            </div>
          </div>
        </div>

        <p className="label">Оноо</p>
        <h2 className="h-section mt-2">{mode === 'mock' ? 'Сорил дууслаа' : mode === 'review' ? 'Давтлага дууслаа' : 'Дасгал дууслаа'}</h2>
        <p className="mt-3 text-[15px] text-muted">{message}</p>
        <p className="mt-1 text-[13px] text-muted">
          {label} · {answered}/{count} асуултад хариулсан
        </p>
        <p className="mt-1 text-[13px] text-muted">{savedText}</p>
        {practiceLabel && <p className="mt-2 text-[13px] text-muted">{practiceLabel}</p>}
        {reviewWarning && <p role="status" className="mt-3 text-[13px] text-muted">{reviewWarning}</p>}
        {dailyGoalWarning && <p role="status" className="mt-3 text-[13px] text-muted">{dailyGoalWarning}</p>}
        {topicInsightWarning && <p role="status" className="mt-3 text-[13px] text-muted">{topicInsightWarning}</p>}
        {mode === 'review' && !reviewWarning && (
          <p role="status" className="mt-3 text-[14px] font-semibold">
            {reviewCount ? `${reviewCount} асуулт дахин давтах шаардлагатай.` : 'Энэ хичээлийн алдсан бүх асуултаа зөв хариуллаа.'}
          </p>
        )}

        <div className="mt-9 flex flex-col flex-wrap justify-center gap-2 sm:flex-row">
          {onReviewAnswers && (
            <button type="button" onClick={onReviewAnswers} className="btn btn-primary">Хариултаа харах</button>
          )}
          {reviewHref && <Link href={reviewHref} className={`btn ${onReviewAnswers ? 'btn-ghost' : 'btn-primary'}`}>Алдсан асуултаа давтах ({reviewCount})</Link>}
          {onRetry && (
            <button type="button" onClick={onRetry} className={`btn ${reviewHref || onReviewAnswers ? 'btn-ghost' : 'btn-primary'}`}>
              {mode === 'review' ? 'Үлдсэн асуултаа давтах' : 'Дахин дасах'}
            </button>
          )}
          <button type="button" onClick={onHome} className="btn btn-ghost">
            Нүүр хуудас
          </button>
        </div>
      </div>
    </div>
  );
}
