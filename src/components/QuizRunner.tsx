'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useReducer, useRef, useState } from 'react';
import ResultPanel from './ResultPanel';
import { LETTERS, loadSubjectQuestions, type Letter, type Question } from '@/lib/questions';
import { answeredCount, createQuiz, quizReducer, scoreOf, totalPoints, verdict } from '@/lib/quiz';
import { buildMockTest, mockDurationMinutes, randomMockSeed } from '@/lib/mock';
import type { Subject } from '@/lib/subjects';
import { useAuthState } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';
import { clearProgress, makeProgress, readProgress, restoreProgress, writeProgress, type QuizProgress } from '@/lib/progress';
import { pruneReviewQueue, readReviewQueue, recordReviewAnswer, reviewQuestions } from '@/lib/review';
import { useReviewQueue } from '@/lib/useReviewQueue';
import { buildPracticeSet, parsePracticeOptions, practiceQuery, practiceSummary } from '@/lib/practice';
import { changeBookmark } from '@/lib/bookmarks';
import { useBookmarks } from '@/lib/useBookmarks';
import { recordDailyAnswer } from '@/lib/daily-goal';
import { recordTopicAnswer } from '@/lib/topic-insights';

export default function QuizRunner({ subject, mode = 'practice' }: { subject: Subject; mode?: QuizProgress['mode'] }) {
  const searchParams = useSearchParams();
  const { user, ready } = useAuthState();
  const sb = getSupabase();
  // Mount the session only once auth is known, so a signed-in user's quiz
  // is not started as a guest and then thrown away.
  if (sb && !ready) {
    return <p role="status" className="text-[13px] text-muted">Ачаалж байна…</p>;
  }
  if (sb && !user) {
    return (
      <div className="card px-6 py-10 text-center">
        <p className="text-[15px] font-bold">Асуулт хийхийн тулд нэвтэрнэ үү.</p>
      </div>
    );
  }

  return <QuizSession key={`${user?.id ?? 'guest'}:${subject.key}:${mode}:${searchParams.toString()}`} subject={subject} mode={mode} user={user} />;
}

