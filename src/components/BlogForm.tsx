'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { BlogPost } from '@/types';
import { useAdminAuth } from '@/components/AdminAuthWrapper';
import { ImageUploadService, getAdminAuthHeaders } from '@/lib/firebase-client';
import {
  BLOG_CATEGORIES,
  slugify,
  calculateReadTime,
  normalizeArticleHtml,
} from '@/lib/blog-utils';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });
import 'react-quill/dist/quill.snow.css';

const imageService = new ImageUploadService();

interface BlogFormProps {
  initial?: BlogPost | null;
  mode?: 'create' | 'edit';
}

export default function BlogForm({ initial, mode = 'create' }: BlogFormProps) {
  const { user, loading: authLoading, logout } = useAdminAuth();
  const router = useRouter();

  const [title, setTitle] = useState(initial?.title || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [slugEdited, setSlugEdited] = useState(Boolean(initial?.slug));
  const [category, setCategory] = useState(initial?.category || 'Guías');
  const [excerpt, setExcerpt] = useState(initial?.excerpt || '');
  const [content, setContent] = useState(initial?.content || '');
  const [author, setAuthor] = useState(initial?.author || 'TiendaLDG');
  const [tags, setTags] = useState((initial?.tags || []).join(', '));
  const [featuredImage, setFeaturedImage] = useState(
    initial?.featuredImage || '/images/blog/blog-default.svg'
  );
  // Los artículos nuevos se guardan como borrador por defecto: publicar
  // debe ser una decisión explícita, no un descuido del formulario.
  const [status, setStatus] = useState<string>(initial?.status || 'draft');
  const [aiGenerated, setAiGenerated] = useState(Boolean(initial?.aiGenerated));
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription || '');
  const [canonicalUrl, setCanonicalUrl] = useState(initial?.canonicalUrl || '');
  const [relatedProducts, setRelatedProducts] = useState(
    (initial?.relatedProducts || []).join(', ')
  );

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editorMode, setEditorMode] = useState<'visual' | 'html'>('visual');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/admin/login');
  }, [authLoading, user, router]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent mx-auto mb-4" />
          <p className="text-gray-600">Cargando sesión...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugEdited) setSlug(slugify(value));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const url = await imageService.uploadImage(file, `blog/${Date.now()}_${file.name}`);
      setFeaturedImage(ImageUploadService.convertToProxyUrl(url));
    } catch (err: any) {
      setError('No se pudo subir la imagen: ' + (err.message || 'Error desconocido'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const savePost = async () => {
    setError(null);

    if (!title.trim()) {
      setError('El título es obligatorio');
      return;
    }
    if (!content.trim()) {
      setError('El contenido es obligatorio');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug || slugify(title),
        category,
        excerpt: excerpt.trim() || undefined,
        content,
        author: author.trim() || 'TiendaLDG',
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        featuredImage,
        status,
        aiGenerated,
        seoTitle: seoTitle.trim() || title.trim(),
        seoDescription: seoDescription.trim() || excerpt.trim(),
        canonicalUrl: canonicalUrl.trim(),
        relatedProducts: relatedProducts
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean),
        readTime: calculateReadTime(content),
      };

      const url = mode === 'edit' && initial?.id ? `/api/blog/${initial.id}` : '/api/blog';
      const res = await fetch(url, {
        method: mode === 'edit' ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(await getAdminAuthHeaders()),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error guardando el artículo');
      }

      router.push('/admin/blog');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Error guardando el artículo');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none';

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {mode === 'edit' ? 'Editar Artículo' : 'Nuevo Artículo'}
            </h1>
            <p className="text-sm text-gray-500">Blog de TiendaLDG</p>
          </div>
          <button onClick={logout} className="text-sm text-red-600 hover:text-red-800">
            Salir
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded">
            {error}
          </div>
        )}

        {/* Datos principales */}
        <section className="bg-white p-6 rounded-lg shadow space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">📝 Contenido</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título <span className="text-red-500">*</span>
            </label>
            <input
              className={inputClass}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Ej. Mejores zapatillas para correr en 2026"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slug (URL)</label>
              <input
                className={inputClass}
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="mejores-zapatillas-para-correr"
              />
              <p className="text-xs text-gray-500 mt-1">
                Se genera automáticamente desde el título.
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
              <select
                className={inputClass}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Resumen</label>
            <textarea
              className={inputClass}
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Descripción corta que aparece en las tarjetas del blog..."
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Artículo <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setEditorMode('visual')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    editorMode === 'visual'
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  ✏️ Visual
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode('html')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    editorMode === 'html'
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  &lt;/&gt; HTML
                </button>
              </div>
            </div>

            {editorMode === 'visual' ? (
              <ReactQuill
                theme="snow"
                value={content}
                onChange={setContent}
                placeholder="Escribe aquí el artículo completo. Usa encabezados, listas, negritas y enlaces..."
                className="bg-white rounded-lg"
                modules={{
                  toolbar: [
                    [{ header: [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ color: [] }, { background: [] }],
                    [{ list: 'ordered' }, { list: 'bullet' }],
                    [{ align: [] }],
                    ['blockquote', 'code-block'],
                    ['link', 'image'],
                    ['clean'],
                  ],
                }}
              />
            ) : (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={22}
                spellCheck={false}
                placeholder={`<h2>Título de la sección</h2>\n<p>Puedes pegar HTML completo con estilos inline:</p>\n<div style="background:#f5f3ff;border-left:4px solid #6366f1;padding:16px;border-radius:8px">\n  <strong>Nota:</strong> contenido destacado.\n</div>\n<img src="https://..." alt="..." />`}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg font-mono text-sm leading-relaxed focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
              <p className="text-xs text-gray-500">
                Tiempo de lectura estimado: {calculateReadTime(content)} min
              </p>
              <button
                type="button"
                onClick={() => setShowPreview((v) => !v)}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
              >
                {showPreview ? '▲ Ocultar vista previa' : '▼ Mostrar vista previa'}
              </button>
            </div>

            {editorMode === 'visual' && (
              <p className="text-xs text-gray-400 mt-1">
                Tip: cambia a <strong>HTML</strong> si quieres pegar código con un diseño
                personalizado. El editor visual puede simplificar HTML complejo.
              </p>
            )}

            {showPreview && (
              <div className="mt-3">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                  Vista previa
                </p>
                <div
                  className="blog-content bg-white border border-gray-200 rounded-lg p-6 max-h-96 overflow-y-auto"
                  dangerouslySetInnerHTML={{
                    __html:
                      normalizeArticleHtml(content) ||
                      '<p class="text-gray-400">Sin contenido</p>',
                  }}
                />
              </div>
            )}
          </div>
        </section>

        {/* Imagen y metadatos */}
        <section className="bg-white p-6 rounded-lg shadow space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">🖼️ Imagen y metadatos</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Imagen destacada
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="blog-image-upload"
              />
              <label htmlFor="blog-image-upload" className="cursor-pointer">
                <p className="text-gray-600">
                  {uploading ? 'Subiendo imagen...' : 'Haz clic para seleccionar una imagen'}
                </p>
                <p className="text-xs text-gray-400 mt-1">JPG, PNG o WebP - Máximo 5MB</p>
              </label>
            </div>
            {featuredImage && (
              <div className="mt-3 flex items-center gap-3">
                <img
                  src={featuredImage}
                  alt="Vista previa"
                  className="w-28 h-20 object-cover rounded-lg border"
                />
                <button
                  type="button"
                  onClick={() => setFeaturedImage('')}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Quitar imagen
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Autor</label>
              <input
                className={inputClass}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
              <select
                className={inputClass}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="published">Publicado</option>
                <option value="draft">Borrador</option>
                <option value="archived">Archivado</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags <span className="text-gray-400">(separados por comas)</span>
            </label>
            <input
              className={inputClass}
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="running, zapatillas, salud"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              IDs de productos relacionados{' '}
              <span className="text-gray-400">(separados por comas)</span>
            </label>
            <input
              className={inputClass}
              value={relatedProducts}
              onChange={(e) => setRelatedProducts(e.target.value)}
              placeholder="1795799096524, 1795799096525"
            />
          </div>
        </section>

        {/* SEO */}
        <section className="bg-white p-6 rounded-lg shadow space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">🔍 SEO</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Título SEO</label>
              <input
                className={inputClass}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Si se deja vacío usa el título"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">URL canónica</label>
              <input
                className={inputClass}
                value={canonicalUrl}
                onChange={(e) => setCanonicalUrl(e.target.value)}
                placeholder="https://tiendaldg.store/blog/..."
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción SEO
            </label>
            <textarea
              className={inputClass}
              rows={2}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder="Máximo ~160 caracteres"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={aiGenerated}
              onChange={(e) => setAiGenerated(e.target.checked)}
              className="w-4 h-4 accent-indigo-600"
            />
            Generado con IA
          </label>
        </section>

        <div className="flex gap-4 pb-8">
          <button
            onClick={() => router.push('/admin/blog')}
            className="flex-1 bg-gray-200 hover:bg-gray-300 py-3 rounded-lg"
          >
            ← Cancelar
          </button>
          <button
            onClick={savePost}
            disabled={loading || uploading}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg disabled:opacity-50"
          >
            {loading ? 'Guardando...' : mode === 'edit' ? '✓ Guardar Cambios' : '✓ Publicar Artículo'}
          </button>
        </div>
      </main>
    </div>
  );
}
