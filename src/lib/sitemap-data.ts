// Datos para los sitemaps. Solo se importa desde el servidor (usa firebase-admin).
import { productFirestore, blogFirestore } from '@/lib/firebase-admin';
import { toIsoDate } from '@/lib/seo';
import type { SitemapEntry } from '@/lib/seo';

/** Límite de URLs por archivo de sitemap (Google permite hasta 50.000). */
export const URLS_PER_SITEMAP = 5000;

export const STATIC_PAGES: SitemapEntry[] = [
  { loc: '/', changefreq: 'daily', priority: 1.0 },
  { loc: '/products', changefreq: 'daily', priority: 0.9 },
  { loc: '/blog', changefreq: 'daily', priority: 0.9 },
  { loc: '/contact', changefreq: 'monthly', priority: 0.3 },
  { loc: '/terminos', changefreq: 'yearly', priority: 0.2 },
  { loc: '/privacidad', changefreq: 'yearly', priority: 0.2 },
  { loc: '/afiliados', changefreq: 'yearly', priority: 0.2 },
];

export async function getProductEntries(): Promise<SitemapEntry[]> {
  const products = await productFirestore.getAll();
  return products.map((product: any) => ({
    loc: `/product/${product.id}`,
    lastmod: toIsoDate(product.updatedAt || product.lastUpdated || product.createdAt),
    changefreq: 'weekly' as const,
    priority: 0.8,
  }));
}

export async function getBlogEntries(): Promise<SitemapEntry[]> {
  const posts = await blogFirestore.getAll({ status: 'published' });
  return posts.map((post: any) => ({
    loc: `/blog/${post.slug}`,
    lastmod: toIsoDate(post.updatedAt || post.publishedAt),
    changefreq: 'monthly' as const,
    priority: 0.7,
  }));
}

export function chunkEntries<T>(items: T[], size = URLS_PER_SITEMAP): T[][] {
  if (items.length === 0) return [];
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}
