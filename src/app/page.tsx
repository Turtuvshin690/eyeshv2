import Link from 'next/link';
import DesignIcon, { subjectDesignIcons } from '@/components/DesignIcon';
import LearningIllustration from '@/components/LearningIllustration';
import { SUBJECTS } from '@/lib/subjects';
import manifest from '@/data/manifest.json';

export default function HomePage() {
  const total = Object.values(manifest).reduce((sum, item) => sum + item.count, 0);
  return <div className="landing fade-in">
    <section className="landing-hero">
      <div className="hero-copy">
        <p className="eyebrow-pill">ЧИНИЙ ЭЕШ-ИЙН БЭЛТГЭЛ ЭНДЭЭС</p>
        <h1>Том зорилго.<br /><span>Өдөр бүрийн<br />жижиг алхам.</span></h1>
        <p className="hero-description">ЭЕШ-д зүгээр цээжлэх биш, ойлгож бэлдье. {SUBJECTS.length} хичээлийн {total} асуулт, хариу тайлбар — өөрийн хурдаар, өдөр бүр.</p>
        <div className="hero-actions"><Link href="/app" className="btn btn-primary">Дасгалаа эхлэх <DesignIcon name="imgArrowUpRight" /></Link><Link href="/app#subjects" className="btn">Хичээлүүд үзэх</Link></div>
        <p className="hero-note"><DesignIcon name="imgCheck" size={16} />Өдөрт 5, 10 эсвэл 20 асуулт. Сонголт чинийх.</p>
      </div>
      <LearningIllustration />
    </section>
    <section className="landing-stats" aria-label="Дасгалын тухай"><div><strong>{SUBJECTS.length}</strong><span>хичээл, нэг<br />зорилго</span></div><div><strong>{total}</strong><span>дасгалын асуулт</span></div><div><strong>5 / 10 / 20</strong><span>өдрийн зорилго</span></div><div><DesignIcon name="imgBookOpenCheck" size={32} /><span>Асуулт бүрд хариу,<br />тайлбар</span></div></section>
    <section id="how-it-works" className="learning-method">
      <div className="section-heading"><h2>Зүгээр нэг зөв хариу биш.<br />Жинхэнэ ойлголт.</h2><p>Алдаагаа ойлгож, дахин оролдоод, ахицаа<br className="desktop-break" /> харах энгийн хэмнэлийг өөртөө бий болго.</p></div>
      <div className="method-grid">
        <article className="method-card method-goal"><p className="blue-label">01 / ӨӨРӨӨСӨӨ ЭХЭЛ</p><h3>Өөрт таарах хэмнэл</h3><p>Өдрийн зорилгоо сонго. Цөөн ч гэсэн тогтмол хийх нь чухал.</p><div className="sample-goals">{[5, 10, 20].map(n => <Link key={n} href="/app" className={n === 10 ? 'selected' : ''}><strong>{n}</strong><span>асуулт</span></Link>)}</div></article>
        <article className="method-card method-explanation"><p className="blue-label">02 / УЧРЫГ НЬ ОЛ</p><h3>Хариуныхаа цаадахыг ойлго</h3><p>Асуултаа бодож дуусаад тайлбарыг унш. Яагаад гэдгийг мэдвэл дараагийнх нь хялбар.</p><div className="sample-explanation"><strong><DesignIcon name="imgLightbulb" size={18} />Яагаад 2 ба 3 вэ?</strong><p>(x − 2)(x − 3) = 0 гэж задлана. Үржвэр тэг тул x = 2 эсвэл x = 3 байна.</p></div></article>
        <article className="method-card method-review"><p className="blue-label">03 / ДАХИН НЭГ АЛХАМ</p><h3>Алдаагаа ахиц болго</h3><p>Алдсан асуултаа давт. Хэрэгтэйгээ хадгал. Сэдэв бүрийн ахицаа ажигла.</p><div className="sample-tools"><Link href="/bookmarks"><DesignIcon name="imgBookmark" size={18} />Хадгалсан асуултууд</Link><Link href="/review"><DesignIcon name="imgRotateCcw" size={18} />Алдсан асуултууд</Link></div></article>
      </div>
    </section>
    <section id="subjects" className="landing-subjects"><p className="blue-label">{SUBJECTS.length} ХИЧЭЭЛ · ТУС БҮР 100 АСУУЛТ</p><div className="section-heading"><h2>Чиний сонголт, чиний ирээдүй.</h2><Link href="/app#subjects" className="text-link">Бүх хичээлийг үзэх ↗</Link></div><div className="landing-subject-grid">{SUBJECTS.map(s => <Link key={s.key} href={`/subject/${s.key}`}><DesignIcon name={subjectDesignIcons[s.key]} />{s.label}</Link>)}</div></section>
    <section className="mock-callout"><span className="timer-badge"><DesignIcon name="imgTimer" size={32} /></span><div><h3>Бэлэн болсон уу? Өөрийгөө сориод үз.</h3><p>Хугацаатай жишиг шалгалтаар мэдлэгээ шалга. Шалгалтын дүн нь өдрийн дасгалаас тусдаа хадгалагдана.</p></div><Link href="/app#mock" className="btn">Жишиг шалгалт үзэх <DesignIcon name="imgArrowUpRight1" /></Link></section>
    <section className="landing-cta"><div><h2>Маргаашийн өөртөө<br />өнөөдөр нэг алхам өг.</h2><p>Эхний 5 асуултаасаа эхэлье.</p></div><Link href="/app" className="btn btn-lime">Одоо эхлэх <DesignIcon name="imgArrowUpRight1" /></Link></section>
  </div>;
}
