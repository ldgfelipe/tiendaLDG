// Utilidades compartidas para el blog (cliente y servidor)

export const BLOG_CATEGORIES = [
  'Guías',
  'Comparativas',
  'Reseñas',
  'Tendencias',
  'Trucos',
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

/** Convierte un texto en un slug SEO-friendly (sin acentos ni caracteres especiales) */
export function slugify(text: string): string {
  return (
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'articulo'
  );
}

/** Quita etiquetas HTML y normaliza espacios */
export function stripHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Calcula minutos de lectura (~200 palabras por minuto) */
export function calculateReadTime(content: string): number {
  const words = stripHtml(content).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
