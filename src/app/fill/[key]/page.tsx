import Link from 'next/link';
import { notFound } from 'next/navigation';
import FillRunner from '@/components/FillRunner';
import { FILL_SUBJECT_KEYS, loadFillTasks, type FillSubjectKey } from '@/lib/fill';
import { getSubject } from '@/lib/subjects';

export const dynamicParams = false;

export function generateStaticParams() {
  return FILL_SUBJECT_KEYS.map((key) => ({ key }));
}

export default async function FillPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!(FILL_SUBJECT_KEYS as readonly string[]).includes(key)) notFound();
  const subject = getSubject(key);
  if (!subject) notFound();
  const tasks = await loadFillTasks(key as FillSubjectKey);

  return (
    <div className="fade-in mx-auto max-w-3xl">
      <div className="mb-8 flex items-center justify-between gap-3">
        <Link href={`/subject/${key}`} className="btn btn-ghost btn-sm">
          ← Буцах
        </Link>
      </div>

      <div className="border-b border-line pb-6">
        <p className="label">{subject.label}</p>
        <h1 className="h-display mt-1.5 text-[2rem]">Хоёрдугаар хэсэг</h1>
        <p className="mt-2 text-[14px] text-muted">
          Эх шалгалтын хуудсыг харуулж, үсэг бүрт харгалзах цифрийг оруулан дадлага хийнэ.
        </p>
      </div>

      <div className="mt-6">
        <FillRunner tasks={tasks} subject={key} />
      </div>
    </div>
  );
}
