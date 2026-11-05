'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';
import { useBookmarks } from '@/lib/useBookmarks';

export default function BookmarkShortcut() {
  const user = useAuth();
  const { ids, ready, available } = useBookmarks(user?.id ?? null, !getSupabase() || !!user);
  return (
    <Link href="/bookmarks" className="btn btn-ghost btn-sm">
      Хадгалсан асуултууд{ready && available ? ` (${ids.length})` : ''} →
    </Link>
  );
}
