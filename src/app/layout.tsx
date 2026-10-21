import type { Metadata, Viewport } from 'next';
import { Comfortaa, Nunito } from 'next/font/google';
import Header from '@/components/Header';
import './globals.css';

const comfortaa = Comfortaa({
  subsets: ['latin', 'cyrillic'],
  weight: ['500', '600', '700'],
  variable: '--font-comfortaa',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-nunito',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Монгол ЭЕШ дасгал',
  description: '10 хичээл, 1000 асуулт. Хариултаа шалгаад тайлбарыг шууд хар.',
};

export const viewport: Viewport = {
  themeColor: '#faf6eb',
};

// Applied before paint so there is no white flash.
const themeScript = `try{var s=localStorage.getItem('theme');var d=(s||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark';document.documentElement.classList.toggle('dark',d);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',d?'#12110f':'#faf6eb');}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn" className={`${comfortaa.variable} ${nunito.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-[100dvh] font-sans text-ink antialiased">
        <Header />
        <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-8 sm:pt-10">{children}</main>
      </body>
    </html>
  );
}
