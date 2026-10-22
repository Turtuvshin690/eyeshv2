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
  biology: `<path d="M12 4.5c0 5.5 8 5.5 8 11s-8 5.5-8 11"/>
      <path d="M20 4.5c0 5.5-8 5.5-8 11s8 5.5 8 11"/>
      <path d="M13.4 8.2h5.2M12 12.6h8M12 19.4h8M13.4 23.8h5.2"/>`,
  chemistry: `<path d="M12.6 4.5h6.8M14.2 4.5v8.3L7.4 24.1A2.4 2.4 0 0 0 9.5 27.5h13A2.4 2.4 0 0 0 24.6 24.1L17.8 12.8V4.5"/>
      <path d="M10.4 19.5h11.2l2.9 4.6a2.4 2.4 0 0 1-2.1 3.4h-13a2.4 2.4 0 0 1-2.1-3.4Z" fill="currentColor" fill-opacity=".2" stroke="none"/>
      <circle cx="14" cy="23.6" r="1.1" fill="currentColor" stroke="none"/><circle cx="18.4" cy="22.2" r=".8" fill="currentColor" stroke="none"/>`,
  english: `<path d="M5.5 6.5h21v14.6h-11l-6.4 5.2v-5.2H5.5Z" fill="currentColor" fill-opacity=".14"/>
      <path d="M12.2 17.4 16 8.6l3.8 8.8M13.7 14.3h4.6"/>`,
  geography: `<circle cx="16" cy="16" r="11"/><path d="M5 16h22"/><path d="M16 5c4.6 4.4 4.6 17.6 0 22M16 5c-4.6 4.4-4.6 17.6 0 22"/>
      <path d="M10.8 8.2c2.5-.9 4.9.1 5.7 2.2.8 2.1-.3 4.2-2.2 4.9-1.9.7-3.8-.2-4.6-2.1-.7-1.8-.2-3.7 1.1-5Z" fill="currentColor" fill-opacity=".3" stroke="none"/>`,
  history: `<path d="M4.5 27.5h23"/><path d="M9 27.5v-7.4c0-4 3-7.2 7-7.2s7 3.2 7 7.2v7.4"/>
      <path d="M6.6 20.2 16 11.5l9.4 8.7"/>
      <path d="M13.2 27.5v-5.2h5.6v5.2" fill="currentColor" fill-opacity=".16"/>
      <circle cx="16" cy="11.1" r="1.3" fill="currentColor" fill-opacity=".5"/>`,
  math: `<circle cx="16" cy="6.4" r="2.1"/>
      <path d="M14.8 7.9 9.4 26.2M17.2 7.9l5.4 18.3"/>
      <path d="M10.1 22.2a9.6 9.6 0 0 0 11.8 0"/>`,
  mongolian: `<path d="M16 3.2c3.2 4.3 4 6.9 2.4 9.1-1.2 1.7-3.7 1.6-4.8-.1-1.4-2.4-.6-4.8 2.4-9Z" fill="currentColor" fill-opacity=".22"/>
      <path d="M9.8 15.4a6.2 6.2 0 0 0 12.4 0c-1.4 6.6-3.4 10.4-6.2 10.4s-4.8-3.8-6.2-10.4Z" fill="currentColor" fill-opacity=".22"/>`,
  physics: `<circle cx="16" cy="16" r="2.6" fill="currentColor" fill-opacity=".35"/>
      <ellipse cx="16" cy="16" rx="11.4" ry="4.6"/><ellipse cx="16" cy="16" rx="11.4" ry="4.6" transform="rotate(60 16 16)"/>
      <ellipse cx="16" cy="16" rx="11.4" ry="4.6" transform="rotate(120 16 16)"/>
      <circle cx="24.5" cy="10.4" r="1.4" fill="currentColor" stroke="none"/><circle cx="8.9" cy="13.1" r="1.1" fill="currentColor" stroke="none"/>`,
  russian: `<path d="M16 9.6c-2.9-2-6-2.6-9.4-2.6v14.6c3.4 0 6.5.6 9.4 2.4 2.9-1.8 6-2.4 9.4-2.4V7c-3.4 0-6.5.6-9.4 2.6Z" fill="currentColor" fill-opacity=".14"/>
      <path d="M16 9.6v14.4"/><path d="M19.6 11.8v6.6l2.2-1.5 2.2 1.5v-6.6"/>`,
  'social-studies': `<circle cx="11" cy="11.6" r="3.3"/><path d="M4.6 25.4c0-3.6 2.9-6.5 6.4-6.5s6.4 2.9 6.4 6.5"/>
      <circle cx="22.4" cy="13.4" r="2.6" fill="currentColor" fill-opacity=".22"/><path d="M18.6 25.4c0-2.9 1.7-5.1 3.8-5.1s3.8 2.2 3.8 5.1"/>`,
};
