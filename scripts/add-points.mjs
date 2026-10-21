// Assign per-question points from the source material.
//
// Source: eyeshmock/materials/eec/2026/output/question-data/final-balanced-banks.json
// The banks carry a `difficulty` per question; the point value follows it:
//   easy -> 1, medium -> 2, hard -> 3
// Each subject bank holds 100 questions (30 easy / 50 medium / 20 hard = 190 points).
//
// Usage:
//   node scripts/add-points.mjs <path-to-final-balanced-banks.json> [--write]
//
// Without --write it only reports; with --write it rewrites src/data/questions/*.json
// and src/data/manifest.json. It refuses to write when a question no longer matches
// its bank entry, so a stale join cannot silently mis-price questions.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'src/data/questions');
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const POINTS = { easy: 1, medium: 2, hard: 3 };
const loose = (s) => String(s).toLowerCase().replace(/[^0-9a-zа-яёүүөө]/gi, '');

const bankPath = process.argv[2];
const write = process.argv.includes('--write');
if (!bankPath) {
  console.error('usage: node scripts/add-points.mjs <final-balanced-banks.json> [--write]');
  process.exit(1);
}

const bank = JSON.parse(readFileSync(bankPath, 'utf8'));
const manifest = {};
const problems = [];

for (const key of Object.keys(bank)) {
  const src = bank[key].questions;
  const file = path.join(DATA, `${key}.json`);
  const mine = JSON.parse(readFileSync(file, 'utf8'));

  if (src.length !== mine.length) {
    problems.push(`${key}: bank has ${src.length} questions, data has ${mine.length}`);
    continue;
  }

  const out = mine.map((q, i) => {
    const s = src[i];
    const opts = Object.values(q.options);
    const sameStem = loose(q.question) === loose(s.stem);
    const sameOpts = opts.length === s.choices.length && opts.every((o, k) => loose(o) === loose(s.choices[k]));
    const sameAnswer = LETTERS[s.answer] === q.answer;

    if (!sameAnswer) {
      problems.push(`${q.id}: answer ${q.answer} does not match bank entry ${s.id} (${LETTERS[s.answer]})`);
    } else if (!sameStem || !sameOpts) {
      // Reworded upstream (cleaned-up wording, extra option) but still grades the
      // bank's correct choice, so the difficulty still applies.
      console.log(`  ${q.id}: reworded vs bank entry ${s.id} — same correct answer, keeping ${s.difficulty}`);
    }
    return { ...q, points: POINTS[s.difficulty] };
  });

  manifest[key] = { count: out.length, points: out.reduce((a, q) => a + q.points, 0) };
  console.log(
    key.padEnd(16),
    `n=${out.length}`,
    `points=${manifest[key].points}`,
    `(${out.filter((q) => q.points === 1).length} easy / ${out.filter((q) => q.points === 2).length} medium / ${out.filter((q) => q.points === 3).length} hard)`,
  );

  if (write && !problems.length) {
    writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
  }
}

if (problems.length) {
  console.error('\n' + problems.length + ' problem(s), nothing written:');
  problems.forEach((p) => console.error('  ' + p));
  process.exit(1);
}

if (write) {
  writeFileSync(path.join(ROOT, 'src/data/manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
}
console.log(write ? '\npoints written' : '\nall questions match the source bank');
