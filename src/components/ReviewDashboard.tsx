'use client';

import Link from 'next/link';
import { SUBJECTS } from '@/lib/subjects';
import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';
import { useReviewQueue } from '@/lib/useReviewQueue';

export default function ReviewDashboard() {
  const user = useAuth();
  const { queue, available, ready } = useReviewQueue(user?.id ?? null, !getSupabase() || !!user);
  const subjects = SUBJECTS.filter(subject => queue[subject.key]?.length);
  const total = subjects.reduce((count, subject) => count + queue[subject.key].length, 0);
  if (!ready) return null;

  return (
    <section aria-labelledby="review-heading" className="mt-8">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="review-heading" className="h-section">Алдсан асуултууд</h2>
        <span className="text-[13px] font-semibold text-muted">{total} асуулт давтах</span>
      </div>
      {!available ? (
        <p role="status" className="text-[13px] text-muted">Энэ хөтөч дээр алдсан асуултаа хадгалах боломжгүй байна.</p>
      ) : total === 0 ? (
        <p className="text-[13px] leading-relaxed text-muted">Буруу хариулсан асуултууд энд хадгалагдана. Давтаж зөв хариулбал жагсаалтаас хасагдана.</p>
      ) : (
        <div className="overflow-hidden rounded-[var(--r)] border border-line bg-surface">
          <ul className="divide-y divide-line">
            {subjects.map(subject => (
              <li key={subject.key} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="text-[14px] font-bold">{subject.label}</p>
                  <p className="mt-1 text-[13px] text-muted">{queue[subject.key].length} алдсан асуулт</p>
                </div>
                <Link href={`/review/${subject.key}`} className="btn btn-ghost btn-sm" aria-label={`${subject.label} — алдсан ${queue[subject.key].length} асуултаа давтах`}>
                  Давтах →
                </Link>
              </li>
            ))}
          </ul>
          <p className="border-t border-line px-5 py-3 text-[12px] text-muted">Энэ төхөөрөмж дээр хадгалагдана.</p>
        </div>
      )}
    </section>
  );
}
