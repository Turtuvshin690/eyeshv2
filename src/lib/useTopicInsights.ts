'use client';

import { useEffect, useState } from 'react';
import { readTopicEvidence, summarizeTopicEvidence, TOPIC_EVIDENCE_CHANGED, type TopicInsight } from './topic-insights';

const EMPTY: TopicInsight[] = [];

export function useTopicInsights(owner: string | null, enabled = true) {
  const [snapshot, setSnapshot] = useState<{ owner: string | null; rows: TopicInsight[]; available: boolean } | null>(null);
  useEffect(() => {
    if (!enabled) { setSnapshot(null); return; }
    function refresh() {
      const { answers, available } = readTopicEvidence(owner);
      setSnapshot({ owner, available, rows: summarizeTopicEvidence(answers) });
    }
    refresh();
    const timer = setInterval(refresh, 60_000);
    window.addEventListener(TOPIC_EVIDENCE_CHANGED, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener(TOPIC_EVIDENCE_CHANGED, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [owner, enabled]);
  const current = enabled && snapshot?.owner === owner ? snapshot : null;
  return { rows: current?.rows ?? EMPTY, available: current?.available ?? true, ready: current !== null };
}
