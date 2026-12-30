import type { Metadata, Viewport } from 'next';
import { GeistMono } from 'geist/font/mono';
import Shell from '@/components/Shell';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://krishna-mohan-ai.vercel.app'),
  title: 'Krishna Mohan — Applied scientist, ML and software engineer',
  description: 'Krishna Mohan trains models, then builds what runs them. Applied Scientist Intern at Amazon. Case studies on inference, distributed training and agents, plus published research.',
  openGraph: { type: 'website', title: 'Krishna Mohan', description: 'I train models, then build what runs them.', images: ['/og.jpg'] },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/icon.svg' },
};
export const viewport: Viewport = { themeColor: '#ffffff' };

// Before first paint: decide whether motion and the intro run, so nothing flashes.
// If the scripts never arrive, fall back to the plain, readable page.
const boot = `(function(){var d=document.documentElement,r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r)d.classList.add('motion');
if(!r&&location.pathname==='/'&&!location.hash){d.classList.add('intro-on');history.scrollRestoration='manual'}
setTimeout(function(){if(!d.classList.contains('ready'))d.classList.remove('motion','intro-on')},4000)})()`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistMono.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>{children}<Shell /></body>
    </html>
  );
}
