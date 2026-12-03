import type { Metadata } from 'next';
import Link from 'next/link';
import { BlogPost } from '@/types';
import BlogCard from '@/components/BlogCard';
import { blogFirestore } from '@/lib/firebase-admin';
import { BLOG_CATEGORIES } from '@/lib/blog-utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Blog: guías, comparativas y reseñas | TiendaLDG',
  description:
    'Guías de compra, comparativas, reseñas, tendencias y trucos para elegir mejor. Recomendaciones de productos afiliados con IA.',
  alternates: { canonical: '/blog' },
  openGraph: {
    type: 'website',
    title: 'Blog de TiendaLDG',
    description:
      'Guías de compra, comparativas, reseñas, tendencias y trucos para elegir mejor.',
  },
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const activeCategory = searchParams.category || '';
  let posts: BlogPost[] = [];

  try {
    posts = (await blogFirestore.getAll({ status: 'published' })) as unknown as BlogPost[];
    if (activeCategory) {
      posts = posts.filter((post) => post.category === activeCategory);
    }
  } catch (error) {
    console.error('Error cargando artículos del blog:', error);
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Blog de TiendaLDG</h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Guías, comparativas, reseñas, tendencias y trucos para comprar con inteligencia.
          Contenido creado con IA y revisado por nuestro equipo.
        </p>
      </header>

      <nav className="flex gap-3 mb-10 overflow-x-auto pb-4 justify-start md:justify-center">
        <Link
          href="/blog"
          className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            !activeCategory
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-indigo-600 hover:text-white'
          }`}
        >
          Todos
        </Link>
        {BLOG_CATEGORIES.map((cat) => (
          <Link
            key={cat}
            href={`/blog?category=${encodeURIComponent(cat)}`}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeCategory === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-indigo-600 hover:text-white'
            }`}
          >
            {cat}
          </Link>
        ))}
      </nav>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <BlogCard key={post.id || post.slug} post={post} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm">
          <span className="text-5xl">📝</span>
          <p className="text-gray-600 text-lg mt-4 mb-2">
            {activeCategory
              ? `No hay artículos en ${activeCategory} todavía`
              : 'Aún no hay artículos publicados'}
          </p>
          <p className="text-gray-400 text-sm">
            Pronto publicaremos nuevas guías, comparativas y recomendaciones.
          </p>
        </div>
      )}

      <section className="mt-16 bg-indigo-600 text-white rounded-xl p-8 text-center">
        <h2 className="text-3xl font-bold mb-4">¿Quieres más recomendaciones?</h2>
        <p className="mb-6 max-w-md mx-auto">
          Suscríbete a nuestro newsletter y recibe las mejores ofertas directamente en tu email.
        </p>
        <form className="flex gap-4 max-w-md mx-auto">
          <input
            type="email"
            placeholder="Tu email..."
            className="flex-1 px-4 py-3 rounded-full text-gray-800 focus:outline-none"
          />
          <button
            type="submit"
            className="bg-white text-indigo-600 px-6 py-3 rounded-full font-bold hover:opacity-90 transition-colors"
          >
            Suscribirse
          </button>
        </form>
      </section>
    </div>
  );
}
