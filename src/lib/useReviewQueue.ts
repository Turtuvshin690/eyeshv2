'use client';

import { useEffect, useState } from 'react';
import { readReviewQueue, REVIEW_CHANGED, type ReviewQueue } from './review';

const EMPTY_QUEUE: ReviewQueue = {};

export function useReviewQueue(owner: string | null, enabled = true) {
  const [snapshot, setSnapshot] = useState<{
    owner: string | null; queue: ReviewQueue; available: boolean;
  } | null>(null);

  useEffect(() => {
    if (!enabled) { setSnapshot(null); return; }
    function refresh() { setSnapshot({ owner, ...readReviewQueue(owner) }); }
    refresh();
    window.addEventListener(REVIEW_CHANGED, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener(REVIEW_CHANGED, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [owner, enabled]);

  const current = enabled && snapshot?.owner === owner ? snapshot : null;
  return {
    queue: current?.queue ?? EMPTY_QUEUE,
    available: current?.available ?? true,
    ready: current !== null,
  };
}
