'use client';

import { useEffect, useState } from 'react';
import BlogForm from '@/components/BlogForm';
import { BlogPost } from '@/types';

export default function AdminEditBlogPage({ params }: { params: { id: string } }) {
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/blog/${params.id}`);
        const data = await res.json();
        if (data.success) setPost(data.post);
        else setError(data.error || 'Artículo no encontrado');
      } catch (err) {
        setError('No se pudo cargar el artículo');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Artículo no encontrado'}</p>
          <a href="/admin/blog" className="text-indigo-600">
            Volver al blog
          </a>
        </div>
      </div>
    );
  }

  return <BlogForm initial={post} mode="edit" />;
}
