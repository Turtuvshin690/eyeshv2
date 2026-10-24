'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useReducer, useRef, useState } from 'react';
import ResultPanel from './ResultPanel';
import { LETTERS, loadSubjectQuestions, type Letter } from '@/lib/questions';
import { answeredCount, createQuiz, quizReducer, scoreOf, totalPoints, verdict } from '@/lib/quiz';
import { buildMockTest } from '@/lib/mock';
import type { Subject } from '@/lib/subjects';
import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';

export default function QuizRunner({ subject, mode = 'practice' }: { subject: Subject; mode?: 'practice' | 'mock' }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useAuth();
  const sb = getSupabase();
  if (sb && !user) {
    return (
      <div className="card px-6 py-10 text-center">
        <p className="text-[15px] font-bold">Асуулт хийхийн тулд нэвтэрнэ үү.</p>
      </div>
    );
  }

  const [state, dispatch] = useReducer(quizReducer, undefined, () => createQuiz([], 0));
  const [hint, setHint] = useState(false);
  const [savedText, setSavedText] = useState('');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [expired, setExpired] = useState(false);
  const savedRef = useRef(false);

  // ?q=N opens the quiz at question N (read once, on first render).
  const startIndex = useRef<number | null>(null);
  if (startIndex.current === null) {
    const n = Number(searchParams?.get('q') ?? 1);
    startIndex.current = Number.isFinite(n) && n > 0 ? n - 1 : 0;
  }

  useEffect(() => {
    let alive = true;
    loadSubjectQuestions(subject.key).then((list) => {
      if (!alive) return;
      const finalList = mode === 'mock' ? buildMockTest(subject.key, list) : list;
      dispatch({ type: 'load', list: finalList, startIndex: startIndex.current ?? 0 });
      if (mode === 'mock') setTimeLeft(60 * 60);
    });
    return () => {
      alive = false;
    };
  }, [subject.key]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('bookmarks');
      if (raw) setBookmarks(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    if (timeLeft === null || expired) return;
    if (timeLeft <= 0) { setExpired(true); return; }
    const id = setInterval(() => setTimeLeft((t) => (t !== null ? t - 1 : t)), 1000);
    return () => clearInterval(id);
  }, [timeLeft, expired]);

  const list = state.list;
  const q = list[state.idx];
  const answer = state.answers[state.idx];
  const answered = answeredCount(state.answers);
  const correct = scoreOf(state.answers);
  const total = list.length;
  const maxPoints = totalPoints(list);

  function check() {
    if (!state.selected) {
      setHint(true);
      return;
    }
    dispatch({ type: 'check' });
  }

  function select(letter: Letter) {
    setHint(false);
    dispatch({ type: 'select', letter });
  }

  function toggleBookmark() {
    if (!q) return;
    setBookmarks((prev) => {
      const next = prev.includes(q.id) ? prev.filter((id) => id !== q.id) : [...prev, q.id];
      try { localStorage.setItem('bookmarks', JSON.stringify(next)); } catch {}
      return next;
    });
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.matches?.('input, textarea')) return;
      if (e.key === 'Enter' && el?.tagName === 'BUTTON') return; // let the focused button act
      if (!q) return;
      const k = e.key.toUpperCase() as Letter;
      if (LETTERS.includes(k) && q.options[k] && !answer) {
        select(k);
        e.preventDefault();
      } else if (e.key === 'Enter') {
        if (answer) dispatch({ type: 'next' });
        else check();
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        dispatch({ type: 'next' });
        e.preventDefault();
      } else if (e.key === 'ArrowLeft') {
        dispatch({ type: 'prev' });
        e.preventDefault();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (!state.finished || !total || savedRef.current) return;
    const sb = getSupabase();
    if (!sb || !user) {
      setSavedText('Зочноор хийж байна. Нэвтэрвэл түүх хадгалагдана.');
      return;
    }
    savedRef.current = true;
    setSavedText('Түүхэнд хадгаж байна…');
    sb.from('attempts')
      .insert({
        user_id: user.id,
        subject: subject.key,
        label: subject.label,
        score: correct,
        total: maxPoints,
        answered,
        mode,
      })
      .then(({ error }) => {
        if (error) {
          console.error(error);
          setSavedText('Хадгалах үед алдаа гарлаа.');
          return;
        }
        setSavedText('Түүхэнд хадгалагдлаа.');
      });
  }, [state.finished, user?.id, mode]);

  if (!list.length) {
    return <p className="text-[13px] text-muted">Асуултуудыг ачаалж байна…</p>;
  }

  if (expired) {
    return (
      <ResultPanel
        score={correct}
        maxPoints={maxPoints}
        answered={answered}
        count={total}
        label={subject.label}
        message="Хугацаа дууслаа."
        savedText={savedText}
        mode={mode}
        onRetry={() => { setExpired(false); setTimeLeft(mode === 'mock' ? 60 * 60 : null); savedRef.current = false; dispatch({ type: 'reset' }); }}
        onHome={() => router.push('/app')}
      />
    );
  }

  if (state.finished) {
    return (
      <ResultPanel
        score={correct}
        maxPoints={maxPoints}
        answered={answered}
        count={total}
        label={subject.label}
        message={verdict(maxPoints ? Math.round((correct / maxPoints) * 100) : 0)}
        savedText={savedText}
        mode={mode}
        onRetry={() => {
          savedRef.current = false;
          dispatch({ type: 'reset' });
        }}
        onHome={() => router.push('/app')}
      />
    );
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link href={`/subject/${subject.key}`} className="btn btn-ghost btn-sm">
          ← Буцах
        </Link>
        <div className="label">{subject.label}</div>
      </div>

      <div className="mb-2 flex items-end justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-xl font-bold">
            {answered}/{total}
          </span>
          <span className="label">хариулсан</span>
        </div>
        <div className="text-[13px] font-semibold text-muted">
          Оноо: {correct} / {maxPoints}
        </div>
      </div>
      <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500"
          style={{ width: `${(answered / total) * 100}%` }}
        />
      </div>

      <div className="card p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <span className="label">
            Асуулт {state.idx + 1} / {total}
          </span>
          <span className="rounded-full border border-line bg-paper px-2 py-0.5 text-[11px] font-bold text-ink">
            {q.points} оноо
          </span>
          {timeLeft !== null && (
            <span className="rounded-full border border-line bg-paper px-2 py-0.5 text-[11px] font-bold text-ink">
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </span>
          )}
          <button type="button" onClick={toggleBookmark} className="text-[16px]" aria-label="Bookmark">
            {bookmarks.includes(q.id) ? '★' : '☆'}
          </button>
          <span className="h-px flex-1 bg-line" />
          <span className="hidden text-[11px] font-semibold text-muted sm:block">A–E · Enter</span>
        </div>

        <h2 className="mb-6 whitespace-pre-wrap text-[1.05rem] font-bold leading-relaxed sm:text-[1.2rem] sm:leading-[1.6]">
          {q.question}
        </h2>

        {q.figure && (
          <div className="mx-auto mb-6 max-w-[460px] overflow-hidden rounded-xl border border-line bg-white p-2">
            <img src={q.figure} alt="" className="h-auto w-full" loading="lazy" decoding="async" />
          </div>
        )}

        <div className="space-y-2" role="radiogroup" aria-label="Хариултын сонголт">
          {LETTERS.map((L) => {
            const val = q.options[L];
            if (!val) return null;
            const cls = answer
              ? L === q.answer
                ? ' is-correct'
                : L === answer.chosen
                  ? ' is-wrong'
                  : ' is-dim'
              : L === state.selected
                ? ' is-selected'
                : '';
            return (
              <button
                key={L}
                type="button"
                role="radio"
                aria-checked={answer ? L === answer.chosen : L === state.selected}
                disabled={!!answer}
                onClick={() => select(L)}
                className={`opt flex w-full items-start gap-3.5 p-3.5 text-left${cls}`}
              >
                <span className="badge">{L}</span>
                <span className="flex-1 pt-0.5 text-[14px] leading-relaxed sm:text-[15px]">{val}</span>
              </button>
            );
          })}
        </div>

        {hint && !answer && <p className="mt-4 text-[13px] font-semibold text-crayon-orange">Хариултаа сонгоно уу.</p>}

        {answer && (
          <div className={`feedback ${answer.correct ? 'is-ok' : 'is-bad'}`} aria-live="polite">
            <div
              className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
                answer.correct ? 'text-crayon-green' : 'text-crayon-red'
              }`}
            >
              {answer.correct ? 'Зөв хариулт' : `Буруу · зөв нь ${q.answer}`}
            </div>
            {q.explanation && (
              <div className="mt-2 whitespace-pre-wrap text-[13.5px] leading-relaxed text-ink/70">{q.explanation}</div>
            )}
          </div>
        )}

        <div className="mt-7 flex items-center gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: 'prev' })}
            disabled={state.idx === 0}
            className="btn btn-ghost"
          >
            ←<span className="hidden sm:ml-1.5 sm:inline">Өмнөх</span>
          </button>
          {!answer && (
            <button type="button" onClick={check} className="btn btn-primary flex-1">
              Шалгах
            </button>
          )}
          <button
            type="button"
            onClick={() => dispatch({ type: 'next' })}
            className={`btn btn-ghost${answer ? ' flex-1' : ''}`}
          >
            {state.idx === total - 1 ? 'Дуусгах' : 'Дараах'}
            <span className="ml-1.5">→</span>
          </button>
        </div>
      </div>
    </>
  );
}
