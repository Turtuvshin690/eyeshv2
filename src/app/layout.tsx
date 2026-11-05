import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Монгол ЭЕШ дасгал',
  description: '10 хичээл, 1000 асуулт. Хариултаа шалгаад тайлбарыг шууд хар.',
};

export const viewport: Viewport = {
  themeColor: '#f7f7f0',
};

// Applied before paint so there is no white flash.
const themeScript = `try{var d=localStorage.getItem('theme')==='dark';document.documentElement.classList.toggle('dark',d);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',d?'#151b19':'#f7f7f0');}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-[100dvh] font-sans text-ink antialiased">
        <Header />
        <main className="site-container site-main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
