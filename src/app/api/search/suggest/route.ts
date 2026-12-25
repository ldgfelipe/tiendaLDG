import { NextRequest, NextResponse } from 'next/server';
import { productFirestore, blogFirestore } from '@/lib/firebase-admin';
import { matchesSearch, searchableText } from '@/lib/search';

// Sugerencias reales para el buscador: productos y artículos publicados
// que coinciden con la consulta. Solo devuelve datos públicos (título,
// precio, imagen y URL). No usa OpenAI ni localStorage.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('search') || '').trim();
  if (q.length < 2) return NextResponse.json({ suggestions: [] });

  try {
    const [products, posts] = await Promise.all([
      productFirestore.getAll(),
      blogFirestore.getAll({ status: 'published' }),
    ]);

    const productSuggestions = (products as any[])
      .filter((p) =>
        matchesSearch(
          searchableText(p.title, p.description, p.seoKeywords, p.category, p.brand),
          q
        )
      )
      .slice(0, 4)
      .map((p) => ({
        type: 'product' as const,
        title: p.title,
        subtitle: `Producto · $${p.price}`,
        image: p.image || p.images?.[0] || '',
        url: `/product/${p.id}`,
      }));

    const postSuggestions = (posts as any[])
      .filter((post) =>
        matchesSearch(
          searchableText(post.title, post.excerpt, post.tags, post.category),
          q
        )
      )
      .slice(0, 3)
      .map((post) => ({
        type: 'post' as const,
        title: post.title,
        subtitle: `Artículo · ${post.category}`,
        image: post.featuredImage || '',
        url: `/blog/${post.slug}`,
      }));

    return NextResponse.json({
      suggestions: [...productSuggestions, ...postSuggestions],
    });
  } catch (error) {
    console.error('Error en sugerencias de búsqueda:', error);
    return NextResponse.json({ suggestions: [] });
  }
}
