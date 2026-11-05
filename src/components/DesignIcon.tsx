import assets from './figma-assets.json';
export default function DesignIcon({ name, size = 20, screen = 'home', className = '' }: { name: string; size?: number; screen?: keyof typeof assets; className?: string }) {
  const src = (assets[screen] as Record<string, string>)[name];
  if (!src) return null;
  return <img src={src} width={size} height={size} alt="" aria-hidden="true" className={`design-icon ${className}`} />;
}
export const subjectDesignIcons: Record<string, string> = { biology: 'imgSprout', chemistry: 'imgFlaskConical', english: 'imgLanguages', geography: 'imgGlobe', history: 'imgLandmark', math: 'imgRadical', mongolian: 'imgBookOpen', physics: 'imgOrbit', russian: 'imgLanguages', 'social-studies': 'imgUsers' };
