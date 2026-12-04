'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/components/AdminAuthWrapper';
import { absoluteUrl } from '@/lib/seo';

const URLS_PER_SITEMAP = 5000;
const STATIC_URLS = 4;

interface Analysis {
  status?: number;
  sitemaps?: number;
  urls?: number;
  error?: string;
}

export default function AdminSeoPage() {
  const { user, loading: authLoading, logout } = useAdminAuth();
  const router = useRouter();

  const [products, setProducts] = useState(0);
  const [posts, setPosts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/admin/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    Promise.all([fetch('/api/products'), fetch('/api/blog?status=published')])
      .then(async ([productsRes, postsRes]) => {
        const productsData = await productsRes.json();
        const postsData = await postsRes.json();
        setProducts((productsData.products || []).length);
        setPosts((postsData.posts || []).length);
      })
      .catch((error) => console.error('Error cargando datos SEO:', error))
      .finally(() => setLoading(false));
  }, [user]);

  const analyzeSitemap = async () => {
    setAnalyzing(true);
    setAnalysis(null);
    try {
      const res = await fetch('/sitemap.xml', { cache: 'no-store' });
      const xml = await res.text();
      setAnalysis({
        status: res.status,
        sitemaps: (xml.match(/<sitemap>/g) || []).length,
        urls: (xml.match(/<url>/g) || []).length,
      });
    } catch (error: any) {
      setAnalysis({ error: error.message || 'No se pudo leer el sitemap' });
    } finally {
      setAnalyzing(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!user) return null;

  const productChunks = Math.ceil(products / URLS_PER_SITEMAP);
  const postChunks = Math.ceil(posts / URLS_PER_SITEMAP);
  const totalUrls = STATIC_URLS + products + posts;

  const sitemapIndex = absoluteUrl('/sitemap.xml');
  const productsSitemap = absoluteUrl('/sitemap-products.xml?page=1');
  const blogSitemap = absoluteUrl('/sitemap-blog.xml?page=1');
  const pagesSitemap = absoluteUrl('/sitemap-pages.xml');
  const robotsUrl = absoluteUrl('/robots.txt');

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">SEO y Sitemap</h1>
            <p className="text-sm text-gray-500">
              Posicionamiento en Google y análisis de URLs indexables
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard" className="text-sm text-gray-600 hover:text-indigo-600">
              ← Dashboard
            </Link>
            <button onClick={logout} className="text-sm text-red-600 hover:text-red-800">
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-6">
        {/* Resumen */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">Productos</p>
            <p className="text-3xl font-bold text-purple-600">{loading ? '…' : products}</p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">Artículos publicados</p>
            <p className="text-3xl font-bold text-indigo-600">{loading ? '…' : posts}</p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">URLs en sitemap</p>
            <p className="text-3xl font-bold text-emerald-600">
              {loading ? '…' : totalUrls}
            </p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">Archivos de sitemap</p>
            <p className="text-3xl font-bold text-blue-600">
              {loading ? '…' : 1 + productChunks + postChunks}
            </p>
          </div>
        </section>

        {/* Sitemap principal */}
        <section className="bg-white rounded-lg shadow p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Sitemap principal</h2>
              <p className="text-sm text-gray-500 mt-1">
                Esta es la URL que debes registrar en Google Search Console.
              </p>
              <a
                href={sitemapIndex}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block font-mono text-sm text-indigo-600 hover:text-indigo-800 underline break-all"
              >
                {sitemapIndex}
              </a>
            </div>
            <div className="flex gap-2">
              <button
                onClick={analyzeSitemap}
                disabled={analyzing}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm disabled:opacity-50"
              >
                {analyzing ? 'Analizando…' : 'Analizar sitemap'}
              </button>
              <a
                href={sitemapIndex}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-5 py-2 rounded-lg text-sm"
              >
                Abrir
              </a>
            </div>
          </div>

          {analysis && (
            <div
              className={`mt-4 p-4 rounded-lg text-sm ${
                analysis.error
                  ? 'bg-red-50 text-red-700'
                  : 'bg-emerald-50 text-emerald-800'
              }`}
            >
              {analysis.error ? (
                <p>Error: {analysis.error}</p>
              ) : (
                <p>
                  ✅ Respuesta HTTP <strong>{analysis.status}</strong> · Sitemaps hijos:{' '}
                  <strong>{analysis.sitemaps}</strong> · URLs detectadas:{' '}
                  <strong>{analysis.urls}</strong>
                </p>
              )}
            </div>
          )}
        </section>

        {/* Desglose */}
        <section className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold text-gray-900">Desglose de sitemaps</h2>
            <p className="text-sm text-gray-500 mt-1">
              Se dividen automáticamente en lotes de {URLS_PER_SITEMAP.toLocaleString('es-ES')} URLs.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Sitemap
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Contenido
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    URLs
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Abrir
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="px-4 py-3 font-mono text-sm">{pagesSitemap}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">Páginas fijas</td>
                  <td className="px-4 py-3 text-sm">{STATIC_URLS}</td>
                  <td className="px-4 py-3 text-right">
                    <a
                      href={pagesSitemap}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-800 text-sm"
                    >
                      Ver
                    </a>
                  </td>
                </tr>
                {productChunks > 0 ? (
                  Array.from({ length: productChunks }).map((_, index) => {
                    const page = index + 1;
                    const count =
                      page < productChunks ? URLS_PER_SITEMAP : products - URLS_PER_SITEMAP * index;
                    const loc = absoluteUrl(`/sitemap-products.xml?page=${page}`);
                    return (
                      <tr key={`product-${page}`} className="border-b">
                        <td className="px-4 py-3 font-mono text-sm">{loc}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          Productos (lote {page})
                        </td>
                        <td className="px-4 py-3 text-sm">{count}</td>
                        <td className="px-4 py-3 text-right">
                          <a
                            href={loc}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-800 text-sm"
                          >
                            Ver
                          </a>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr className="border-b">
                    <td className="px-4 py-3 font-mono text-sm">{productsSitemap}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      Sin productos todavía
                    </td>
                    <td className="px-4 py-3 text-sm">0</td>
                    <td className="px-4 py-3 text-right text-gray-300 text-sm">—</td>
                  </tr>
                )}
                {postChunks > 0 ? (
                  Array.from({ length: postChunks }).map((_, index) => {
                    const page = index + 1;
                    const count =
                      page < postChunks ? URLS_PER_SITEMAP : posts - URLS_PER_SITEMAP * index;
                    const loc = absoluteUrl(`/sitemap-blog.xml?page=${page}`);
                    return (
                      <tr key={`blog-${page}`} className="border-b">
                        <td className="px-4 py-3 font-mono text-sm">{loc}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          Blog (lote {page})
                        </td>
                        <td className="px-4 py-3 text-sm">{count}</td>
                        <td className="px-4 py-3 text-right">
                          <a
                            href={loc}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-800 text-sm"
                          >
                            Ver
                          </a>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr className="border-b">
                    <td className="px-4 py-3 font-mono text-sm">{blogSitemap}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      Sin artículos publicados todavía
                    </td>
                    <td className="px-4 py-3 text-sm">0</td>
                    <td className="px-4 py-3 text-right text-gray-300 text-sm">—</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Instrucciones */}
        <section className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-3">
            Cómo registrarlo en Google Search Console
          </h2>
          <ol className="list-decimal ml-5 space-y-2 text-sm text-gray-700">
            <li>
              Entra a{' '}
              <a
                href="https://search.google.com/search-console"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 underline"
              >
                Google Search Console
              </a>{' '}
              y agrega tu propiedad (dominio o URL).
            </li>
            <li>
              En el menú lateral, abre <strong>Sitemaps</strong>.
            </li>
            <li>
              Pega <span className="font-mono text-xs bg-gray-100 px-1 py-0.5">sitemap.xml</span> y
              pulsa <strong>Enviar</strong>.
            </li>
            <li>
              Google irá leyendo automáticamente los sitemaps de productos y blog. Cada vez que
              agregues productos o publiques artículos, aparecerán aquí.
            </li>
          </ol>
          <p className="mt-4 text-sm text-gray-500">
            Robots.txt:{' '}
            <a
              href={robotsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-indigo-600 hover:text-indigo-800 underline break-all"
            >
              {robotsUrl}
            </a>
          </p>
          <p className="mt-2 text-xs text-gray-400">
            Los sitemaps se regeneran en cada petición y se cachean solo 60 segundos en el CDN.
            Al guardar un producto o publicar un artículo aparece automáticamente; si no lo ves,
            pulsa «Analizar sitemap» o espera un minuto.
          </p>
        </section>
      </main>
    </div>
  );
}
