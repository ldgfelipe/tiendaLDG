import { buildUrlSet, xmlResponse } from '@/lib/seo';
import { STATIC_PAGES } from '@/lib/sitemap-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  return xmlResponse(buildUrlSet(STATIC_PAGES));
}
