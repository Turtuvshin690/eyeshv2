'use client';

import { useEffect, useState } from 'react';
import { getSupabase } from '@/lib/supabase';

const AUTH_ERRORS: Record<string, string> = {
  'Invalid login credentials': 'Имэйл эсвэл нууц үг буруу.',
  'User already registered': 'Энэ имэйл бүртгэлтэй байна.',
  'Password should be at least 6 characters': 'Нууц үг дор хаяж 6 тэмдэгт байх ёстой.',
  'Password is too short': 'Нууц үг дор хаяж 6 тэмдэгт байх ёстой.',
  'Unable to validate email address: invalid format': 'Имэйл хаяг буруу байна.',
  'Email not confirmed': 'Имэйлээ баталгаажуулаагүй байна. Ирсэн холбоосоор нэвтэрнэ үү.',
  rate: 'Хэт олон оролдлого. Түр хүлээгээд дахин оролдоно уу.',
  confirm: 'Имэйл рүү илгээсэн холбоосоор бүртгэлээ баталгаажуулна уу.',
};

export default function AuthModal({ onClose }: { onClose: () => void }) {
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) {
      setError('Supabase тохиргоо олдсонгүй.');
      return;
    }
    const form = new FormData(e.currentTarget);
    const email = form.get('email') as string;
    const pass = form.get('password') as string;
    setError('');
    setBusy(true);
    try {
      if (isSignup) {
        const { data, error: err } = await sb.auth.signUp({ email: email.trim(), password: pass });
        if (err) throw err;
        if (!data.session) {
          setError(AUTH_ERRORS.confirm);
          return;
        }
      } else {
        const { error: err } = await sb.auth.signInWithPassword({ email: email.trim(), password: pass });
        if (err) throw err;
      }
      onClose();
    } catch (err) {
      const e2 = err as { status?: number; message?: string };
      setError(e2.status === 429 ? AUTH_ERRORS.rate : AUTH_ERRORS[e2.message ?? ''] || e2.message || 'Алдаа гарлаа.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="authTitle"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card w-full max-w-sm">
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="label">Хэрэглэгч</p>
              <h3 id="authTitle" className="mt-1.5 font-display text-lg font-bold tracking-tight">
                {isSignup ? 'Бүртгүүлэх' : 'Нэвтрэх'}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Хаах"
              className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted transition-colors duration-200 hover:border-ink/30 hover:text-ink"
            >
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
              </svg>
            </button>
          </div>

          <p className="mt-3 text-[12px] leading-relaxed text-muted">Нэвтэрвэл оролдлогын түүх хадгалагдана.</p>

          <form onSubmit={submit} className="mt-5 space-y-3">
            <label className="block">
              <span className="label mb-1.5 block">Имэйл</span>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="ta@example.com"
                className="w-full rounded-[10px] border border-line bg-surface px-3.5 py-3 text-base text-ink outline-none transition-colors duration-200 placeholder:text-muted/50 focus:border-ink"
              />
            </label>
            <label className="block">
              <span className="label mb-1.5 block">Нууц үг</span>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                placeholder="••••••"
                className="w-full rounded-[10px] border border-line bg-surface px-3.5 py-3 text-sm text-ink outline-none transition-colors duration-200 placeholder:text-muted/50 focus:border-ink"
              />
            </label>
            <button type="submit" disabled={busy} className="btn btn-primary mt-1 w-full">
              {busy ? 'Түр хүлээнэ үү…' : isSignup ? 'Бүртгүүлэх' : 'Нэвтрэх'}
            </button>
          </form>

          <div className="mt-4">
            <button
              type="button"
              onClick={() => {
                setIsSignup((v) => !v);
                setError('');
              }}
              className="text-[12px] font-bold text-ink underline underline-offset-4 decoration-line hover:decoration-ink"
            >
              {isSignup ? 'Нэвтрэх рүү буцах' : 'Бүртгэл үүсгэх'}
            </button>
          </div>

          {error && <div className="mt-3 text-[12px] font-semibold text-crayon-red">{error}</div>}
        </div>
      </div>
    </div>
  );
}
