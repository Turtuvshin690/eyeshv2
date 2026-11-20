import Link from 'next/link';

export default function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Монгол ЭЕШ — нүүр хуудас">
      <svg className="brand-logo" viewBox="-16 -8 180 150" role="img" aria-label="YESH">
        <g fill="currentColor">
          <polygon points="20,0 52,0 77,39 59,57" />
          <polygon points="-8,86 40,134 156,0 126,0 40,102 8,70" />
          <polygon points="97,72 97,118 69,101" />
        </g>
      </svg>
    </Link>
  );
}
