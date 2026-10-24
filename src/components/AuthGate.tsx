'use client';

import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const user = useAuth();
  const sb = getSupabase();
  if (!sb) return <>{children}</>;
  if (!user) {
    return (
      <div className="card px-6 py-10 text-center">
        <p className="text-[15px] font-bold">Нэвтэрч орсны дараа асуултууд нээгдэнэ.</p>
        <p className="mt-2 text-[13px] text-muted">Бүртгэлээр нэвтэрнэ үү.</p>
      </div>
    );
  }
  return <>{children}</>;
}