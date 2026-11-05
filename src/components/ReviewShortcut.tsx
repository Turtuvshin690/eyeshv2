'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';
import { useReviewQueue } from '@/lib/useReviewQueue';
import { SUBJECTS } from '@/lib/subjects';

export default function ReviewShortcut() {
  const user = useAuth();
  const { queue, available, ready } = useReviewQueue(user?.id ?? null, !getSupabase() || !!user);
  const total = SUBJECTS.reduce((sum, subject) => sum + (queue[subject.key]?.length ?? 0), 0);
  return <Link href="/review" className="btn btn-ghost btn-sm">Алдсан асуултууд{ready && available ? ` (${total})` : ''} →</Link>;
}
