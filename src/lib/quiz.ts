import type { Letter, Question } from './questions';

export type Answer = { chosen: Letter; correct: boolean; points: number };

export type QuizState = {
  list: Question[];
  idx: number;
  answers: (Answer | null)[];
  selected: Letter | null;
  finished: boolean;
};

export type QuizAction =
  | { type: 'load'; list: Question[]; startIndex?: number }
  | { type: 'restore'; state: QuizState }
  | { type: 'reset' }
  | { type: 'select'; letter: Letter }
  /** Mock exams: record (or change) the answer without revealing it. */
  | { type: 'choose'; letter: Letter }
  | { type: 'check' }
  | { type: 'next' }
  | { type: 'prev' };

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(n, hi));

export function createQuiz(list: Question[], startIndex = 0): QuizState {
  return {
    list,
    idx: clamp(startIndex, 0, Math.max(0, list.length - 1)),
    answers: new Array(list.length).fill(null),
    selected: null,
    finished: false,
  };
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'restore':
      return action.state;

    case 'load':
      return createQuiz(action.list, action.startIndex ?? 0);

    case 'reset':
      return createQuiz(state.list, 0);

    case 'select':
      if (state.answers[state.idx]) return state; // already graded
      return { ...state, selected: action.letter };

    case 'choose': {
      const q = state.list[state.idx];
      if (state.finished || !q?.options[action.letter]) return state;
      const answers = state.answers.slice();
      answers[state.idx] = { chosen: action.letter, correct: action.letter === q.answer, points: q.points };
      return { ...state, answers, selected: action.letter };
    }

    case 'check': {
      if (state.answers[state.idx] || !state.selected) return state;
      const q = state.list[state.idx];
      const answers = state.answers.slice();
      answers[state.idx] = {
        chosen: state.selected,
        correct: state.selected === q.answer,
        points: q.points,
      };
      return { ...state, answers };
    }

    case 'next':
      if (state.idx < state.list.length - 1) {
        return { ...state, idx: state.idx + 1, selected: null };
      }
      return { ...state, finished: true };

    case 'prev':
      return state.idx > 0 ? { ...state, idx: state.idx - 1, selected: null } : state;
  }
}

export const scoreOf = (answers: (Answer | null)[]) =>
  answers.reduce((sum, a) => sum + (a?.correct ? a.points : 0), 0);

export const totalPoints = (list: Question[]) => list.reduce((sum, q) => sum + q.points, 0);

export const answeredCount = (answers: (Answer | null)[]) => answers.filter(Boolean).length;

export const percentOf = (correct: number, total: number) =>
  total ? Math.round((correct / total) * 100) : 0;

export const verdict = (pct: number) =>
  pct >= 90
    ? 'Маш сайн!'
    : pct >= 70
      ? 'Сайн байна.'
      : pct >= 50
        ? 'Дунд зэрэг. Тайлбаруудыг дахин хараарай.'
        : 'Дахин давтаж үзээрэй.';
