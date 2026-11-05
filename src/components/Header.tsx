'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import AuthModal from './AuthModal';
import Brand from './Brand';
import DesignIcon from './DesignIcon';
import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';

export default function Header() {
  const user = useAuth();
  const pathname = usePathname();
  const home = pathname === '/';
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [hash, setHash] = useState('goal');
  useEffect(() => { const refresh = () => setHash(window.location.hash.slice(1) || 'goal'); refresh(); window.addEventListener('hashchange', refresh); return () => window.removeEventListener('hashchange', refresh); }, [pathname]);
  useEffect(() => { setMenuOpen(false); }, [pathname, hash]);
  useEffect(() => { const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, []);
  const name = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Зочин';
  useEffect(() => { setDark(document.documentElement.classList.contains('dark')); }, []);
  function applyTheme(next: boolean) { setDark(next); const root = document.documentElement; root.classList.toggle('dark', next); document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#151b19' : '#f7f7f0'); try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch {} }
  return <>
    <header className="site-header"><div className="site-container header-inner"><Brand />
      <nav className="main-navigation" aria-label="Үндсэн цэс">
        <a href={home ? '/#how-it-works' : '/app#goal'} aria-current={!home && pathname === '/app' && hash === 'goal' ? 'page' : undefined}>{home ? 'Хэрхэн ажилладаг вэ?' : 'Өдрийн дасгал'}</a>
        <a href="/app#subjects" aria-current={!home && pathname === '/app' && hash === 'subjects' ? 'page' : undefined}>Хичээлүүд</a>
        <a href="/app#mock" aria-current={!home && pathname === '/app' && hash === 'mock' ? 'page' : undefined}>Жишиг шалгалт</a>
      </nav>
      <div className="header-account">{home && !user ? <button onClick={() => setAuthOpen(true)} className="login-link">Нэвтрэх</button> : <div className="account-wrapper"><button type="button" className="account-button" aria-expanded={menuOpen} aria-controls="account-menu" onClick={() => setMenuOpen(!menuOpen)}><span className="avatar">{name.slice(0, 1).toUpperCase()}</span><span className="account-name">{name}</span><DesignIcon name="imgChevronDown" size={16} screen="daily" /></button>{menuOpen && <div id="account-menu" className="account-menu"><div className="theme-toggle" role="group" aria-label="Өнгөний горим"><button type="button" onClick={() => applyTheme(false)} aria-pressed={!dark}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></svg>Гэрэлт</button><button type="button" onClick={() => applyTheme(true)} aria-pressed={dark}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>Харанхуй</button></div><button onClick={async () => { setMenuOpen(false); if (user) await getSupabase()?.auth.signOut(); else setAuthOpen(true); }}>{user ? 'Гарах' : 'Нэвтрэх'}</button></div>}</div>}</div>
    </div></header>
    {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
  </>;
}

