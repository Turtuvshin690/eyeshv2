<div align="center">

# ✅ YESH — Монгол ЭЕШ дасгал

**10 subjects · 1,832 questions · 4 exam variants · zero backend required**

A fast, offline-friendly practice app for the Mongolian national entrance exam.
Built as a static site — deploy the `out/` folder anywhere.

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Tests](https://img.shields.io/badge/tests-52%20passing-2EA44F)](#checks)
[![Static export](https://img.shields.io/badge/deploy-static%20HTML-2EA44F)](#deploy)

[Quick start](#quick-start) · [Features](#features) · [Project map](#project-map) · [Setup](#setup) · [Deploy](#deploy)

</div>

---

## ⚡ Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

That's it. Without Supabase environment variables the whole question bank is open
to everyone. Once Supabase is configured, students must sign in to practise.

## 🎯 What's inside

| | Feature | What it does |
|---|---|---|
| 📚 | **Full question bank** | 1,832 questions × 10 subjects, 1–3 points each, from the 2026 papers (variants A–D). |
| ⏱ | **Mock exams** | Timed runs (60/90/120 min) with the real paper's question counts and difficulty mix. Deadlines survive a refresh. |
| 🧭 | **Targeted practice** | Filter by topic and difficulty, choose 5/10/20 questions. Seeds in the URL keep a set stable across reloads. |
| ✅ | **Second section** | `/fill/[key]` covers the digit-fill tasks (`a=1, b=5`) in Biology, Chemistry, Geography, Math and Physics — all four variants, with the original exam page shown alongside the inputs. |
| 🔖 | **Bookmarks** | Star any question; search, open and remove saved questions in `/bookmarks`. |
| 🔁 | **Missed-question review** | Wrong answers enter a per-subject review queue; a correct answer clears them. Sessions resume. |
| 📊 | **Topic insights** | 30-day evidence by subject/topic, with practice recommendations below 70% accuracy. |
| 🔥 | **Daily goals & streaks** | 5/10/20 question targets and activity streaks using `Asia/Ulaanbaatar` days. |
| 🌙 | **Light / dark mode** | Polished theme switch in the header and dashboard, remembered across visits. |
| 👤 | **Accounts** | Supabase email/Google sign-in and online attempt history with row-level security. When Supabase is configured, practice requires sign-in. |

Progress, bookmarks, review lists, goals and insights are stored **per browser and per account**.
They do not sync between devices.

## ✅ Second-section practice

The second section of the exam asks students to replace letters with single digits.
`/fill/[key]` shows the source exam page (rendered from the PDF, diagrams included)
next to one input per boxed letter. Variant A–D and task 2.1–2.4 tabs switch sets;
checking grades every letter that has a key and reveals the correct digit for wrong answers.

Answer keys were solved from the papers, not copied from official answer sheets.
The least certain slots are documented in [`src/data/fill/NOTES.md`](src/data/fill/NOTES.md).

## 🗺 Project map

```
src/app/          routes: /, /app, /subject/[key], /quiz/[key], /mock/[key],
                  /fill/[key], /review, /bookmarks, /insights
src/components/   header, theme switch, quiz runner, result panel, dashboard,
                  bookmarks, review, insights, second-section runner
src/lib/          question loaders, quiz state machine, practice sets, mock exams,
                  progress, review, bookmarks, goals, streaks, Supabase client
src/data/         questions/<subject>.json (144–224 per subject), fill/<subject>.json (80 tasks total)
public/           logo, figures/*.svg, fill/*.jpg (source exam pages)
scripts/          add-points.mjs, add-topics.mjs, build-question-figures.mjs
tests/            node:test self-checks for the state machine, storage and data
out/              generated static site (gitignore'd)
```

## 🔧 Setup

Copy `.env.example` to `.env.local` and fill in the Supabase URL and anon key
(Project Settings → API). Both are public values; row-level security protects the data.
Without them the app still runs with every page open, but sign-in and attempt history are disabled.
With them, the dashboard, subject pages, quizzes, bookmarks, review and insights require sign-in.

Run [`supabase.sql`](supabase.sql) once in the SQL editor to create the `attempts`
table and its policies. For Google sign-in, enable the provider in Supabase
(Authentication → Providers), add a Google Cloud OAuth client, and register the
site origin as a redirect URL in both Supabase and Google Cloud Console.

## 🧪 Checks

```bash
npm test           # 52 self-checks
npm run typecheck  # tsc --noEmit
npm run build      # static export -> out/
```

## 📦 Deploy

`npm run build` produces a plain static site in `out/`. Upload that folder to any
static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages, Nginx, …). No server
or runtime environment variables are needed unless you enable Supabase. Locally,
`npm run preview` serves the built site.

## 📝 Data notes

- **Points** come from the source material's difficulty: easy → 1, medium → 2, hard → 3.
- `node scripts/add-points.mjs <final-balanced-banks.json> [--write]` re-derives points and
  refuses to write when a question no longer matches its bank entry.
- `node scripts/add-topics.mjs <final-balanced-banks.json> --write` rebuilds topic metadata
  with the same validation.
- Questions that need a diagram reference `figure` (e.g. `/figures/biology-a1.png`). The
  figures are redrawn for this bank rather than lifted from the exam PDFs; the subject page
  marks those rows with a **Зурагтай** badge.
