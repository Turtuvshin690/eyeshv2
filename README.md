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

## Env

Copy `.env.example` to `.env.local` and fill in the Supabase anon key
(Project Settings → API). Both values are public; row level security protects the data.
Without them the app still runs, but sign-in and attempt history are disabled.

`supabase.sql` holds the `attempts` table + RLS policies. Run it once in the SQL editor.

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
