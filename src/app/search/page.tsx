import type { Metadata } from 'next';
import Link from 'next/link';
import { Product, BlogPost } from '@/types';
import ProductCard from '@/components/ProductCard';
import BlogCard from '@/components/BlogCard';
import SearchBar from '@/components/SearchBar';
import { productFirestore, blogFirestore } from '@/lib/firebase-admin';
import { matchesSearch, searchableText } from '@/lib/search';
import { BLOG_CATEGORIES } from '@/lib/blog-utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { search?: string };
}): Promise<Metadata> {
  const q = searchParams.search || '';
  return {
    title: q ? `Buscar "${q}" | TiendaLDG` : 'Buscar | TiendaLDG',
    description: q
      ? `Resultados para "${q}" en productos y artículos de TiendaLDG.`
      : 'Busca productos y artículos en TiendaLDG.',
    alternates: { canonical: '/search' },
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { search?: string };
}) {
  const query = (searchParams.search || '').trim();
  let products: Product[] = [];
  let posts: BlogPost[] = [];

  if (query) {
    try {
      const [allProducts, allPosts] = await Promise.all([
        productFirestore.getAll(),
        blogFirestore.getAll({ status: 'published' }),
      ]);
      products = (allProducts as Product[]).filter((p) =>
        matchesSearch(
          searchableText(p.title, p.description, p.seoKeywords, p.category, p.brand),
          query
        )
      );
      posts = (allPosts as unknown as BlogPost[]).filter((post) =>
        matchesSearch(
          searchableText(post.title, post.excerpt, post.tags, post.category),
          query
        )
      );
    } catch (error) {
      console.error('Error buscando:', error);
    }
  }

  const total = products.length + posts.length;

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-10">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          {query ? `Resultados para "${query}"` : 'Buscar en TiendaLDG'}
        </h1>
        <p className="text-lg text-gray-600">
          {query
            ? `${total} ${total === 1 ? 'resultado' : 'resultados'} en productos y artículos del blog.`
            : 'Busca productos, marcas, características y artículos del blog.'}
        </p>
      </header>

      <div className="mb-10">
        <SearchBar placeholder="Busca por nombre, marca o característica..." />
      </div>

      {!query ? (
        <div className="bg-white rounded-xl shadow-sm p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Explora por categoría</h2>
          <div className="flex gap-3 flex-wrap">
            {['Tecnología', 'Ropa', 'Calzado', 'Hogar', 'Belleza', 'Deportes'].map((cat) => (
              <Link
                key={cat}
                href={`/products?category=${encodeURIComponent(cat)}`}
                className="px-4 py-2 border border-gray-300 rounded-full hover:bg-gray-50"
              >
                {cat}
              </Link>
            ))}
          </div>
          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">Artículos por tema</h2>
          <div className="flex gap-3 flex-wrap">
            {BLOG_CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={`/blog?category=${encodeURIComponent(cat)}`}
                className="px-4 py-2 border border-gray-300 rounded-full hover:bg-gray-50"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      ) : total === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-gray-900 text-lg font-medium mb-2">
            No encontramos nada para &ldquo;{query}&rdquo;
          </p>
          <p className="text-gray-500 mb-6">
            Prueba con otra palabra, revisa la ortografía o explora las categorías.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link
              href="/products"
              className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-full"
            >
              Ver todos los productos
            </Link>
            <Link
              href="/blog"
              className="inline-block bg-white border border-gray-300 hover:bg-gray-50 text-gray-900 px-6 py-3 rounded-full"
            >
              Ver todos los artículos
            </Link>
          </div>
        </div>
      ) : (
        <>
          {products.length > 0 && (
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Productos ({products.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {posts.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Artículos del blog ({posts.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {posts.map((post) => (
                  <BlogCard key={post.id || post.slug} post={post} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
