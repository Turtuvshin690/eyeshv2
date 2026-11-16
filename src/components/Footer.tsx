'use client';

import { usePathname } from 'next/navigation';
import Brand from './Brand';
export default function Footer() {
  const pathname = usePathname();
  if (pathname === '/app') return null;
  return <footer className="site-footer"><div className="site-container"><Brand /><p>Өдөр бүр бага багаар. ЭЕШ-д итгэлтэйгээр.</p><p>© {new Date().getFullYear()} Монгол ЭЕШ дасгал</p></div></footer>;
}
