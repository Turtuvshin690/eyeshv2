export type SubjectKey =
  | 'biology'
  | 'chemistry'
  | 'english'
  | 'geography'
  | 'history'
  | 'math'
  | 'mongolian'
  | 'physics'
  | 'russian'
  | 'social-studies';

export type Subject = {
  key: SubjectKey;
  label: string;
  /** Resolves against the theme, so the chips brighten in dark mode. */
  hue: string;
};

export const SUBJECTS: Subject[] = [
  { key: 'biology', label: 'Биологи', hue: 'var(--green)' },
  { key: 'chemistry', label: 'Хими', hue: 'var(--purple)' },
  { key: 'english', label: 'Англи хэл', hue: 'var(--blue)' },
  { key: 'geography', label: 'Газар зүй', hue: 'var(--orange)' },
  { key: 'history', label: 'Түүх', hue: 'var(--accent)' },
  { key: 'math', label: 'Математик', hue: 'var(--red)' },
  { key: 'mongolian', label: 'Монгол хэл', hue: 'var(--green)' },
  { key: 'physics', label: 'Физик', hue: 'var(--blue)' },
  { key: 'russian', label: 'Орос хэл', hue: 'var(--red)' },
  { key: 'social-studies', label: 'Нийгэм судлал', hue: 'var(--purple)' },
];

export const SUBJECT_KEYS = SUBJECTS.map((s) => s.key);

const BY_KEY = new Map(SUBJECTS.map((s) => [s.key, s]));

export const getSubject = (key: string): Subject | undefined => BY_KEY.get(key as SubjectKey);

export const ICONS: Record<SubjectKey, string> = {
  biology: `<path d="m10 16 1.5 1.5" /><path d="m14 8-1.5-1.5" /><path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993" /><path d="m16.5 10.5 1 1" /><path d="m17 6-2.891-2.891" /><path d="M2 15c6.667-6 13.333 0 20-6" /><path d="m20 9 .891.891" /><path d="M3.109 14.109 4 15" /><path d="m6.5 12.5 1 1" /><path d="m7 18 2.891 2.891" /><path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993" />`,
  chemistry: `<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" /><path d="M6.453 15h11.094" /><path d="M8.5 2h7" />`,
  english: `<path d="m5 8 6 6" /><path d="m4 14 6-6 2-3" /><path d="M2 5h12" /><path d="M7 2h1" /><path d="m22 22-5-10-5 10" /><path d="M14 18h6" />`,
  geography: `<circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" />`,
  history: `<path d="M10 18v-7" /><path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z" /><path d="M14 18v-7" /><path d="M18 18v-7" /><path d="M3 22h18" /><path d="M6 18v-7" />`,
  math: `<path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2" />`,
  mongolian: `<path d="M15 12h-5" /><path d="M15 8h-5" /><path d="M19 17V5a2 2 0 0 0-2-2H4" /><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" />`,
  physics: `<circle cx="12" cy="12" r="1" /><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z" /><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z" />`,
  russian: `<path d="M12 5v16" /><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />`,
  'social-studies': `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />`,
};
