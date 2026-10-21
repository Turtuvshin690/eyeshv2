'use client';

import Link from 'next/link';
import { useState } from 'react';
import AuthModal from './AuthModal';
import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';

export default function Header() {
  const user = useAuth();
  const [authOpen, setAuthOpen] = useState(false);

  function toggleTheme() {
    const root = document.documentElement;
    const dark = !root.classList.contains('dark');
    root.classList.toggle('dark', dark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#12110f' : '#faf6eb');
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch {}
  }

  async function toggleAuth() {
    if (user) {
      await getSupabase()?.auth.signOut();
      return;
    }
    setAuthOpen(true);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg text-left">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-crayon-yellow font-display text-[13px] font-bold text-[#1b1916]">
              E
            </span>
            <span className="leading-tight">
              <span className="block font-display text-[13px] font-bold tracking-tight">Монгол ЭЕШ дасгал</span>
              <span className="mt-0.5 hidden text-[10px] font-semibold text-muted sm:block">10 хичээл · 1000 асуулт</span>
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <span className="hidden max-w-[9rem] truncate pr-1 text-[12px] font-semibold text-muted sm:inline">
              {user ? user.email || 'Хэрэглэгч' : 'Зочин'}
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Харанхуй горим"
              className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface text-ink transition-colors duration-200 hover:border-ink/30"
            >
              <svg className="dark:hidden" width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16.5 12.5A7 7 0 1 1 7.5 3.5a5.5 5.5 0 0 0 9 9Z" />
              </svg>
              <svg className="hidden dark:block" width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <circle cx="10" cy="10" r="3.6" />
                <path d="M10 2v1.8M10 16.2V18M2 10h1.8M16.2 10H18M4.3 4.3l1.3 1.3M14.4 14.4l1.3 1.3M15.7 4.3l-1.3 1.3M5.6 14.4l-1.3 1.3" />
              </svg>
            </button>
            <button type="button" onClick={toggleAuth} className="btn btn-primary btn-sm">
              {user ? 'Гарах' : 'Нэвтрэх'}
            </button>
          </div>
        </div>
      </header>

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  );
}
