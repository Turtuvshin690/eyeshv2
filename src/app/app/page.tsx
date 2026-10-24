import Link from 'next/link';
import type { CSSProperties } from 'react';
import SubjectIcon from '@/components/SubjectIcon';
import HistoryPanel from '@/components/HistoryPanel';
import UserStats from '@/components/UserStats';
import AuthGate from '@/components/AuthGate';
import { SUBJECTS } from '@/lib/subjects';
import manifest from '@/data/manifest.json';

const COUNTS = manifest as Record<string, { count: number; points: number }>;

export default function AppPage() {
  const total = Object.values(COUNTS).reduce((a, b) => a + b.count, 0);
  const points = Object.values(COUNTS).reduce((a, b) => a + b.points, 0);

  return (
    <AuthGate>
      <div className="fade-in">
        <div className="reveal grid gap-8 border-b border-line pb-10 md:grid-cols-[1.35fr_.65fr] md:items-end md:gap-12">
          <div>
            <p className="label">ЭЕШ дасгал</p>
            <h1 className="h-display mt-3 max-w-[15ch]">Хичээлээ сонгоод эхэл</h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
              10 хичээл, 1000 асуулт. Хариултаа шалгаад тайлбарыг шууд хар.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--r)] border border-line bg-line md:grid-cols-1">
            <div className="bg-surface px-5 py-4">
              <div className="font-display text-3xl font-bold leading-none">{total}</div>
              <div className="label mt-1.5">Нийт асуулт</div>
            </div>
            <div className="bg-surface px-5 py-4">
              <div className="font-display text-3xl font-bold leading-none">{points}</div>
              <div className="label mt-1.5">Нийт оноо</div>
            </div>
            <div className="bg-surface px-5 py-4">
              <div className="font-display text-3xl font-bold leading-none">{SUBJECTS.length}</div>
              <div className="label mt-1.5">Хичээл</div>
            </div>
          </div>
        </div>

        <div className="mb-4 mt-10 flex items-baseline justify-between gap-4">
          <h2 className="h-section">Хичээлүүд</h2>
          <span className="text-[13px] font-semibold text-muted">{SUBJECTS.length} хичээл</span>
        </div>

        <div className="grid scroll-mt-24 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SUBJECTS.map((s, i) => (
            <Link
              key={s.key}
              href={`/subject/${s.key}`}
              className="card subject reveal p-4"
              style={{ '--i': i, '--c': s.hue } as CSSProperties}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="icon-tile grid h-12 w-12 place-items-center">
                  <SubjectIcon subject={s.key} />
                </span>
                <span className="go-chip pt-1" aria-hidden="true">
                  →
                </span>
              </span>
              <span className="mt-7 block font-display text-[15px] font-bold leading-tight">{s.label}</span>
              <span className="mt-1 block text-[12px] font-semibold text-muted">
                {COUNTS[s.key].count} асуулт · {COUNTS[s.key].points} оноо
              </span>
            </Link>
          ))}
        </div>

        <UserStats />
        <HistoryPanel />
      </div>
    </AuthGate>
  );
}