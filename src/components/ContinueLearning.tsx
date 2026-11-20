'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getSupabase } from '@/lib/supabase';
import { useAuth } from '@/lib/useAuth';
import { getSubject } from '@/lib/subjects';
import { readProgress, type QuizProgress } from '@/lib/progress';
import { practiceQuery, practiceSummary } from '@/lib/practice';

export default function ContinueLearning() {
  const user = useAuth();
  const [saved, setSaved] = useState<{ owner: string | null; progress: QuizProgress | null } | null>(null);
  const owner = user?.id ?? null;
  const canRead = !getSupabase() || !!user;

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    function refresh() {
      clearTimeout(timeout);
      const progress = canRead ? readProgress(owner) : null;
      setSaved({ owner, progress });
      if (progress?.deadline) timeout = setTimeout(refresh, Math.min(progress.deadline - Date.now() + 1, 2_147_483_647));
    }
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [owner, canRead]);

  const progress = saved?.owner === owner && canRead ? saved.progress : null;
  const subject = progress ? getSubject(progress.subject) : null;
  if (!saved || saved.owner !== owner || !canRead) {
    return <section className="p-5 sm:p-6"><h2 id="continue-heading" className="h-section">Дараагийн алхам</h2><p className="mt-3 text-[13px] text-muted">Явцыг ачаалж байна…</p></section>;
  }
  if (!progress || !subject) {
    return (
      <section aria-labelledby="continue-heading" className="flex flex-col items-start justify-center p-5 sm:p-6">
        <p className="label">ӨНӨӨДРИЙН ДАСГАЛ</p>
        <h2 id="continue-heading" className="h-section mt-2">Дасгалаа эхлүүлье</h2>
        <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-muted">Хичээлээ сонгоод сэдэв, түвшнээ тохируулаарай. Таван асуултаас эхэлж болно.</p>
        <a href="/app#subjects" className="btn btn-primary mt-5">Хичээл сонгох ↗</a>
      </section>
    );
  }
  const params = new URLSearchParams(progress.practice ? practiceQuery(progress.practice) : '');
  params.set('resume', '1');
  if (progress.minutes) params.set('minutes', String(progress.minutes));

  return (
    <section aria-labelledby="continue-heading" className="flex flex-col items-start justify-center p-5 sm:p-6">
      <div>
        <p className="label">Орхисон газраасаа үргэлжлүүлэх</p>
        <h2 id="continue-heading" className="h-section mt-2">{subject.label}</h2>
        <p className="mt-2 text-[14px] font-semibold">
          {progress.mode === 'mock' ? 'Сорил' : progress.mode === 'review' ? 'Алдсан асуултын давтлага' : 'Дасгал'}
        </p>
        <p className="mt-1 text-[13px] text-muted">
          Асуулт {progress.idx + 1} / {progress.choices.length} · {progress.choices.filter(Boolean).length} хариулсан
        </p>
        {progress.practice && <p className="mt-1 text-[12px] text-muted">{practiceSummary(progress.practice)}</p>}
      </div>
      <Link href={`/${progress.mode === 'practice' ? 'quiz' : progress.mode}/${subject.key}?${params}`} className="btn btn-primary mt-5">
        Үргэлжлүүлэх →
      </Link>
    </section>
  );
}

