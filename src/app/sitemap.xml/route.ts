import { buildSitemapIndex, xmlResponse } from '@/lib/seo';
import {
  getBlogEntries,
  getProductEntries,
  chunkEntries,
  STATIC_PAGES,
} from '@/lib/sitemap-data';

export const dynamic = 'force-dynamic';

function latestLastmod(entries: Array<{ lastmod?: string }>): string | undefined {
  return entries.reduce<string | undefined>((latest, entry) => {
    if (!entry.lastmod) return latest;
    if (!latest || entry.lastmod > latest) return entry.lastmod;
    return latest;
  }, undefined);
}

export async function GET() {
  const entries: Array<{ loc: string; lastmod?: string }> = [
    { loc: '/sitemap-pages.xml', lastmod: latestLastmod(STATIC_PAGES) },
  ];

  try {
    const [products, posts] = await Promise.all([getProductEntries(), getBlogEntries()]);

    chunkEntries(products).forEach((chunk, index) => {
      entries.push({
        loc: `/sitemap-products.xml?page=${index + 1}`,
        lastmod: latestLastmod(chunk),
      });
    });

    chunkEntries(posts).forEach((chunk, index) => {
      entries.push({
        loc: `/sitemap-blog.xml?page=${index + 1}`,
        lastmod: latestLastmod(chunk),
      });
    });
  } catch (error) {
    console.error('Error generando el índice del sitemap:', error);
  }

  return xmlResponse(buildSitemapIndex(entries));
}
