'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Product } from '@/types';
import { AdminAuthProvider, useAdminAuth } from '@/components/AdminAuthWrapper';
import { getAdminAuthHeaders } from '@/lib/firebase-client';

const CATEGORIES = ['Calzado', 'Ropa', 'Tecnología', 'Hogar', 'Belleza', 'Deportes'];
const PROVIDERS = [
  { value: 'mercadolibre', label: 'Mercado Libre' },
  { value: 'amazon', label: 'Amazon' },
  { value: 'ebay', label: 'eBay' },
  { value: 'walmart', label: 'Walmart' },
  { value: 'other', label: 'Otro' },
];

function EditProductContent({ id }: { id: string }) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [affiliateLink, setAffiliateLink] = useState('');
  const [description, setDescription] = useState('');
  const [provider, setProvider] = useState('mercadolibre');
  const [brand, setBrand] = useState('');
  const [stock, setStock] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        if (!data.success || !data.product) {
          setError(data.error || 'Producto no encontrado');
          return;
        }
        const p: Product = data.product;
        setProduct(p);
        setTitle(p.title || '');
        setPrice(p.price != null ? String(p.price) : '');
        setOriginalPrice(p.originalPrice != null ? String(p.originalPrice) : '');
        setCategory(p.category?.[0] || CATEGORIES[0]);
        setAffiliateLink(p.affiliateLink || '');
        setDescription(p.description || '');
        setProvider((p.affiliateProvider || 'other').toLowerCase());
        setBrand(p.brand || '');
        setStock(p.stock != null ? String(p.stock) : '');
      } catch {
        setError('No se pudo cargar el producto');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const body: Record<string, unknown> = {
        title: title.trim(),
        price: parseFloat(price),
        category: [category],
        affiliateLink: affiliateLink.trim(),
        description,
        affiliateProvider: provider,
        brand: brand.trim() || undefined,
      };
      if (originalPrice.trim() !== '') body.originalPrice = parseFloat(originalPrice);
      if (stock.trim() !== '') body.stock = parseInt(stock, 10);

      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(await getAdminAuthHeaders()),
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'No se pudo guardar el producto');
        return;
      }
      setSaved(true);
    } catch {
      setError('No se pudo guardar el producto');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Producto no encontrado'}</p>
          <a href="/admin/products" className="text-purple-600">Volver a productos</a>
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500';
  const labelCls = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Editar Producto</h1>
          <button
            onClick={() => router.push('/admin/products')}
            className="text-purple-600 hover:text-purple-900 font-medium text-sm"
          >
            ← Volver a productos
          </button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <form onSubmit={handleSave} className="bg-white rounded-lg shadow-sm p-6 space-y-4">
          {error && <p className="text-red-600 text-sm">{error}</p>}
          {saved && <p className="text-green-700 text-sm">Cambios guardados correctamente.</p>}

          <div>
            <label className={labelCls}>Título</label>
            <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Precio (MXN)</label>
              <input
                className={inputCls}
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Precio original (MXN, opcional)</label>
              <input
                className={inputCls}
                type="number"
                step="0.01"
                min="0"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Categoría</label>
              <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Proveedor</label>
              <select className={inputCls} value={provider} onChange={(e) => setProvider(e.target.value)}>
                {PROVIDERS.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Marca</label>
              <input className={inputCls} value={brand} onChange={(e) => setBrand(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Stock (opcional)</label>
              <input
                className={inputCls}
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Enlace de afiliado</label>
            <input
              className={inputCls}
              value={affiliateLink}
              onChange={(e) => setAffiliateLink(e.target.value)}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Descripción</label>
            <textarea
              className={inputCls}
              rows={8}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm"
          >
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </form>
      </main>
    </div>
  );
}

function GuardedEditProduct({ id }: { id: string }) {
  const { loading } = useAdminAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent" />
      </div>
    );
  }
  return <EditProductContent id={id} />;
}

export default function AdminEditProductPage({ params }: { params: { id: string } }) {
  return (
    <AdminAuthProvider>
      <GuardedEditProduct id={params.id} />
    </AdminAuthProvider>
  );
}