function QuizSession({ subject, mode, user }: { subject: Subject; mode: QuizProgress['mode']; user: User | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [state, dispatch] = useReducer(quizReducer, undefined, () => createQuiz([], 0));
  const [hint, setHint] = useState(false);
  const [savedText, setSavedText] = useState('');
  const [bookmarkError, setBookmarkError] = useState(false);
  const [dailyGoalError, setDailyGoalError] = useState(false);
  const [topicInsightError, setTopicInsightError] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [expired, setExpired] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [resumeMessage, setResumeMessage] = useState('');
  const [loadError, setLoadError] = useState(false);
  const [reviewStorageError, setReviewStorageError] = useState(false);
  // Mock exams: answers stay hidden until the end, then can be browsed with feedback.
  const [reviewingAnswers, setReviewingAnswers] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const bankRef = useRef<Question[]>([]);
  const savedRef = useRef(false);
  const mockRecordedRef = useRef(false);
  const deferred = mode === 'mock';
  const owner = user?.id ?? null;
  const { ids: bookmarks, ready: bookmarksReady } = useBookmarks(owner);
  const { queue, available: reviewAvailable } = useReviewQueue(owner);
  const reviewCount = queue[subject.key]?.length ?? 0;
  const targetedPractice = mode === 'practice' && searchParams.has('set');
  const practiceOptions = targetedPractice ? parsePracticeOptions(searchParams) : null;
  const practiceKey = practiceOptions ? practiceQuery(practiceOptions) : '';
  const invalidPractice = targetedPractice && !practiceOptions;
  const shouldResume = searchParams.get('resume') === '1' || !searchParams.has('q');
  const requestedResume = searchParams.get('resume') === '1';
  const examMinutes = mockDurationMinutes(searchParams.get('minutes'));

  // ?q=N opens the quiz at question N (read once, on first render).
  const startIndex = useRef<number | null>(null);
  if (startIndex.current === null) {
    const n = Number(searchParams?.get('q') ?? 1);
    startIndex.current = Number.isInteger(n) && n > 0 ? n - 1 : 0;
  }

  useEffect(() => { setHint(false); setConfirmFinish(false); }, [state.idx]);

  useEffect(() => {
    if (invalidPractice) return;
    let alive = true;
    loadSubjectQuestions(subject.key).then((list) => {
      if (!alive) return;
      bankRef.current = list;
      pruneReviewQueue(owner, subject.key, list);
      const freshList = mode === 'mock' ? buildMockTest(subject.key, list, randomMockSeed())
        : mode === 'review' ? reviewQuestions(list, readReviewQueue(owner).queue[subject.key] ?? [])
        : practiceOptions ? buildPracticeSet(list, practiceOptions) : list;
      const saved = shouldResume ? readProgress(owner, subject.key, mode) : null;
      const matchingSave = saved?.subject === subject.key && saved.mode === mode
        && (saved.practice ? practiceQuery(saved.practice) : '') === practiceKey ? saved : null;
      // Review sets and mock papers are drawn per run, so resume them from the saved ids.
      const resumeList = (mode === 'review' || mode === 'mock') && matchingSave?.questionIds
        ? reviewQuestions(list, matchingSave.questionIds) : freshList;
      const restored = matchingSave ? restoreProgress(matchingSave, resumeList) : null;
      if (restored && saved) {
        dispatch({ type: 'restore', state: restored });
        setDeadline(saved.deadline);
      } else {
        dispatch({ type: 'load', list: freshList, startIndex: startIndex.current ?? 0 });
        setDeadline(mode === 'mock' ? Date.now() + examMinutes * 60 * 1000 : null);
      }
      if (requestedResume && !restored) {
        setResumeMessage('Хадгалсан явцыг сэргээх боломжгүй тул шинээр эхэллээ.');
      }
      setReady(true);
    }).catch(() => {
      if (alive) setLoadError(true);
    });
    return () => {
      alive = false;
    };
  }, [subject.key, mode, owner, shouldResume, requestedResume, practiceKey, invalidPractice, examMinutes]);

  useEffect(() => {
    if (!ready || !state.list.length) return;
    const progress = makeProgress(subject.key, mode, state, deadline, undefined, practiceOptions ?? undefined, mode === 'mock' ? examMinutes : undefined);
    if (progress && !expired) writeProgress(owner, progress);
    else clearProgress(owner, subject.key, mode);
  }, [state, ready, deadline, expired, subject.key, mode, owner, practiceKey]);

  useEffect(() => {
    if (deadline === null || state.finished) return;
    function tick() {
      const remaining = Math.max(0, Math.ceil((deadline! - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (!remaining) setExpired(true);
    }
    tick();
    const id = setInterval(tick, 1000);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', tick);
    };
  }, [deadline, state.finished]);

  function retry() {
    setExpired(false);
    setDeadline(mode === 'mock' ? Date.now() + examMinutes * 60 * 1000 : null);
    setSavedText('');
    setResumeMessage('');
    setHint(false);
    setReviewingAnswers(false);
    setConfirmFinish(false);
    savedRef.current = false;
    mockRecordedRef.current = false;
    if (mode === 'review') {
      const remaining = readReviewQueue(owner).queue[subject.key] ?? [];
      dispatch({ type: 'load', list: reviewQuestions(bankRef.current, remaining) });
    } else if (mode === 'mock') {
      dispatch({ type: 'load', list: buildMockTest(subject.key, bankRef.current, randomMockSeed()) });
    } else dispatch({ type: 'reset' });
  }

  const list = state.list;
  const q = list[state.idx];
  const answer = state.answers[state.idx];
  const answered = answeredCount(state.answers);
  const reveal = deferred ? reviewingAnswers : !!answer;
  const locked = reveal || (deferred && (state.finished || expired));
  const correct = scoreOf(state.answers);
  const total = list.length;
  const maxPoints = totalPoints(list);
  const reviewWarning = reviewStorageError || !reviewAvailable
    ? 'Алдсан асуултын жагсаалтыг энэ хөтөч дээр хадгалж чадсангүй.' : undefined;

  function check() {
    if (state.finished || expired) return;
    if (!state.selected) {
      setHint(true);
      return;
    }
    if (state.answers[state.idx] || !q) return;
    setReviewStorageError(!recordReviewAnswer(owner, subject.key, q.id, state.selected === q.answer));
    setDailyGoalError(!recordDailyAnswer(owner, q.id, mode));
    setTopicInsightError(!recordTopicAnswer(owner, subject.key, q, state.selected === q.answer));
    dispatch({ type: 'check' });
  }

  function select(letter: Letter) {
    setHint(false);
    dispatch({ type: deferred ? 'choose' : 'select', letter });
  }

  // Leaving the last question ends the run, so ask first when questions are still open.
  function goNext() {
    if (reviewingAnswers) {
      if (state.idx < total - 1) dispatch({ type: 'next' });
      else setReviewingAnswers(false);
      return;
    }
    if (state.idx < total - 1) dispatch({ type: 'next' });
    else if (answered < total && !confirmFinish) setConfirmFinish(true);
    else finish();
  }

  function finish() {
    setConfirmFinish(false);
    dispatch({ type: 'next' });
  }

  function openAnswerReview() {
    setReviewingAnswers(true);
    dispatch({ type: 'restore', state: { ...state, idx: 0, selected: null } });
  }

  function toggleBookmark() {
    if (!q || !bookmarksReady) return;
    setBookmarkError(!changeBookmark(owner, q.id));
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.matches?.('input, textarea')) return;
      if (e.key === 'Enter' && el?.tagName === 'BUTTON') return; // let the focused button act
      if (!q || ((state.finished || expired) && !reviewingAnswers)) return;
      const k = e.key.toUpperCase() as Letter;
      if (LETTERS.includes(k) && q.options[k] && !locked) {
        select(k);
        e.preventDefault();
      } else if (e.key === 'Enter') {
        if (deferred || answer) goNext();
        else check();
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        // Never finish from the arrow key; the last question needs an explicit button press.
        if (state.idx < total - 1) dispatch({ type: 'next' });
        e.preventDefault();
      } else if (e.key === 'ArrowLeft') {
        dispatch({ type: 'prev' });
        e.preventDefault();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  // Mock answers are hidden during the exam, so they feed review, goals and insights only at the end.
  useEffect(() => {
    if (!deferred || (!state.finished && !expired) || mockRecordedRef.current) return;
    mockRecordedRef.current = true;
    let reviewOk = true, goalOk = true, topicOk = true;
    state.answers.forEach((a, i) => {
      const question = state.list[i];
      if (!a || !question) return;
      reviewOk = recordReviewAnswer(owner, subject.key, question.id, a.correct) && reviewOk;
      goalOk = recordDailyAnswer(owner, question.id, mode) && goalOk;
      topicOk = recordTopicAnswer(owner, subject.key, question, a.correct) && topicOk;
    });
    setReviewStorageError(!reviewOk);
    setDailyGoalError(!goalOk);
    setTopicInsightError(!topicOk);
  }, [state.finished, expired]);

  useEffect(() => {
    if ((!state.finished && !expired) || !total || savedRef.current) return;
    if (mode === 'review') {
      setSavedText(reviewStorageError ? 'Алдсан асуултын жагсаалтыг хадгалж чадсангүй.' : 'Алдсан асуултын жагсаалт шинэчлэгдлээ.');
      return;
    }
    const sb = getSupabase();
    if (!sb || !user) {
      setSavedText('Зочноор хийж байна. Нэвтэрвэл түүх хадгалагдана.');
      return;
    }
    savedRef.current = true;
    setSavedText('Түүхэнд хадгаж байна…');
    void (async () => {
      try {
        const { error } = await sb.from('attempts')
          .insert({
            user_id: user.id,
            subject: subject.key,
            label: subject.label,
            score: correct,
            total: maxPoints,
            answered,
            mode,
          });
        if (error) {
          console.error(error);
          setSavedText('Хадгалах үед алдаа гарлаа.');
          return;
        }
        setSavedText('Түүхэнд хадгалагдлаа.');
      } catch {
        setSavedText('Хадгалах үед алдаа гарлаа.');
      }
    })();
  }, [state.finished, expired, user?.id, mode, reviewStorageError]);

  if (loadError) {
    return <p role="alert" className="text-[14px] text-muted">Асуулт ачаалж чадсангүй. Хуудсыг дахин ачаална уу.</p>;
  }

  if (invalidPractice || (ready && practiceOptions && !list.length)) {
    return (
      <section className="card p-6 sm:p-8">
        <h1 className="h-section">{invalidPractice ? 'Дасгалын тохиргоо буруу байна' : 'Энэ сонголтод асуулт алга'}</h1>
        <p className="mt-3 text-[14px] text-muted">Хичээлийн хуудас руу буцаж дасгалаа эхлүүлнэ үү.</p>
        <Link href={`/subject/${subject.key}`} className="btn btn-primary mt-6">Хичээл рүү буцах →</Link>
      </section>
    );
  }

  if (ready && mode === 'review' && !list.length) {
    return (
      <section className="card p-6 sm:p-8">
        <h1 className="h-section">{reviewAvailable ? 'Давтах асуулт алга' : 'Хадгалсан асуултаа нээх боломжгүй байна'}</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          {reviewAvailable ? `${subject.label} хичээлийн буруу хариулсан асуултууд энд хадгалагдана.` : 'Энэ хөтөч дээр асуулт хадгалах боломжтой эсэхийг шалгана уу.'}
        </p>
        <Link href="/app" className="btn btn-primary mt-6">Хичээлүүд рүү →</Link>
      </section>
    );
  }

  if (!list.length) {
    return <p className="text-[13px] text-muted">Асуултуудыг ачаалж байна…</p>;
  }

  if (expired && !reviewingAnswers) {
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
        reviewHref={reviewCount ? `/review/${subject.key}` : undefined}
        reviewCount={reviewCount}
        reviewWarning={reviewWarning}
        dailyGoalWarning={dailyGoalError ? 'Өнөөдрийн явцыг хадгалж чадсангүй.' : undefined}
        topicInsightWarning={topicInsightError ? 'Сэдвийн ахицыг хадгалж чадсангүй.' : undefined}
        practiceLabel={practiceOptions ? practiceSummary(practiceOptions) : undefined}
        onRetry={retry}
        onReviewAnswers={deferred ? openAnswerReview : undefined}
        onHome={() => router.push('/app')}
      />
    );
  }

  if (state.finished && !reviewingAnswers) {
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
        reviewHref={mode !== 'review' && reviewCount ? `/review/${subject.key}` : undefined}
        reviewCount={reviewCount}
        reviewWarning={reviewWarning}
        dailyGoalWarning={dailyGoalError ? 'Өнөөдрийн явцыг хадгалж чадсангүй.' : undefined}
        topicInsightWarning={topicInsightError ? 'Сэдвийн ахицыг хадгалж чадсангүй.' : undefined}
        practiceLabel={practiceOptions ? practiceSummary(practiceOptions) : undefined}
        onRetry={mode !== 'review' || reviewCount > 0 ? retry : undefined}
        onReviewAnswers={deferred ? openAnswerReview : undefined}
        onHome={() => router.push('/app')}
      />
    );
  }

  return (
    <>
      {resumeMessage && <p role="status" className="mb-4 text-[13px] text-muted">{resumeMessage}</p>}
      {bookmarkError && <p role="status" className="mb-4 text-[13px] text-muted">Хадгалсан асуултын жагсаалтыг шинэчилж чадсангүй.</p>}
      {dailyGoalError && <p role="status" className="mb-4 text-[13px] text-muted">Өнөөдрийн явцыг хадгалж чадсангүй.</p>}
      {topicInsightError && <p role="status" className="mb-4 text-[13px] text-muted">Сэдвийн ахицыг хадгалж чадсангүй.</p>}
      {reviewStorageError && <p role="status" className="mb-4 text-[13px] text-muted">Алдсан асуултыг энэ хөтөч дээр хадгалж чадсангүй.</p>}
      {practiceOptions && (
        <div className="mb-6">
          <h1 className="h-section">Сэдвээр дасгал хийх</h1>
          <p className="mt-2 text-[14px] font-semibold">{practiceSummary(practiceOptions)}</p>
          <p className="mt-1 text-[13px] text-muted">
            {total < practiceOptions.count ? `Энэ шүүлтээр ${total} асуулт байна. Бүгдийг нь орууллаа.` : `${total} асуулт · Давталтгүй сонгосон`}
          </p>
        </div>
      )}
      {mode === 'review' && (
        <div className="mb-6">
          <h1 className="h-section">Алдсан асуултаа давтах</h1>
          <p className="mt-2 text-[13px] text-muted">Зөв хариулсан асуулт давтах жагсаалтаас хасагдана.</p>
        </div>
      )}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        {reviewingAnswers ? (
          <button type="button" onClick={() => setReviewingAnswers(false)} className="btn btn-ghost btn-sm">
            ← Дүн рүү буцах
          </button>
        ) : (
          <Link href={mode === 'review' ? '/app' : `/subject/${subject.key}`} className="btn btn-ghost btn-sm">
            ← Буцах
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <span className="label">{subject.label}</span>
          <Link href="/bookmarks" className="text-[12px] font-semibold text-muted hover:underline">Хадгалсан асуултууд ({bookmarks.length})</Link>
        </div>
      </div>

      <div className="mb-2 flex items-end justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-xl font-bold">
            {answered}/{total}
          </span>
          <span className="label">хариулсан</span>
        </div>
        {(!deferred || reviewingAnswers) && (
          <div className="text-[13px] font-semibold text-muted">
            Оноо: {correct} / {maxPoints}
          </div>
        )}
      </div>
      <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500"
          style={{ width: `${(answered / total) * 100}%` }}
        />
      </div>

      <div className="card p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span className="label">
            Асуулт {state.idx + 1} / {total}
          </span>
          <span className="rounded-full border border-line bg-paper px-2 py-0.5 text-[11px] font-bold text-ink">
            {q.points} оноо
          </span>
          {timeLeft !== null && !reviewingAnswers && (
            <span className="rounded-full border border-line bg-paper px-2 py-0.5 text-[11px] font-bold text-ink">
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </span>
          )}
          <button type="button" onClick={toggleBookmark} disabled={!bookmarksReady} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line text-[20px] hover:border-ink/30" aria-label={bookmarks.includes(q.id) ? 'Асуултыг хадгалснаас хасах' : 'Асуултыг хадгалах'} aria-pressed={bookmarks.includes(q.id)}>
            <span aria-hidden="true">{bookmarks.includes(q.id) ? '★' : '☆'}</span>
          </button>
          <span className="h-px flex-1 bg-line" />
          <span className="hidden text-[11px] font-semibold text-muted sm:block">A–E · Enter</span>
        </div>

        <h2 className="mb-6 whitespace-pre-wrap text-[1.05rem] font-bold leading-relaxed sm:text-[1.2rem] sm:leading-[1.6]">
          {q.question}
        </h2>

        {q.figure && (
          <div className="mx-auto mb-6 w-full max-w-[640px] rounded-xl border border-line bg-white p-2 sm:p-4">
            <img key={q.figure} src={q.figure} alt={q.figureAlt ?? `${q.topic ?? 'Асуулт'} — тайлбар зураг`} width={640} height={360} className="block h-auto w-full" decoding="async" />
          </div>
        )}

        <div className="space-y-2" role="radiogroup" aria-label="Хариултын сонголт">
          {LETTERS.map((L) => {
            const val = q.options[L];
            if (!val) return null;
            const chosen = answer?.chosen ?? state.selected;
            const cls = reveal
              ? L === q.answer
                ? ' is-correct'
                : L === answer?.chosen
                  ? ' is-wrong'
                  : ' is-dim'
              : L === chosen
                ? ' is-selected'
                : '';
            return (
              <button
                key={L}
                type="button"
                role="radio"
                aria-checked={L === chosen}
                disabled={locked}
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

        {reveal && (
          <div className={`feedback ${answer?.correct ? 'is-ok' : 'is-bad'}`} aria-live="polite">
            <div
              className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
                answer?.correct ? 'text-crayon-green' : 'text-crayon-red'
              }`}
            >
              {answer?.correct ? 'Зөв хариулт' : answer ? `Буруу · зөв нь ${q.answer}` : `Хариулаагүй · зөв нь ${q.answer}`}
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
          {!deferred && !answer && (
            <button type="button" onClick={check} className="btn btn-primary flex-1">
              Шалгах
            </button>
          )}
          <button
            type="button"
            onClick={goNext}
            className={`btn ${deferred && !reviewingAnswers ? 'btn-primary' : 'btn-ghost'}${deferred || answer ? ' flex-1' : ''}`}
          >
            {state.idx < total - 1 ? 'Дараах' : reviewingAnswers ? 'Дүн рүү буцах' : deferred ? 'Сорил дуусгах' : 'Дуусгах'}
            <span className="ml-1.5">→</span>
          </button>
        </div>

        {confirmFinish && (
          <div role="alertdialog" aria-label="Дуусгахыг баталгаажуулах" className="mt-4 rounded-xl border border-line bg-paper p-4">
            <p className="text-[14px] font-semibold">
              {total - answered} асуулт хариулаагүй байна. Дуусгах уу?
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" autoFocus onClick={() => setConfirmFinish(false)} className="btn btn-ghost btn-sm">
                Үргэлжлүүлэх
              </button>
              <button type="button" onClick={finish} className="btn btn-primary btn-sm">
                Дуусгах
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
