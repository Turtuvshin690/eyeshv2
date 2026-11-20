# Монгол ЭЕШ дасгал

Next.js (App Router) + TypeScript + Tailwind v4. Static export — no server needed.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # node:test self-checks
npm run typecheck
npm run build    # -> out/  (static site, deploy to any static host)
```

## Figures

Questions that cannot be answered from the text alone carry a diagram in
`public/figures/`, referenced by an optional `figure` field on the question
(`/figures/math-47.svg`). The quiz renders it between the question and the
options; the subject page marks those rows with a "Зурагтай" badge.

The diagrams are drawn here as SVG rather than lifted from the source PDFs:
the exam papers have figures, but they belong to the papers' own questions,
not to the practice bank. `scripts/add-points.mjs` leaves the `figure` field
alone.

## Points

Every question is worth 1–3 points, taken from the source material's `difficulty`
(easy → 1, medium → 2, hard → 3). Each subject has 100 questions worth 190 points.

`scripts/add-points.mjs` re-derives the points from the source banks and refuses to
write when a question stops matching its bank entry:

```bash
node scripts/add-points.mjs <path-to/final-balanced-banks.json> [--write]
```

## Study dashboard

`/app` is organized into three sections reached from a left sidebar (a drawer
on phones): Өнөөдрийн бэлтгэл, Хичээлүүд and Шалгалт. The prep section holds the
last unfinished session, topic insights needing practice, study shortcuts,
cloud stats and attempt history. The subjects section is the subject grid; the
exam section lists timed mock exams mirroring the real paper's question counts.
The workspace sidebar also holds the signed-in account, theme controls and
sign-out action. Deep links like `/app#subjects` open the matching section.
Bookmarks, missed questions and full topic insights have compact shortcuts;
their full views are at `/bookmarks`, `/review` and `/insights`. In guest mode,
`/` opens `/app`.

## Topic and difficulty practice

Each subject page offers topic, difficulty (easy/medium/hard or all), and 5/10/20
question choices. Topic labels come from the original practice bank; difficulty
uses the existing point mapping (1/2/3). The form shows the available count. If
fewer questions match than requested, the set contains every matching question
once. An empty selection cannot be started.

Practice sets use a seed in the URL, so question selection and order stay stable
on refresh. The continue prompt restores the same set, filters and checked answers.
Mistakes enter the existing missed-question review list. Full-subject practice and
mock exams retain their existing question selection. Topic metadata can be
reproduced with `node scripts/add-topics.mjs <final-balanced-banks.json> --write`;
the script validates all source matches before writing.

## Continue learning

The dashboard shows the most recent unfinished practice session, mock exam, or review saved
in this browser. Returning to the quiz restores checked answers, the current
question, and any selected answer. An explicit `?q=N` starts a fresh session at
that question; `?resume=1` requests the saved session. Each signed-in account and
guest use have separate local saves. Progress does not sync between devices.
Completed sessions clear the prompt. Mock exams keep their original deadline,
including time spent away. Corrupt saves and saves from changed question banks
are ignored.

## Missed-question review

Each newly checked wrong answer is added once to a subject's review list in this
browser. A correct answer removes that question; skipped questions stay unchanged.
The dashboard shows the total and links to each subject at `/review/[key]`.
Quiz results also link to that subject's missed questions. Review sessions use
the existing quiz interface and explanations, with no timer, and can be resumed
from the continue prompt. Retrying a review includes only the remaining questions.

Review lists are separate for each signed-in account and for guests. They do not
sync between devices, and older attempt history contains no question-level answers
to backfill. Review results stay local and are not added to the online exam history.
Removed questions are pruned when their subject is opened. Storage failures are
shown in the UI while quizzes remain usable.

## Bookmarks

The star button in practice, mock exams and review saves a question to the
`/bookmarks` collection. The dashboard and quiz navigation link to the collection,
where questions are grouped by subject and can be searched, opened at their
original question number, or removed individually.

