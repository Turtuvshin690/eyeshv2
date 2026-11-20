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
  useEffect(() => { setMenuOpen(false); }, [pathname]);
  useEffect(() => { const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, []);
  const name = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Зочин';
  useEffect(() => { setDark(document.documentElement.classList.contains('dark')); }, []);
  function applyTheme(next: boolean) { setDark(next); const root = document.documentElement; root.classList.toggle('dark', next); document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#151b19' : '#f7f7f0'); try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch {} }
  const themeToggle = <div className="theme-toggle" role="group" aria-label="Өнгөний горим"><span className="theme-thumb" aria-hidden="true" /><button type="button" onClick={() => applyTheme(false)} aria-label="Гэрэлт горим" aria-pressed={!dark}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41-1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41 1.41" /></svg><span className="theme-label">Гэрэлт</span></button><button type="button" onClick={() => applyTheme(true)} aria-label="Харанхуй горим" aria-pressed={dark}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg><span className="theme-label">Харанхуй</span></button></div>;
  if (pathname === '/app' && (user || !getSupabase())) return null;
  return <>
    <header className="site-header"><div className="site-container header-inner"><Brand />
      <div className="header-account">{themeToggle}{home && !user ? <button onClick={() => setAuthOpen(true)} className="login-link">Нэвтрэх</button> : <div className="account-wrapper"><button type="button" className="account-button" aria-expanded={menuOpen} aria-controls="account-menu" onClick={() => setMenuOpen(!menuOpen)}><span className="avatar">{name.slice(0, 1).toUpperCase()}</span><span className="account-name">{name}</span><DesignIcon name="imgChevronDown" size={16} screen="daily" /></button>{menuOpen && <div id="account-menu" className="account-menu"><button onClick={async () => { setMenuOpen(false); if (user) await getSupabase()?.auth.signOut(); else setAuthOpen(true); }}>{user ? 'Гарах' : 'Нэвтрэх'}</button></div>}</div>}</div>
    </div></header>
    {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
  </>;
}
