import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { blogFirestore, productFirestore } from '@/lib/firebase-admin';
import { BLOG_CATEGORIES, normalizeArticleHtml } from '@/lib/blog-utils';
import { absoluteUrl } from '@/lib/seo';
import BlogCard from '@/components/BlogCard';
import ProductCard from '@/components/ProductCard';
import AadsBanner from '@/components/AadsBanner';
import LightningDonation from '@/components/LightningDonation';
import ShareButtons from '@/components/ShareButtons';
import { BlogPost, Product } from '@/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  try {
    const post = await blogFirestore.getBySlug(params.slug);
    if (!post) return { title: 'Artículo no encontrado | TiendaLDG' };

    return {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      keywords: post.tags || [],
      alternates: {
        canonical: post.canonicalUrl || absoluteUrl(`/blog/${post.slug}`),
      },
      openGraph: {
        title: post.title,
        description: post.excerpt,
        type: 'article',
        url: absoluteUrl(`/blog/${post.slug}`),
        images: post.featuredImage ? [absoluteUrl(post.featuredImage)] : [],
      },
    };
  } catch {
    return { title: 'Blog | TiendaLDG' };
  }
}

export default async function BlogArticlePage({ params }: { params: { slug: string } }) {
  let post: any = null;
  try {
    post = await blogFirestore.getBySlug(params.slug);
  } catch (error) {
    console.error('Error cargando artículo:', error);
  }

  if (!post || post.status !== 'published') notFound();

  const typedPost = post as BlogPost;

  // Artículos relacionados (misma categoría, excluyendo el actual)
  let relatedPosts: BlogPost[] = [];
  let relatedProducts: Product[] = [];
  try {
    const allPosts = (await blogFirestore.getAll({ status: 'published' })) as unknown as BlogPost[];
    relatedPosts = allPosts
      .filter((p) => p.category === typedPost.category && p.slug !== typedPost.slug)
      .slice(0, 3);

    if (typedPost.relatedProducts?.length) {
      const allProducts = (await productFirestore.getAll()) as unknown as Product[];
      relatedProducts = allProducts.filter((p) => typedPost.relatedProducts?.includes(p.id));
    }
  } catch (error) {
    console.error('Error cargando contenido relacionado:', error);
  }

  const publishedDate = typedPost.publishedAt
    ? new Date(typedPost.publishedAt as any).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: typedPost.title,
    description: typedPost.excerpt,
    datePublished: typedPost.publishedAt,
    author: { '@type': 'Person', name: typedPost.author },
    publisher: { '@type': 'Organization', name: 'TiendaLDG' },
    mainEntityOfPage: absoluteUrl(`/blog/${typedPost.slug}`),
  };

  return (
    <article className="container mx-auto px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-indigo-600">
          Inicio
        </Link>
        <span className="mx-2">/</span>
        <Link href="/blog" className="hover:text-indigo-600">
          Blog
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/blog?category=${encodeURIComponent(typedPost.category)}`}
          className="hover:text-indigo-600"
        >
          {typedPost.category}
        </Link>
      </nav>

      <header className="max-w-3xl mx-auto text-center mb-8">
        <span className="inline-block bg-indigo-600 text-white text-xs px-3 py-1 rounded-full mb-4">
          {typedPost.category}
        </span>
        {typedPost.aiGenerated && (
          <span className="inline-block bg-emerald-600 text-white text-xs px-3 py-1 rounded-full mb-4 ml-2">
            Generado con IA
          </span>
        )}
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          {typedPost.title}
        </h1>
        {typedPost.excerpt && (
          <p className="text-lg text-gray-600 mb-4">{typedPost.excerpt}</p>
        )}
        <div className="flex flex-wrap justify-center items-center gap-3 text-sm text-gray-500">
          <span>Por {typedPost.author}</span>
          <span>•</span>
          <time dateTime={new Date(typedPost.publishedAt as any).toISOString()}>
            {publishedDate}
          </time>
          <span>•</span>
          <span>{typedPost.readTime || 1} min de lectura</span>
        </div>
        <ShareButtons
          url={absoluteUrl(`/blog/${typedPost.slug}`)}
          title={typedPost.title}
          className="mt-5 justify-center"
        />
      </header>

      {/* Publicidad AADS arriba del artículo, tras título e introducción */}
      <div className="max-w-3xl mx-auto mb-10">
        <AadsBanner blockId="2467314" className="" />
      </div>

      {typedPost.featuredImage && (
        <div className="max-w-4xl mx-auto mb-10 rounded-xl overflow-hidden shadow-lg">
          <img
            src={typedPost.featuredImage}
            alt={typedPost.title}
            className="w-full h-64 md:h-96 object-cover"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 max-w-6xl mx-auto">
        {/* Contenido */}
        <div className="lg:col-span-3">
          <div
            className="blog-content bg-white rounded-xl shadow-sm p-6 md:p-10 text-gray-800"
            dangerouslySetInnerHTML={{ __html: normalizeArticleHtml(typedPost.content || '') }}
          />

          {typedPost.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-8">
              {typedPost.tags.map((tag, i) => (
                <span
                  key={i}
                  className="bg-gray-100 text-gray-600 text-sm px-3 py-1 rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
            <strong>Aviso de afiliados:</strong> Algunos enlaces de este artículo son de
            afiliados. Podemos recibir una comisión sin costo adicional para ti.
          </div>

          {/* Productos recomendados en el artículo */}
          {relatedProducts.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Productos mencionados en este artículo
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {relatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          <LightningDonation />
          <AadsBanner />
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-bold text-gray-900 mb-4">Categorías</h3>
            <ul className="space-y-2">
              {BLOG_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/blog?category=${encodeURIComponent(cat)}`}
                    className={`block px-3 py-2 rounded-lg text-sm ${
                      cat === typedPost.category
                        ? 'bg-indigo-50 text-indigo-700 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-xl p-6">
            <h3 className="font-bold text-lg mb-2">¿Listo para elegir?</h3>
            <p className="text-sm text-indigo-100 mb-4">
              Explora todos nuestros productos recomendados y encuentra el ideal para ti.
            </p>
            <Link
              href="/products"
              className="inline-block bg-white text-indigo-700 px-5 py-2 rounded-lg text-sm font-bold hover:opacity-90"
            >
              Ver productos →
            </Link>
          </div>
        </aside>
      </div>

      {/* Más artículos */}
      {relatedPosts.length > 0 && (
        <section className="mt-16">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Más en {typedPost.category}</h2>
            <Link href="/blog" className="text-indigo-600 hover:text-indigo-800 text-sm">
              Ver todos →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {relatedPosts.map((p) => (
              <BlogCard key={p.id || p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
