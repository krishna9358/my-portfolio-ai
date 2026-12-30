import type { MetadataRoute } from 'next';
import { cases } from '@/content/cases';
import data from '@/content/posts.json';

export const dynamic = 'force-static';

const BASE = 'https://krishna-mohan-ai.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ['', '/work/', '/projects/', '/research/', '/first-principles/', '/about/', '/contact/'];
  const caseRoutes = cases.map((c) => `/${c.area}/${c.slug}/`);
  const postRoutes = data.posts.map((p) => `/first-principles/${p.slug}/`);
  return [...staticRoutes, ...caseRoutes, ...postRoutes].map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: path === '' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : path.startsWith('/work/') || path === '/research/' ? 0.9 : 0.7,
  }));
}
