import Link from 'next/link';
import AuthGate from '@/components/AuthGate';
import ReviewDashboard from '@/components/ReviewDashboard';

export default function ReviewPage() {
  return <AuthGate><div className="fade-in mx-auto max-w-3xl">
    <Link href="/app" className="btn btn-ghost btn-sm mb-6">← Өнөөдрийн бэлтгэл</Link>
    <h1 className="font-display text-[1.75rem] font-bold">Алдсан асуултаа давтах</h1>
    <ReviewDashboard />
  </div></AuthGate>;
}
