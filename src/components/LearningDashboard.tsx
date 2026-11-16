'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import DesignIcon, { subjectDesignIcons } from './DesignIcon';
import ContinueLearning from './ContinueLearning';
import HistoryPanel from './HistoryPanel';
import TopicInsights from './TopicInsights';
import { SUBJECTS } from '@/lib/subjects';
import { MOCK_COUNTS } from '@/lib/mock';
import { useAuth } from '@/lib/useAuth';
import { getSupabase } from '@/lib/supabase';
import { useDailyGoal } from '@/lib/useDailyGoal';
import { useTopicInsights } from '@/lib/useTopicInsights';
import { useBookmarks } from '@/lib/useBookmarks';
import { useReviewQueue } from '@/lib/useReviewQueue';
import manifest from '@/data/manifest.json';

const descriptions: Record<string, string> = { biology: 'Эсийн бүтэц', chemistry: 'Атомын бүтэц', english: 'Дүрэм ба үгийн сан', geography: 'Байгаль, нийгмийн газар зүй', history: 'Монголын ба дэлхийн түүх', math: 'Алгебр ба геометр', mongolian: 'Хэл зүй ба эхийн задлал', physics: 'Механик ба цахилгаан', russian: 'Дүрэм ба унших чадвар', 'social-studies': 'Нийгэм, эрх зүй, эдийн засаг' };
const counts = manifest as Record<string, { count: number }>;
const total = Object.values(counts).reduce((sum, item) => sum + item.count, 0);
type Section = 'goal' | 'subjects' | 'mock';

