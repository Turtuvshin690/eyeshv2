import Link from 'next/link';
export default function Brand() {
  return <Link href="/" className="brand" aria-label="Монгол ЭЕШ — нүүр хуудас"><img src="/logo.png" alt="" width={40} height={40} className="brand-mark" /><span><span className="brand-name">Монгол ЭЕШ</span><span className="brand-caption">ДАСГАЛ</span></span></Link>;
}
