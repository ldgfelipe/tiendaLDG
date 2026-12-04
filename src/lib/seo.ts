// Utilidades SEO compartidas (cliente y servidor). No importar firebase-admin aquí.

export const FALLBACK_SITE_URL = 'https://tiendaldg.store';

/** Valida una URL absoluta y descarta localhost para no generar canonicals erróneos en producción. */
function sanitizeSiteUrl(value?: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return null;
    return url.origin;
  } catch {
    return null;
  }
}

/**
 * URL base del sitio.
 * Se puede sobrescribir con NEXT_PUBLIC_SITE_URL cuando se conecte un dominio propio.
 * En producción, si la variable apunta a localhost, se usa tiendaldg.store.
 */
export const SITE_URL =
  sanitizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) || FALLBACK_SITE_URL;

export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

export function toIsoDate(value: any): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function buildUrlSet(entries: SitemapEntry[]): string {
  const urls = entries
    .map((entry) => {
      const lines = [`    <loc>${escapeXml(absoluteUrl(entry.loc))}</loc>`];
      if (entry.lastmod) lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);
      if (entry.changefreq) lines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
      if (typeof entry.priority === 'number') {
        lines.push(`    <priority>${entry.priority.toFixed(1)}</priority>`);
      }
      return `  <url>\n${lines.join('\n')}\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildSitemapIndex(
  entries: Array<{ loc: string; lastmod?: string }>
): string {
  const sitemaps = entries
    .map((entry) => {
      const lines = [`    <loc>${escapeXml(absoluteUrl(entry.loc))}</loc>`];
      if (entry.lastmod) lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);
      return `  <sitemap>\n${lines.join('\n')}\n  </sitemap>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemaps}\n</sitemapindex>\n`;
}

export function xmlResponse(xml: string, status = 200): Response {
  return new Response(xml, {
    status,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      // Los sitemaps se generan desde Firestore en cada petición.
      // Caché corta (60 s) para que productos y artículos nuevos aparezcan casi al instante,
      // sin castigar la base de datos con cada visita de los rastreadores.
      'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
