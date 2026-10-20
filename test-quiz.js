// Self-check: load the app script from index.html with a stub DOM and exercise
// the quiz state machine (score must not double-count, results must appear).
const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

let failures = 0;
const ok = (cond, msg) => { if (!cond) { failures++; console.error('FAIL: ' + msg); } };

// --- data block: valid JSON, 100 per subject, no leftover extraction garbage
const ds = html.indexOf('id="questions-data">');
const de = html.indexOf('</script>', ds);
const data = JSON.parse(html.slice(ds + 'id="questions-data">'.length, de));
ok(data.length === 1000, 'expected 1000 questions, got ' + data.length);
const per = {};
data.forEach(q => per[q.subject] = (per[q.subject] || 0) + 1);
ok(Object.values(per).every(n => n === 100), 'expected 100 per subject: ' + JSON.stringify(per));
const GARBAGE = ['=====', 'PAGE', 'Reading passage', 'Унших эх', 'Текст для чтения', '\\(', '\\)'];
data.forEach(q => {
  ok(Object.keys(q.options).length === 5, q.id + ' options');
  ok(!!q.options[q.answer], q.id + ' answer missing');
  ok(q.question.trim().length > 0 && q.explanation.trim().length > 0, q.id + ' empty text');
  GARBAGE.forEach(m => {
    const hit = [q.question, q.explanation, ...Object.values(q.options)].some(v => v.includes(m));
    ok(!hit, q.id + ' still contains ' + JSON.stringify(m));
  });
});

// --- app script (last <script> block)
const as = html.lastIndexOf('<script>');
const script = html.slice(as + 8, html.indexOf('</script>', as));

// --- stub DOM
const mkEl = (tag) => {
  const cl = new Set();
  let html = '', text = '';
  const e = {
    tagName: (tag || 'div').toUpperCase(), dataset: {}, style: { setProperty() {} }, children: [],
    disabled: false, value: '', autocomplete: '', handlers: {},
    get innerHTML() { return html; },
    set innerHTML(v) { html = v; e.children.length = 0; }, // like a real element
    get textContent() { return text; },
    set textContent(v) { text = String(v); }, // DOM coerces to string
    classList: {
      add: (...c) => c.forEach(x => cl.add(x)),
      remove: (...c) => c.forEach(x => cl.delete(x)),
      contains: (c) => cl.has(c),
      toggle: (c, on) => (on === undefined ? (cl.has(c) ? cl.delete(c) : cl.add(c)) : on ? cl.add(c) : cl.delete(c)),
    },
    setAttribute() {}, focus() {}, reset() {},
    addEventListener(t, f) { e.handlers[t] = f; },
    appendChild(c) { e.children.push(c); },
    matches() { return false; },
    querySelectorAll() { return []; },
  };
  return e;
};
const els = {};
const document = {
  getElementById: id => (els[id] = els[id] || mkEl('div')),
  createElement: t => mkEl(t),
  querySelectorAll: () => [],
  querySelector: () => null,
  addEventListener() {},
};
els['questions-data'] = mkEl('script');
els['questions-data'].textContent = html.slice(ds + 'id="questions-data">'.length, de);
global.document = document;
global.location = { hash: '' };
global.window = { scrollTo() {}, addEventListener() {} };
global.requestAnimationFrame = f => f();
global.console.warn = () => {};
const noop = () => {};
global.supabase = {
  createClient: () => ({
    auth: {
      onAuthStateChange: noop, signOut: noop,
      signInWithPassword: async () => ({}), signUp: async () => ({}),
    },
    from: () => ({
      insert: () => Promise.resolve({ error: null }),
      select: () => ({
        eq: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }),
      }),
    }),
  }),
};

(0, eval)(script);

const bio = data.filter(q => q.subject === 'biology');
const wrongOf = ans => ['A', 'B', 'C', 'D', 'E'].find(l => l !== ans);
const optByLetter = (view, L) => els[view].children.find(c => c.dataset.letter === L);

