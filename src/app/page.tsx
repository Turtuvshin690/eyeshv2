'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';

export default function HomePage() {
  const router = useRouter();
  const user = useAuth();
  const sb = getSupabase();
  const loggedIn = !sb || !!user;
  useEffect(() => {
    if (loggedIn && sb) router.push('/app');
  }, [loggedIn, sb, router]);
  return (
    <div className="fade-in">
      <section className="reveal grid gap-10 border-b border-line pb-12 md:grid-cols-[1.2fr_.8fr] md:items-center">
        <div>
          <p className="label">Монгол ЭЕШ · Дасгал</p>
          <h1 className="h-display mt-4 max-w-[12ch]">Шалгалтад бэлдэх хамгийн ухаалаг арга</h1>
          <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-muted">
            10 хичээл, 1000 асуулт, жинхэнэ шалгалтын хэлбэр. Хариултаа шалгаад тайлбарыг шууд харж, ахицаа хяна.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {loggedIn ? (
              <>
                <Link href="/app" className="btn btn-primary">Эхлэх →</Link>
                <Link href="/app" className="btn btn-ghost">Сорил өгөх</Link>
              </>
            ) : (
              <Link href="/app" className="btn btn-primary">Нэвтрэх →</Link>
            )}
          </div>
        </div>
        <div className="grid gap-3">
          <div className="card reveal p-5" style={{ '--i': 0 } as any}>
            <div className="font-display text-2xl font-bold">1000</div>
            <div className="label mt-1">Асуулт</div>
          </div>
          <div className="card reveal p-5" style={{ '--i': 1 } as any}>
            <div className="font-display text-2xl font-bold">10</div>
            <div className="label mt-1">Хичээл</div>
          </div>
          <div className="card reveal p-5" style={{ '--i': 2 } as any}>
            <div className="font-display text-2xl font-bold">3 түвшин</div>
            <div className="label mt-1">Хялбар · Дунд · Хүнд</div>
          </div>
        </div>
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        <div className="card reveal p-6" style={{ '--i': 0 } as any}>
          <h3 className="h-section">Жинхэнэ шалгалт</h3>
          <p className="mt-2 text-[14px] text-muted">Бодит ЭЕШ-ийн асуултын тоо, онооны жинтэй тааруулсан сорил.</p>
        </div>
        <div className="card reveal p-6" style={{ '--i': 1 } as any}>
          <h3 className="h-section">Шууд тайлбар</h3>
          <p className="mt-2 text-[14px] text-muted">Буруу хариултын дараа зөв хариулт ба тайлбарыг харна.</p>
        </div>
        <div className="card reveal p-6" style={{ '--i': 2 } as any}>
          <h3 className="h-section">Ахиц хяналт</h3>
          <p className="mt-2 text-[14px] text-muted">Нэвтэрсэн хэрэглэгчийн түүх, оноо хадгалагдана.</p>
        </div>
      </section>
    </div>
  );
}