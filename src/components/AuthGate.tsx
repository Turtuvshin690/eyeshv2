'use client';

import { useAuthState } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuthState();
  const sb = getSupabase();
  if (!sb) return <>{children}</>;
  // Wait for the stored session instead of flashing the sign-in message.
  if (!ready) return <p role="status" className="py-10 text-center text-[13px] text-muted">Ачаалж байна…</p>;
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