// --- 0. subject page lists every question and a row opens that question
openSubject('biology');
ok(!els.subjectView.classList.contains('hidden'), 'subject view shown');
ok(els.subjectTitle.textContent === 'Биологи', 'subject title, got ' + els.subjectTitle.textContent);
ok((els.questionList.innerHTML.match(/class="qrow/g) || []).length === 100, '100 rows listed');
els.questionList.handlers.click({ target: { closest: () => ({ dataset: { i: '4' } }) } });
ok(els.qText.textContent === bio[4].question, 'row 5 opened question 5');
ok(location.hash === '#/q/biology', 'quote url updated, got ' + location.hash);

// --- 1. answer wrong, go back and forth, must not double-count
startQuiz('biology');
ok(els.qText.textContent === bio[0].question, 'question 1 rendered');
check(); // nothing selected -> inline hint, not an alert
ok(!els.hint.classList.contains('hidden'), 'hint shown when nothing is selected');
selectOption(wrongOf(bio[0].answer));
check();
ok(els.scoreText.textContent === 'Оноо: 0', 'wrong answer scores 0, got ' + els.scoreText.textContent);
ok(els.progressText.textContent === '1/100', 'progress counts 1 answered, got ' + els.progressText.textContent);
ok(optByLetter('options', bio[0].answer).classList.contains('is-correct'), 'correct option highlighted');
ok(optByLetter('options', wrongOf(bio[0].answer)).classList.contains('is-wrong'), 'wrong option highlighted');
ok(els.checkBtn.classList.contains('hidden'), 'check button hidden after answering');
next();
ok(els.qText.textContent === bio[1].question, 'moved to question 2');
prev();
check(); // re-checking an answered question must be a no-op
selectOption(bio[0].answer);
check();
ok(els.scoreText.textContent === 'Оноо: 0', 're-answering does not change score, got ' + els.scoreText.textContent);
ok(els.progressText.textContent === '1/100', 'answered count stays 1, got ' + els.progressText.textContent);
ok(els.qText.textContent === bio[0].question, 'still on question 1');
ok(optByLetter('options', bio[0].answer).classList.contains('is-correct'), 'answered state restored after navigating back');
console.log('  state machine: ' + els.scoreText.textContent + ' | ' + els.progressText.textContent +
  ' | bar=' + els.progressBar.style.width);

// --- 2. answer every question, last "Дуусгах" must land on results with the real score
startQuiz('biology');
bio.forEach((q) => {
  selectOption(q.answer);
  check();
  next();
});
ok(!els.resultView.classList.contains('hidden'),
  'result view shown (hidden=' + els.resultView.classList.contains('hidden') + ')');
console.log('  views: home=' + els.homeView.classList.contains('hidden') +
  ' quiz=' + els.quizView.classList.contains('hidden') +
  ' result=' + els.resultView.classList.contains('hidden'));
ok(els.quizView.classList.contains('hidden'), 'quiz view hidden on results');
ok(els.resScore.textContent === '100', 'score 100, got ' + els.resScore.textContent);
ok(els.resTotal.textContent === '100', 'total 100');
ok(els.resPct.textContent === '100%', 'pct 100%, got ' + els.resPct.textContent);
ok(els.resMeta.textContent.indexOf('100/100') !== -1, 'meta reports answered count: ' + els.resMeta.textContent);
ok(els.resRing.style.strokeDashoffset === 0, 'ring fully drawn, got ' + els.resRing.style.strokeDashoffset);
console.log('  results: ' + els.resScore.textContent + '/' + els.resTotal.textContent +
  ' = ' + els.resPct.textContent + ' | ' + els.resMeta.textContent + ' | ' + els.resMsg.textContent);

// --- 3. partial run: 1 correct of 100
startQuiz('chemistry');
const chem = data.filter(q => q.subject === 'chemistry');
selectOption(chem[0].answer); check(); next();
selectOption(wrongOf(chem[1].answer)); check(); next();
finish();
ok(els.resScore.textContent === '1', 'score 1, got ' + els.resScore.textContent);
ok(els.resPct.textContent === '1%', 'pct 1%, got ' + els.resPct.textContent);
ok(els.resMeta.textContent.indexOf('2/100') !== -1, 'meta: ' + els.resMeta.textContent);
ok(els.resSaved.textContent.indexOf('Зочноор') !== -1, 'guest save message: ' + els.resSaved.textContent);
console.log('  partial: ' + els.resScore.textContent + '/' + els.resTotal.textContent +
  ' = ' + els.resPct.textContent + ' | ' + els.resSaved.textContent);

// --- 4. unanswered run is allowed and reports 0 answered
startQuiz('physics');
finish();
ok(els.resScore.textContent === '0' && els.resMeta.textContent.indexOf('0/100') !== -1,
  'empty run reported: ' + els.resMeta.textContent);

console.log(failures ? failures + ' CHECK(S) FAILED' : 'ALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
