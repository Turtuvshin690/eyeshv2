# Design review → plan

Goal: remove the "template" residue from the UI without touching the concept
(the paper-and-crayon system works) or the data.

## What I measured

Rendered the static export in Chromium (Playwright) at 1280 / 768 / 390 px,
light + dark, and read back real computed styles and box geometry.

- No horizontal overflow at any breakpoint (390 / 768 / 1280).
- Type sizes actually used: **46.4 / 19 / 15 / 14 / 13 / 12 / 11 / 10 px**
- Measured font coverage: Comfortaa ships `unicode-range: U+0460-052F`, so the
  display face really does render the Cyrillic headings (no silent fallback).
- Contrast: muted `#6b6357` on paper `#faf6eb` = **5.5:1**; dark theme
  `#a0988a` on `#12110f` = **6.6:1**. Both pass AA.
- Quiz vertical rhythm: question `y=305`, first option `y=810` — **505 px of
  scroll** between the question and option A, because the figure renders at
  the full 702 px container width.

## Verdict

The **system** is genuinely designed, not vibe coded:

- every colour is a CSS variable with a light/dark pair
- one radius scale (16 / 12 / 11), one border system (1 px surfaces, 1.5 px
  controls), one easing curve
- palette is cream + ink + amber, with six crayon hues that do exactly one job
  (subject identity). No purple gradients, no glassmorphism, no emoji, no
  decorative shadows
- the paper tone, 22 px dot grid, and hand-drawn subject icons are a motif
  carried consistently across all three routes

The **compositions** still have four template-shaped spots. That is the gap.

---

## Phase 1 — Replace the type staircase with a real scale  *(biggest win)*

Today: `text-[46.4px] / [19px] / [15px] / [14px] / [13px] / [12px] / [11px] /
[10px]` — eight sizes, four of them inside 1 px of each other. That is the
single most "generated" thing left in the codebase.

Define five steps in `@theme` and use them everywhere:

| token | size | use |
|---|---|---|
| `text-display` | clamp(1.9rem…2.9rem) | home H1 only |
| `text-xl` | 24 px | quiz question |
| `text-lg` | 19 px | section headings |
| `text-base` | 15 px | body, options |
| `text-sm` | 13 px | secondary |
| `text-xs` | 11 px | labels, badges |

Remap every `text-[Npx]` across `layout.tsx`, `page.tsx`, `Header.tsx`,
`AuthModal.tsx`, `HistoryPanel.tsx`, `QuizRunner.tsx`, `ResultPanel.tsx`,
`subject/[key]/page.tsx`. The `.h-display` / `.h-section` / `.label` classes
collapse into the same scale.

## Phase 2 — Fix the quiz hierarchy and the scroll  *(functional)*

- question text 19.2 px → **24 px**, so it dominates the 15 px options
- figure capped at **~460 px wide and centred** → question + figure + option A
  fit in one 900 px viewport instead of 505 px apart
- unify the two counters on one line. Today it reads
  `0/100 хариулсан` … `Оноо: 0 / 190` — questions and points side by side with
  no units. Make it `Асуулт 30/100` + `Оноо 0/190`, and label the progress
  bar by what it tracks.

## Phase 3 — Rebuild the subject tile  *(kills the most generic element)*

Current tile: icon in a rounded square top-left, chevron top-right, label
bottom-left, 28 px of dead space between icon and label. That is the
AI-dashboard default.

Replace with the site's own language — a **paper index card with a crayon
swatch**:

- a 6 px crayon-coloured bar (the subject's hue) across the top of the card
- the subject name on the swatch, meta line beneath
- the icon becomes a small monochrome mark, not a coloured rounded square
- the chevron moves inline with the meta line, not floating top-right

## Phase 4 — Micro-fixes

- header subtitle `10px` → `11px` (persistent element, currently below any
  comfortable reading size)
- `Зурагтай` badge `10px` → `11px`
- subject page H1 `46.4px` → `34px`: it is a page title, not the site hero
- stat block: keep the hairline grid but drop it to two figures
  (1000 асуулт / 1900 оноо) and move "10 хичээл" into the header, which
  already says it — currently it is stated twice

---

## Order and risk

| phase | files | risk |
|---|---|---|
| 1 type scale | globals.css + 8 components | low — class renames only |
| 2 quiz | QuizRunner.tsx | low |
| 3 tiles | page.tsx | medium — the grid is the home page's main composition |
| 4 micro | Header, subject page, ResultPanel | trivial |

Each phase is independently shippable and verifiable with
`npm test && npm run typecheck && npm run build`.

## Not doing

- No new colour, no new font, no gradient/shadow pass. The palette is right.
- No page-level redesign. The routes, spacing rhythm and hierarchy are sound.
- No change to the figures or the data.
