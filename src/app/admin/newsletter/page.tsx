'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/components/AdminAuthWrapper';

interface Subscriber {
  id: string;
  email: string;
  subscriptionDate?: string;
  source?: string;
  status: 'active' | 'unsubscribed' | 'bounced';
}

const STATUS_LABELS: Record<string, string> = {
  active: 'Activo',
  unsubscribed: 'Desuscrito',
  bounced: 'Rebotado',
};

const STATUS_STYLES: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-800',
  unsubscribed: 'bg-gray-200 text-gray-700',
  bounced: 'bg-red-100 text-red-700',
};

function formatDate(value?: string): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminNewsletterPage() {
  const { user, loading: authLoading, logout } = useAdminAuth();
  const router = useRouter();

  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/admin/login');
  }, [authLoading, user, router]);

  const loadSubscribers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/newsletter', { cache: 'no-store' });
      const data = await res.json();
      setSubscribers(data.subscribers || []);
    } catch (error) {
      console.error('Error cargando suscriptores:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadSubscribers();
  }, [user]);

  const toggleStatus = async (subscriber: Subscriber) => {
    const nextStatus = subscriber.status === 'active' ? 'unsubscribed' : 'active';
    setBusyId(subscriber.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/newsletter/${subscriber.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error al actualizar');
      setSubscribers((current) =>
        current.map((item) =>
          item.id === subscriber.id ? { ...item, status: nextStatus } : item
        )
      );
      setFeedback(
        nextStatus === 'active'
          ? `Suscripción reactivada: ${subscriber.email}`
          : `Suscripción desactivada: ${subscriber.email}`
      );
    } catch (error: any) {
      setFeedback('Error: ' + (error.message || 'No se pudo actualizar'));
    } finally {
      setBusyId(null);
    }
  };

  const removeSubscriber = async (subscriber: Subscriber) => {
    if (!window.confirm(`¿Eliminar definitivamente a ${subscriber.email}?`)) return;
    setBusyId(subscriber.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/newsletter/${subscriber.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error al eliminar');
      setSubscribers((current) => current.filter((item) => item.id !== subscriber.id));
      setFeedback(`Eliminado: ${subscriber.email}`);
    } catch (error: any) {
      setFeedback('Error: ' + (error.message || 'No se pudo eliminar'));
    } finally {
      setBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return subscribers.filter((subscriber) => {
      const matchesSearch = !term || subscriber.email.toLowerCase().includes(term);
      const matchesStatus = !statusFilter || subscriber.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [subscribers, search, statusFilter]);

  const stats = useMemo(
    () => ({
      total: subscribers.length,
      active: subscribers.filter((item) => item.status === 'active').length,
      unsubscribed: subscribers.filter((item) => item.status !== 'active').length,
    }),
    [subscribers]
  );

  const exportCsv = () => {
    const rows = [
      ['Email', 'Fecha de suscripción', 'Origen', 'Estado'],
      ...filtered.map((subscriber) => [
        subscriber.email,
        formatDate(subscriber.subscriptionDate),
        subscriber.source || 'blog',
        STATUS_LABELS[subscriber.status] || subscriber.status,
      ]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `suscriptores-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyActiveEmails = async () => {
    const emails = subscribers
      .filter((subscriber) => subscriber.status === 'active')
      .map((subscriber) => subscriber.email)
      .join(', ');
    if (!emails) {
      setFeedback('No hay suscriptores activos para copiar.');
      return;
    }
    try {
      await navigator.clipboard.writeText(emails);
      setFeedback('Correos activos copiados al portapapeles.');
    } catch {
      setFeedback('No se pudo copiar automáticamente. Usa Exportar CSV.');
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
            <h1 className="text-2xl font-bold text-gray-900">Suscriptores del newsletter</h1>
            <p className="text-sm text-gray-500">
              Correos capturados desde el formulario del blog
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
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">Total suscriptores</p>
            <p className="text-3xl font-bold text-indigo-600">{stats.total}</p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">Activos</p>
            <p className="text-3xl font-bold text-emerald-600">{stats.active}</p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow">
            <p className="text-sm text-gray-500">Desuscritos / rebotados</p>
            <p className="text-3xl font-bold text-gray-500">{stats.unsubscribed}</p>
          </div>
        </section>

        <section className="bg-white rounded-lg shadow p-4">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por email…"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            >
              <option value="">Todos los estados</option>
              <option value="active">Activos</option>
              <option value="unsubscribed">Desuscritos</option>
              <option value="bounced">Rebotados</option>
            </select>
            <button
              onClick={loadSubscribers}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm"
            >
              ↻ Actualizar
            </button>
            <button
              onClick={exportCsv}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm"
            >
              ⬇ Exportar CSV
            </button>
            <button
              onClick={copyActiveEmails}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm"
            >
              Copiar activos
            </button>
          </div>

          {feedback && (
            <p className="mt-3 text-sm text-indigo-700 bg-indigo-50 rounded-lg px-3 py-2">
              {feedback}
            </p>
          )}
        </section>

        <section className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="text-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent mx-auto" />
              <p className="mt-4 text-gray-500">Cargando suscriptores…</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <span className="text-4xl">📧</span>
              <p className="mt-3 text-gray-600">
                {subscribers.length === 0
                  ? 'Todavía no hay suscriptores.'
                  : 'Ningún suscriptor coincide con el filtro.'}
              </p>
              {subscribers.length === 0 && (
                <p className="text-sm text-gray-400 mt-1">
                  Los correos aparecerán aquí cuando alguien use el formulario en /blog.
                </p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Email
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Fecha
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Origen
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Estado
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((subscriber) => (
                    <tr key={subscriber.id} className="border-t">
                      <td className="px-4 py-3 text-sm text-gray-900 font-medium break-all">
                        {subscriber.email}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                        {formatDate(subscriber.subscriptionDate)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{subscriber.source || 'blog'}</td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${
                            STATUS_STYLES[subscriber.status] || STATUS_STYLES.active
                          }`}
                        >
                          {STATUS_LABELS[subscriber.status] || subscriber.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => toggleStatus(subscriber)}
                          disabled={busyId === subscriber.id}
                          className="text-sm text-indigo-600 hover:text-indigo-800 mr-4 disabled:opacity-50"
                        >
                          {subscriber.status === 'active' ? 'Desactivar' : 'Reactivar'}
                        </button>
                        <button
                          onClick={() => removeSubscriber(subscriber)}
                          disabled={busyId === subscriber.id}
                          className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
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
        </section>

        <section className="bg-white rounded-lg shadow p-6 text-sm text-gray-600 space-y-2">
          <h2 className="text-lg font-bold text-gray-900">¿Dónde se guardan?</h2>
          <p>
            En Firestore, colección{' '}
            <span className="font-mono bg-gray-100 px-1 py-0.5 rounded">newsletterSubscribers</span>,
            proyecto <span className="font-mono bg-gray-100 px-1 py-0.5 rounded">tiendaldg</span>.
          </p>
          <p>
            También puedes verlos en la consola de Firebase → Firestore Database →{' '}
            <span className="font-mono bg-gray-100 px-1 py-0.5 rounded">newsletterSubscribers</span>.
          </p>
          <p className="text-xs text-gray-400">
            Nota: suscribirse guarda el correo. Para enviar campañas reales hace falta conectar un
            proveedor de email (Resend, SendGrid, Mailchimp, etc.).
          </p>
        </section>
      </main>
    </div>
  );
}
