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
  biology: `<path d="M26 5c.6 10.4-5.9 17.6-14.8 18.4C10.6 13.1 17 6.2 26 5Z" fill="currentColor" fill-opacity=".18"/>
      <path d="M6.5 27.5c3-7.1 7.7-11.3 13.9-13.6"/><path d="M13.6 21.9l.9-4.6M17.4 17.6l.8-4"/>`,
  chemistry: `<path d="M12.6 4.5h6.8M14.2 4.5v8.3L7.4 24.1A2.4 2.4 0 0 0 9.5 27.5h13A2.4 2.4 0 0 0 24.6 24.1L17.8 12.8V4.5"/>
      <path d="M10.4 19.5h11.2l2.9 4.6a2.4 2.4 0 0 1-2.1 3.4h-13a2.4 2.4 0 0 1-2.1-3.4Z" fill="currentColor" fill-opacity=".2" stroke="none"/>
      <circle cx="14" cy="23.6" r="1.1" fill="currentColor" stroke="none"/><circle cx="18.4" cy="22.2" r=".8" fill="currentColor" stroke="none"/>`,
  english: `<path d="M5.5 6.5h21v14.6h-11l-6.4 5.2v-5.2H5.5Z" fill="currentColor" fill-opacity=".14"/>
      <path d="M12.2 17.4 16 8.6l3.8 8.8M13.7 14.3h4.6"/>`,
  geography: `<circle cx="16" cy="16" r="11"/><path d="M5 16h22"/><path d="M16 5c4.6 4.4 4.6 17.6 0 22M16 5c-4.6 4.4-4.6 17.6 0 22"/>`,
  history: `<path d="M4.5 27.5h23"/><path d="M9 27.5v-7.4c0-4 3-7.2 7-7.2s7 3.2 7 7.2v7.4"/>
      <path d="M8 20.4 16 12.6l8 7.8"/><path d="M16 12.6V9.8"/>
      <path d="M13.2 27.5v-5.2h5.6v5.2" fill="currentColor" fill-opacity=".16"/>
      <circle cx="16" cy="8.7" r="1.3" fill="currentColor" stroke="none"/>`,
  math: `<path d="M6 26.5h21"/><path d="M6 26.5 21.5 7"/><path d="M17.6 26.5a11.6 11.6 0 0 0-4-8.4"/>
      <circle cx="6" cy="26.5" r="1.5" fill="currentColor" stroke="none"/>`,
  mongolian: `<path d="M16 3.2c3.2 4.3 4 6.9 2.4 9.1-1.2 1.7-3.7 1.6-4.8-.1-1.4-2.4-.6-4.8 2.4-9Z" fill="currentColor" fill-opacity=".22"/>
      <path d="M9.8 15.4a6.2 6.2 0 0 0 12.4 0c-1.4 6.6-3.4 10.4-6.2 10.4s-4.8-3.8-6.2-10.4Z" fill="currentColor" fill-opacity=".22"/>`,
  physics: `<circle cx="16" cy="16" r="2.6" fill="currentColor" fill-opacity=".35"/>
      <ellipse cx="16" cy="16" rx="11.4" ry="4.6"/><ellipse cx="16" cy="16" rx="11.4" ry="4.6" transform="rotate(60 16 16)"/>
      <ellipse cx="16" cy="16" rx="11.4" ry="4.6" transform="rotate(120 16 16)"/><circle cx="24.5" cy="10.4" r="1.4" fill="currentColor" stroke="none"/>`,
  russian: `<path d="M16 9.6c-2.9-2-6-2.6-9.4-2.6v14.6c3.4 0 6.5.6 9.4 2.4 2.9-1.8 6-2.4 9.4-2.4V7c-3.4 0-6.5.6-9.4 2.6Z" fill="currentColor" fill-opacity=".14"/>
      <path d="M16 9.6v14.4"/><path d="M19.6 11.8v6.6l2.2-1.5 2.2 1.5v-6.6"/>`,
  'social-studies': `<circle cx="11" cy="11.6" r="3.3"/><path d="M4.6 25.4c0-3.6 2.9-6.5 6.4-6.5s6.4 2.9 6.4 6.5"/>
      <circle cx="22.4" cy="13.4" r="2.6" fill="currentColor" fill-opacity=".22"/><path d="M18.6 25.4c0-2.9 1.7-5.1 3.8-5.1s3.8 2.2 3.8 5.1"/>`,
};
