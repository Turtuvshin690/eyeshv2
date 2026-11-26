import Link from 'next/link';
import AuthGate from '@/components/AuthGate';
import TopicInsights from '@/components/TopicInsights';

export default function InsightsPage() {
  return <AuthGate><div className="fade-in mx-auto max-w-3xl">
    <Link href="/app" className="btn btn-ghost btn-sm mb-6">← Өнөөдрийн бэлтгэл</Link>
    <h1 className="font-display text-[1.75rem] font-bold">Юуг дахин давтах вэ?</h1>
    <TopicInsights />
  </div></AuthGate>;
}
