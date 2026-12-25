'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/components/AdminAuthWrapper';
import { BLOG_CATEGORIES } from '@/lib/blog-utils';
import { getAdminAuthHeaders } from '@/lib/firebase-client';

interface BlogPostItem {
  id?: string;
  title: string;
  slug: string;
  category: string;
  status: string;
  publishedAt?: string;
  readTime?: number;
  featuredImage?: string;
  aiGenerated?: boolean;
}

const statusStyles: Record<string, string> = {
  published: 'bg-green-100 text-green-800',
  draft: 'bg-yellow-100 text-yellow-800',
  archived: 'bg-gray-200 text-gray-700',
};

export default function AdminBlogPage() {
  const { user, loading: authLoading, logout } = useAdminAuth();
  const router = useRouter();
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/admin/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const url = category ? `/api/blog?category=${encodeURIComponent(category)}` : '/api/blog';
        const res = await fetch(url);
        const data = await res.json();
        setPosts(data.posts || []);
      } catch (err) {
        console.error('Error cargando artículos:', err);
        setError('No se pudieron cargar los artículos');
      } finally {
        setLoading(false);
      }
    };
    if (user) load();
  }, [user, category]);

  const handleDelete = async (id?: string) => {
    if (!id || !window.confirm('¿Estás seguro de eliminar este artículo?')) return;
    try {
      const res = await fetch(`/api/blog/${id}`, {
        method: 'DELETE',
        headers: await getAdminAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) setPosts(posts.filter((p) => p.id !== id));
      else throw new Error(data.error);
    } catch (err: any) {
      setError('Error eliminando artículo: ' + err.message);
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

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestión del Blog</h1>
            <p className="text-sm text-gray-500">
              Guías, comparativas, reseñas, tendencias y trucos
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/admin/dashboard"
              className="text-sm text-gray-600 hover:text-indigo-600"
            >
              ← Dashboard
            </Link>
            <button onClick={logout} className="text-sm text-red-600 hover:text-red-800">
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded mb-6">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCategory('')}
              className={`px-4 py-2 rounded-full text-sm ${
                !category ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-200'
              }`}
            >
              Todos
            </button>
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm ${
                  category === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <Link
            href="/admin/blog/new"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            + Nuevo Artículo
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent mx-auto" />
              <p className="mt-4 text-gray-500">Cargando artículos...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg mb-2">No hay artículos todavía</p>
              <p className="text-gray-400 text-sm mb-4">
                Crea tu primera guía, comparativa, reseña, tendencia o truco.
              </p>
              <Link
                href="/admin/blog/new"
                className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg"
              >
                Crear artículo
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Artículo
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Categoría
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Estado
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Fecha
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map((post) => (
                    <tr key={post.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={post.featuredImage || '/images/blog/blog-default.svg'}
                            alt=""
                            className="w-12 h-12 object-cover rounded-lg bg-gray-100"
                          />
                          <div>
                            <p className="font-medium text-gray-900 line-clamp-1">{post.title}</p>
                            <p className="text-xs text-gray-500">/{post.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{post.category}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                            statusStyles[post.status] || statusStyles.draft
                          }`}
                        >
                          {post.status === 'published'
                            ? 'Publicado'
                            : post.status === 'draft'
                              ? 'Borrador'
                              : 'Archivado'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString('es-ES')
                          : '-'}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Link
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          className="text-indigo-600 hover:text-indigo-900 text-sm mr-3"
                        >
                          Ver
                        </Link>
                        <Link
                          href={`/admin/blog/${post.id}/edit`}
                          className="text-blue-600 hover:text-blue-900 text-sm mr-3"
                        >
                          Editar
                        </Link>
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="text-red-600 hover:text-red-900 text-sm"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
