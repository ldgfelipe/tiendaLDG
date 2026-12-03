import { NextRequest } from 'next/server';
import { buildUrlSet, xmlResponse } from '@/lib/seo';
import { getProductEntries, chunkEntries } from '@/lib/sitemap-data';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const pageParam = Number(request.nextUrl.searchParams.get('page') || '1');
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;

  try {
    const products = await getProductEntries();
    const chunks = chunkEntries(products);

    if (page > chunks.length) {
      return xmlResponse(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n`,
        404
      );
    }

    return xmlResponse(buildUrlSet(chunks[page - 1] || []));
  } catch (error) {
    console.error('Error generando sitemap de productos:', error);
    return xmlResponse(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n`,
      500
    );
  }
}
