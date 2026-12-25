// Búsqueda de texto compartida (productos y blog).
//
// - Normaliza la consulta: minúsculas y sin acentos, para que buscar
//   «tactica» encuentre «Táctica» y «clip total» encuentre «Clip Total 3».
// - Busca por palabras: todas las palabras de la consulta deben aparecer
//   en el texto, en cualquier orden, no solo como una subcadena contigua.

/** Minúsculas, sin acentos y con espacios normalizados. */
export function normalizeSearchText(text: string): string {
  return (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function searchWords(query: string): string[] {
  return normalizeSearchText(query)
    .split(' ')
    .filter((w) => w.length > 0);
}

/** True si todas las palabras de la consulta aparecen en el texto. */
export function matchesSearch(haystack: string, query: string): boolean {
  const words = searchWords(query);
  if (words.length === 0) return true;
  const hay = normalizeSearchText(haystack);
  return words.every((word) => hay.includes(word));
}

/** Une varios campos en un solo texto buscable. */
export function searchableText(...fields: Array<string | string[] | undefined>): string {
  return fields
    .flatMap((f) => (Array.isArray(f) ? f : [f]))
    .filter(Boolean)
    .join(' ');
}
