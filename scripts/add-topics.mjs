// Restore topic labels from the same source bank used by add-points.mjs.
// Validate every join before writing any file; preserve stems, options and figures.
// Usage: node scripts/add-topics.mjs <final-balanced-banks.json> [--write]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const sourcePath = process.argv[2];
if (!sourcePath) throw new Error('usage: node scripts/add-topics.mjs <final-balanced-banks.json> [--write]');
const source = JSON.parse(readFileSync(sourcePath, 'utf8'));
const clean = text => text.toLowerCase().replace(/[^0-9a-zа-яёүүөө]/gi, '');
const output = [];
for (const [subject, bank] of Object.entries(source)) {
  if (!/^[a-z-]+$/.test(subject)) throw new Error('Invalid subject key');
  const file = fileURLToPath(new URL(`../src/data/questions/${subject}.json`, import.meta.url));
  const list = JSON.parse(readFileSync(file, 'utf8'));
  if (list.length !== bank.questions.length) throw new Error(`${subject}: question count changed`);
  const byNumber = new Map(bank.questions.map(q => [q.id, q]));
  const questions = list.map(question => {
    const original = byNumber.get(question.number);
    if (!original || !original.topic?.trim() || !clean(question.explanation).startsWith(clean(original.topic))
      || question.answer !== 'ABCDE'[original.answer]
      || question.points !== { easy: 1, medium: 2, hard: 3 }[original.difficulty]) {
      throw new Error(`${question.id}: source topic does not match this question`);
    }
    return { ...question, topic: original.topic.trim() };
  });
  output.push({ file, questions });
  console.log(`${subject}: ${questions.length} verified topic labels`);
}
if (process.argv.includes('--write')) {
  for (const { file, questions } of output) writeFileSync(file, JSON.stringify(questions, null, 1) + '\n');
  console.log('Topic labels written.');
}