Bookmarks stay in this browser, separately for each account and for guests. Old
device-wide stars from the original `bookmarks` key are imported once into the
first active profile; the old key is removed only after the copy succeeds.
Storage errors preserve saved questions and are shown in the UI. Missing questions
remain removable. Only subjects with saved questions are loaded by the collection.

## Daily goals

The dashboard offers daily targets of 5, 10 or 20 questions (default: 10).
Checking an answer in practice or missed-question review counts that question
once for the day, whether correct or wrong. Rechecking it, retrying it in a
different mode, opening it, or skipping it adds no extra count. Mock exams do not
contribute. Existing attempt history is not backfilled.

Days follow `Asia/Ulaanbaatar`, independently of the device's display time zone.
The dashboard resets its count at midnight, and refreshes on focus, visibility
changes, or updates from another tab. The chosen target persists across days;
changing it never clears today's progress. Goals and counts stay on this device,
separately for each signed-in account and for guests. Failed writes are shown
without claiming progress was saved.

## Streaks

Every day with at least one newly checked practice or review answer extends the
streak by one; the first active day starts it at one. Mock exams, repeat
answers and rechecks do not change it. A full day without activity shows the
streak as zero, but the best streak is kept. Days follow `Asia/Ulaanbaatar`.
The streak shows next to the daily prep heading, with the best value
as its tooltip. It stays on this device, separately for each signed-in account
and for guests, and does not sync between devices. Failed writes keep the
previous streak.

## Topic insights

The dashboard groups newly checked answers by subject and topic. It uses the
latest checked result for each distinct question within the last 30 days;
repeating one question updates that result without increasing the sample size.
Practice, mock exams and review contribute. Opening, skipping or restoring an
answer does not create evidence, and old attempt history is not backfilled.

A topic needs at least three distinct checked questions before classification.
Below that, it shows insufficient practice and factual question/correct counts
without a percentage. With enough evidence, fewer than 70% correct latest answers
triggers a practice recommendation. These are practice results, not official exam
scores or estimates of ability. Sparse topics can remain insufficient even after
repeated practice of their few available questions.

Topics needing practice appear first, with a subject filter and a button that
starts a five-question topic set (or all available matches when fewer exist).
The full insights page initially shows six topics and can expand the list. The
dashboard shows up to three topics that need practice. Evidence stays
on this device, separately for accounts and guests; storage failures are reported.

## Second section practice

`/fill/[key]` covers the second section of the 2026 papers for Biology, Chemistry,
Geography, Math and Physics — the tasks where letters are replaced by single
digits (`a=1, b=5`). The page shows the original exam sheet (rendered from the
source PDF) next to an input for each boxed letter, with variant A–D and task
2.1–2.4 tabs. Checking a task grades every letter that has a key and reveals
the correct digit for wrong answers. Keys were solved from the papers, not
published official answers, so a task with no verified key reports that instead
of inventing a score. No timer or saved progress; this is separate from the
multiple-choice quiz and mock exams.

## Env

Copy `.env.example` to `.env.local` and fill in the Supabase anon key
(Project Settings → API). Both values are public; row level security protects the data.
Without them the app still runs, but sign-in and attempt history are disabled.

`supabase.sql` holds the `attempts` table + RLS policies. Run it once in the SQL editor.

Google sign-in uses Supabase OAuth: enable the Google provider (Authentication →
Providers) with a Google Cloud OAuth client, and add the site origin as a
redirect URL in both Supabase and Google Cloud Console.

## Layout

```
src/app/          routes: / , /subject/[key] , /quiz/[key]
src/components/   header, auth modal, quiz runner, result panel, history
src/lib/          subjects, questions loader, quiz state machine, supabase client
src/data/         one JSON file per subject (100 questions each, with points)
public/           logo.png, figures/*.svg
scripts/          add-points.mjs — re-derive points from the source banks
tests/            self-checks for the quiz state machine and the data
```
