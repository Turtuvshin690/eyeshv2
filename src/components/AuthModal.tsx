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
      window.location.assign('/app#goal');
    } catch (err) {
      const e2 = err as { status?: number; message?: string };
      setError(e2.status === 429 ? AUTH_ERRORS.rate : AUTH_ERRORS[e2.message ?? ''] || e2.message || 'Алдаа гарлаа.');
    } finally {
      setBusy(false);
    }
  }

  async function signInGoogle() {
    const sb = getSupabase();
    if (!sb) {
      setError('Supabase тохиргоо олдсонгүй.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const { error: err } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/app` },
      });
      if (err) {
        setError(err.message || 'Алдаа гарлаа.');
        setBusy(false);
      }
    } catch {
      setError('Алдаа гарлаа.');
      setBusy(false);
    }
    // On success the browser navigates to Google; this page is left as-is.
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

          <div className="mt-4 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[12px] font-bold uppercase tracking-wide text-muted">эсвэл</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <button type="button" onClick={signInGoogle} disabled={busy} className="btn mt-4 w-full">
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.4 17.7 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
              <path fill="#FBBC05" d="M10.4 28.7a14.4 14.4 0 0 1 0-9.4l-7.8-6.1a24 24 0 0 0 0 21.6l7.8-6.1z" />
              <path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.4-5.5l-7.5-5.8c-2.1 1.4-4.8 2.3-7.9 2.3-6.3 0-11.7-3.9-13.6-9.3l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
            </svg>
            Google-оор нэвтрэх
          </button>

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
