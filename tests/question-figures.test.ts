import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const banks = new URL('../src/data/questions/', import.meta.url);
const questions = readdirSync(banks).flatMap(file => JSON.parse(readFileSync(new URL(file, banks), 'utf8')));
const figure = (id: string) => {
  const question = questions.find(q => q.id === id);
  assert.ok(question?.figure, `${id}: missing figure reference`);
  return readFileSync(new URL(`../public${question.figure}`, import.meta.url), 'utf8');
};

test('river fall illustration depicts the source and mouth elevations, not economic demand', () => {
  const svg = figure('geography-46');
  assert.match(svg, /2250 м/);
  assert.match(svg, /850 м/);
  assert.match(svg, /Голын эх/);
  assert.match(svg, /Адаг/);
  assert.doesNotMatch(svg, /эрэлт|орлого|Үнэ|1400/);
});

test('figures do not print the requested answer or a contradictory conclusion', () => {
  assert.doesNotMatch(figure('math-47'), /4x\s*[−-]\s*3/);
  assert.doesNotMatch(figure('math-49'), /1\/6/);
  assert.doesNotMatch(figure('math-87'), /32\/3/);
  assert.doesNotMatch(figure('biology-39'), /Хязгаарлагч хүчин зүйл|хурд өсөхгүй/);
  assert.doesNotMatch(figure('geography-70'), /100 м пиксельтэй зураг илүү нарийн/);
  assert.doesNotMatch(figure('biology-30'), /Ойн уур|умар хөрөн|уурмын/);
});

test('every question figure is a local accessible SVG with a descriptive title', () => {
  for (const question of questions.filter(q => q.figure)) {
    assert.match(question.figure, /^\/figures\/[\w-]+\.svg$/);
    const svg = figure(question.id);
    assert.match(svg, /<title[^>]*>[^<]+<\/title>/, question.id);
    assert.match(svg, /<desc[^>]*>[^<]+<\/desc>/, question.id);
    assert.doesNotMatch(svg, /<script|<foreignObject|https?:\/\/(?!www.w3.org)/, question.id);
  }
});
