import type { Metadata, Viewport } from 'next';
import { GeistMono } from 'geist/font/mono';
import Shell from '@/components/Shell';
import { me, papers } from '@/content/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://krishna-mohan-ai.vercel.app'),
  title: {
    default: 'Krishna Mohan — Applied Scientist, ML & Software Engineer',
    template: '%s',
  },
  description:
    'Krishna Mohan trains models, then builds what runs them. Applied Scientist Intern at Amazon (Aug–Dec 2026), ex-MrMed, 3 peer-reviewed papers (Springer, IEEE), 1 first-author VLM safety paper under review.',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: 'https://krishna-mohan-ai.vercel.app/',
    siteName: 'Krishna Mohan',
    title: 'Krishna Mohan — Applied Scientist, ML & Software Engineer',
    description: 'I train models, then build what runs them. Experience, ML systems, and published research.',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Krishna Mohan portfolio' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Krishna Mohan — Applied Scientist, ML & Software Engineer',
    description: 'I train models, then build what runs them.',
    images: ['/og.jpg'],
  },
  icons: { icon: '/icon.svg' },
};
export const viewport: Viewport = { themeColor: '#ffffff' };

// Before first paint: decide whether motion and the intro run, so nothing flashes.
// If the scripts never arrive, fall back to the plain, readable page.
const boot = `(function(){var d=document.documentElement,r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r)d.classList.add('motion');
if(!r&&location.pathname==='/'&&!location.hash){d.classList.add('intro-on');history.scrollRestoration='manual'}
setTimeout(function(){if(!d.classList.contains('ready'))d.classList.remove('motion','intro-on')},4000)})()`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      name: me.name,
      url: 'https://krishna-mohan-ai.vercel.app/',
      email: `mailto:${me.email}`,
      jobTitle: 'Applied Scientist, ML & Software Engineer',
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'JECRC University' },
      sameAs: me.links.map((l) => l.href),
    },
    ...papers
      .filter((p) => p.href && p.venue.includes('2023'))
      .map((p) => ({
        '@type': 'ScholarlyArticle',
        headline: p.title,
        url: p.href,
        isPartOf: p.venue,
        author: (p.authors ?? me.name).split(', ').map((name) => ({ '@type': 'Person', name })),
      })),
  ],
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistMono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        {children}
        <Shell />
      </body>
    </html>
  );
}
