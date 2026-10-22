import { ICONS, type SubjectKey } from '@/lib/subjects';

export default function SubjectIcon({ subject, size = 26 }: { subject: SubjectKey; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: ICONS[subject] }}
    />
  );
}