export default function LearningDashboard() {
  const user = useAuth();
  const owner = user?.id ?? null;
  const { rows, ready, available } = useTopicInsights(owner);
  const { streak } = useDailyGoal(owner);
  const bookmarks = useBookmarks(owner);
  const review = useReviewQueue(owner);
  const [active, setActive] = useState<Section>('goal');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [minutes, setMinutes] = useState(90);
  const [date, setDate] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains('dark')); }, []);
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);
  useEffect(() => {
    const refresh = () => { const hash = location.hash.slice(1); setActive(hash === 'subjects' || hash === 'mock' ? hash : 'goal'); };
    refresh();
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Ulaanbaatar', month: 'numeric', day: 'numeric', weekday: 'long' }).formatToParts(new Date());
    const part = (type: string) => parts.find(p => p.type === type)?.value ?? '';
    const weekdays: Record<string, string> = { Monday: 'Даваа', Tuesday: 'Мягмар', Wednesday: 'Лхагва', Thursday: 'Пүрэв', Friday: 'Баасан', Saturday: 'Бямба', Sunday: 'Ням' };
    setDate(`${part('month')} сарын ${part('day')}, ${weekdays[part('weekday')]} гараг`);
    window.addEventListener('hashchange', refresh); return () => window.removeEventListener('hashchange', refresh);
  }, []);
  const checked = rows.reduce((sum, row) => sum + row.checked, 0);
  const correct = rows.reduce((sum, row) => sum + row.correct, 0);
  const subjectChecked = (key: string) => rows.filter(row => row.subject === key).reduce((sum, row) => sum + row.checked, 0);
  const started = SUBJECTS.filter(s => subjectChecked(s.key) > 0).length;
  const filtered = SUBJECTS.filter(s => s.label.toLocaleLowerCase('mn').includes(search.trim().toLocaleLowerCase('mn')) && (filter === 'all' || (filter === 'started' ? subjectChecked(s.key) > 0 : subjectChecked(s.key) === 0)));
  const reviewCount = Object.values(review.queue).reduce((sum, ids) => sum + ids.length, 0);
  const name = user?.user_metadata?.full_name || user?.email?.split('@')[0];

  function applyTheme(next: boolean) {
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#151b19' : '#f7f7f0');
    try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch {}
  }

  const sections: { key: Section; label: string }[] = [
    { key: 'goal', label: 'Өнөөдрийн бэлтгэл' },
    { key: 'subjects', label: 'Хичээлүүд' },
    { key: 'mock', label: 'Жишиг шалгалт' },
  ];

  function go(key: Section) { location.hash = key; setActive(key); setSidebarOpen(false); }

  return (
    <div className="learning-dashboard fade-in">
      <button type="button" className="dashboard-mobile-toggle" onClick={() => setSidebarOpen(v => !v)} aria-expanded={sidebarOpen} aria-controls="dashboard-sections" aria-label={sidebarOpen ? 'Хэсгүүдийн цэс хаах' : 'Хэсгүүдийн цэс нээх'}>
        ☰ <span>Цэс</span>
      </button>
      {sidebarOpen && <div className={`dashboard-backdrop${sidebarOpen ? ' is-open' : ''}`} onClick={() => setSidebarOpen(false)} />}
      <nav id="dashboard-sections" className={`dashboard-sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Хэсгүүд">
        <div className="dashboard-sidebar-brand">
          <p className="dashboard-section-label">СУРАЛЦАХ ОРЧИН</p>
        </div>
        <ul className="dashboard-sidebar-list">
          {sections.map(s => (
            <li key={s.key}>
              <button type="button" className={`dashboard-sidebar-item${active === s.key ? ' is-active' : ''}`} aria-current={active === s.key ? 'page' : undefined} onClick={() => go(s.key)}>
                <span className="dashboard-item-icon"><DesignIcon name={s.key === 'goal' ? 'imgTarget' : s.key === 'subjects' ? 'imgBookOpen' : 'imgTimer'} screen="daily" size={18} /></span>
                {s.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="dashboard-sidebar-divider"></div>
        <div className="dashboard-sidebar-user">
          <div className="dashboard-user-info">
            <div className="dashboard-user-avatar">{name ? name.slice(0,1).toUpperCase() : 'У'}</div>
            <div className="dashboard-user-meta">
              <div className="dashboard-user-name">{name || 'Зочин'}</div>
              <div className="dashboard-user-sub">{user?.email || 'Суралцагч'}</div>
            </div>
          </div>
          <div className="dashboard-account-actions">
            <div className="dashboard-theme-toggle" role="group" aria-label="Өнгөний горим">
              <button type="button" aria-pressed={!dark} onClick={() => applyTheme(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></svg>
                Гэрэлтэй
              </button>
              <button type="button" aria-pressed={dark} onClick={() => applyTheme(true)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
                Харанхуй
              </button>
            </div>
            {user && <button type="button" className="dashboard-sidebar-link dashboard-signout" onClick={async () => { setSidebarOpen(false); await getSupabase()?.auth.signOut(); }}>Гарах</button>}
          </div>
        </div>
      </nav>

      <div className="dashboard-body">
        <main className="dashboard-main">
          {active === 'goal' && <>
            <div className="dashboard-heading"><div><p className="date-label">{date || 'ӨНӨӨДРИЙН БЭЛТГЭЛ'}</p><h1>Сайн уу{name ? `, ${name}` : ''}<span className="greeting-smile"> :)</span></h1><p>Өнөөдрийн жижиг алхам чинь маргаашийн ахиц.</p></div>{streak.current > 0 && <span className="streak-pill">{streak.current} өдөр дараалан суралцлаа ↗</span>}</div>
            <div className="continue-blue"><ContinueLearning /><DesignIcon name="imgRadical" size={32} screen="daily" className="continue-decoration" /></div>
            <div className="practice-stats"><div><strong>{ready && available ? checked : '—'}</strong><span>нийт бодсон</span></div><div><strong>{ready && available ? correct : '—'}</strong><span>зөв хариулсан</span></div><div><strong>{ready && available && checked ? `${Math.round(correct / checked * 100)}%` : '—'}</strong><span>зөв хариултын хувь</span></div><p>Сүүлийн 30 хоногийн дасгалын үзүүлэлт.<br />Жишиг шалгалтын дүнг оруулаагүй.</p></div>
            <TopicInsights view="summary" />
            <div className="shortcut-grid"><Link href="/review" className="learning-shortcut"><div><DesignIcon name="imgRotateCcw" screen="daily" /><span><strong>{review.ready && review.available ? reviewCount : '—'}</strong> асуулт</span></div><h3>Алдсан асуултууд <DesignIcon name="imgArrowUpRight1" screen="daily" size={17} /></h3><p>Алдаагаа ойлгоод, дахин оролдоорой.</p></Link><Link href="/bookmarks" className="learning-shortcut"><div><DesignIcon name="imgBookmark" screen="daily" /><span><strong>{bookmarks.ready && bookmarks.available ? bookmarks.ids.length : '—'}</strong> асуулт</span></div><h3>Хадгалсан асуултууд <DesignIcon name="imgArrowUpRight1" screen="daily" size={17} /></h3><p>Чухал гэж тэмдэглэсэн асуултууд чинь.</p></Link></div>
            <HistoryPanel />
          </>}
          {active === 'subjects' && <>
            <div className="dashboard-heading subjects-heading"><div><p className="blue-label">МЭДЛЭГЭЭ БҮТЭЭХ ОРОН ЗАЙ</p><h1>Өнөөдөр юу сурах вэ?</h1><p>{SUBJECTS.length} хичээл. {total} боломж. Сонирхсон хичээлээсээ эхлээрэй.</p></div><div className="total-progress"><strong>{ready && available ? checked : '—'} / {total}</strong><span>сүүлийн 30 хоногт бодсон асуулт</span></div></div>
            <div className="subject-continue"><ContinueLearning /></div>
            <div className="subject-toolbar"><div className="filter-tabs" aria-label="Хичээл шүүх">{[['all', `Бүх хичээл · ${SUBJECTS.length}`], ['started', `Эхэлсэн · ${started}`], ['new', `Эхлээгүй · ${SUBJECTS.length - started}`]].map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}</div><label className="subject-search"><DesignIcon name="imgSearch" screen="subjects" size={18} /><span className="sr-only">Хичээл хайх</span><input type="search" placeholder="Хичээл хайх..." value={search} onChange={event => setSearch(event.target.value)} /></label></div>
            <div className="subject-card-grid">{filtered.map(s => { const done = subjectChecked(s.key); const percent = Math.round(done / counts[s.key].count * 100); return <Link key={s.key} href={`/subject/${s.key}`} className="learning-subject-card"><div className="subject-card-top"><span className="subject-design-tile"><DesignIcon name={s.key === 'math' ? 'imgRadical1' : subjectDesignIcons[s.key]} screen="subjects" size={25} /></span><small>{counts[s.key].count} асуулт</small></div><div><h2>{s.label}</h2><p>{descriptions[s.key]}</p></div><div className="subject-card-progress"><span>{done ? `${done} / ${counts[s.key].count} бодсон` : 'Эхлээгүй'}</span><span>{percent}%</span><span className="progress-track"><span style={{ width: `${percent}%` }} /></span></div><div className="subject-card-action">{done ? 'Үргэлжлүүлэх' : 'Дасгал эхлэх'}<DesignIcon name="imgArrowUpRight1" screen="subjects" size={17} /></div></Link>; })}</div>{filtered.length === 0 && <p role="status" className="empty-search">Тохирох хичээл олдсонгүй. Хайлт эсвэл шүүлтүүрээ өөрчлөөрэй.</p>}
            <aside className="learning-tip"><DesignIcon name="imgLightbulb" screen="subjects" size={28} /><div><h3>Мэдэхгүй байх нь эхлэх шалтгаан.</h3><p>Асуулт бүрийн хариу, тайлбарыг уншаад ойлголтоо бататгаарай. Алдсан асуултуудаа өдрийн дасгал хэсгээс дахин бодож болно.</p></div><Link className="text-link" href="/review">Алдсан асуулт руу ↗</Link></aside>
          </>}
          {active === 'mock' && <>
            <section className="mock-hero"><div><p className="blue-label">МЭДЛЭГЭЭ ШАЛГАХ ЦАГ</p><h1>Бодит шалгалтын өмнө<br />өөрийгөө нэг сориод үз.</h1><p>Хугацаагаа төлөвлөж, хариултаа өөрөө сонго. Шалгалтаа дуусгасны дараа дүн, зөв хариу болон тайлбараа хараарай.</p></div><div className="mock-clock"><img src="/figma/6c7bf.svg" width="200" height="200" alt="" /><img src="/figma/5012b.svg" width="193.969" height="200" alt="" /><strong>{minutes}:00</strong><span>ТӨВЛӨР. БОД. ШАЛГА.</span></div></section>
            <div className="exam-steps">{[['01', 'Хичээлээ сонго', 'Хугацаагаа тохируулаад, бэлэн үедээ эхлэ.'], ['02', 'Хугацаандаа ажилла', 'Асуултаа бодоод, хариултаа шалгаарай.'], ['03', 'Дүнгээ задлан хар', 'Дуусмагц зөв, буруу хариултаа нягтал.']].map(([n, title, text]) => <div key={n}><strong>{n}</strong><span><b>{title}</b><small>{text}</small></span></div>)}</div>
            <div className="exam-duration"><DesignIcon name="imgTimer" screen="mock" /><div><h3>Өөрийн хугацаагаа сонго</h3><p>Доорх бүх жишиг шалгалтад энэ хугацаа үйлчилнэ.</p></div><div className="duration-options" aria-label="Шалгалтын хугацаа">{[60, 90, 120].map(n => <button type="button" key={n} aria-pressed={minutes === n} onClick={() => setMinutes(n)}>{n} минут</button>)}</div></div>
            <div className="section-heading exam-heading"><h2>Аль хичээлээр өөрийгөө сорих вэ?</h2><p>{SUBJECTS.length} хичээл · Хугацаатай жишиг шалгалт</p></div>
            <div className="subject-card-grid exam-card-grid">{SUBJECTS.map(s => <article className="exam-card" key={s.key}><h3><DesignIcon name={subjectDesignIcons[s.key]} screen="mock" size={22} />{s.label}</h3><p className="exam-question-count"><strong>{MOCK_COUNTS[s.key]}</strong><span>асуулт</span></p><p className="exam-card-time"><DesignIcon name="imgClock3" screen="mock" size={15} />{minutes} минут · Хугацаатай</p><Link className="exam-start" href={`/mock/${s.key}?minutes=${minutes}&q=1`}>Шалгалт эхлэх <DesignIcon name="imgArrowUpRight" screen="mock" size={17} /></Link></article>)}</div>
            <aside className="learning-tip exam-result-note"><span className="result-icon"><DesignIcon name="imgChartNoAxesCombined" screen="mock" size={28} /></span><div><h3>Шалгалтын дүнгээ түүхээс хараарай.</h3><p>Нэвтэрсэн үед оноо, хариулсан асуултын тоо хадгалагдана. Дуусмагц хариултын задаргааг үзээрэй.</p></div><p className="lime-note">Жишиг шалгалтын асуултууд өдрийн зорилгод тооцогдохгүй.</p></aside>
          </>}
        </main>
      </div>
    </div>
  );
}
