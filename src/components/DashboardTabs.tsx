'use client';

import { useEffect, useState, type ReactNode } from 'react';

const SECTIONS = [
  { id: 'goal', label: 'Өдрийн зорилго', icon: <path d="M10 3.5a6.5 6.5 0 1 0 6.5 6.5M10 6.5a3.5 3.5 0 1 0 3.5 3.5M10 10h.01" /> },
  { id: 'subjects', label: 'Хичээлүүд', icon: <path d="M4 5.5a2 2 0 0 1 2-2h10v13H6a2 2 0 0 0-2 2v-13zM6 3.5v11" /> },
  { id: 'mock', label: 'Шалгалт', icon: <path d="M6 3.5h8l2 2v11H6a2 2 0 0 1-2-2v-11h2zM8 8h6M8 11h6M8 14h4" /> },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

/** Left sidebar (top tab row on phones) switching between the dashboard sections. */
export default function DashboardTabs({ sections }: { sections: Record<SectionId, ReactNode> }) {
  const [active, setActive] = useState<SectionId>('goal');

  // Existing deep links like /app#subjects open that section directly.
  useEffect(() => {
    const hash = window.location.hash.slice(1) as SectionId;
    if (SECTIONS.some((s) => s.id === hash)) setActive(hash);
  }, []);

  return (
    <div className="lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-8">
      <nav aria-label="Нүүр хэсгүүд" className="mb-4 flex gap-2 overflow-x-auto pb-1 lg:sticky lg:top-[4.75rem] lg:mb-0 lg:block lg:self-start lg:overflow-visible lg:pb-0">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActive(s.id)}
            aria-current={active === s.id}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2.5 text-left text-[13px] font-bold transition-colors duration-200 lg:w-full ${
              active === s.id ? 'border-ink bg-surface text-ink' : 'border-transparent text-muted hover:border-line hover:text-ink'
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
              {s.icon}
            </svg>
            {s.label}
          </button>
        ))}
      </nav>
      <div className="min-w-0">
        {SECTIONS.map((s) => (
          <div key={s.id} id={s.id} className={active === s.id ? 'fade-in' : 'hidden'} aria-hidden={active !== s.id}>
            {sections[s.id]}
          </div>
        ))}
      </div>
    </div>
  );
}
