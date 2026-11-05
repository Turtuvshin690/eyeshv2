'use client';

import { useEffect, useState } from 'react';
import { BOOKMARKS_CHANGED, readBookmarks } from './bookmarks';

const EMPTY: string[] = [];

export function useBookmarks(owner: string | null, enabled = true) {
  const [snapshot, setSnapshot] = useState<{
    owner: string | null; ids: string[]; available: boolean;
  } | null>(null);

  useEffect(() => {
    if (!enabled) { setSnapshot(null); return; }
    function refresh() { setSnapshot({ owner, ...readBookmarks(owner) }); }
    refresh();
    window.addEventListener(BOOKMARKS_CHANGED, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener(BOOKMARKS_CHANGED, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [owner, enabled]);

  const current = enabled && snapshot?.owner === owner ? snapshot : null;
  return { ids: current?.ids ?? EMPTY, available: current?.available ?? true, ready: current !== null };
}
