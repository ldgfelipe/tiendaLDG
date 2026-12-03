'use client';

import { useState } from 'react';

interface NewsletterFormProps {
  source?: string;
}

export default function NewsletterForm({ source = 'blog' }: NewsletterFormProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'No se pudo completar la suscripción');
      }

      setMessage(data.message || '¡Gracias por suscribirte!');
      setEmail('');
    } catch (err: any) {
      setError(err.message || 'No se pudo completar la suscripción');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
        <input
          type="email"
          name="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Tu email..."
          aria-label="Correo electrónico"
          className="flex-1 px-4 py-3 rounded-full text-gray-800 focus:outline-none focus:ring-2 focus:ring-white/70"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-white text-indigo-600 px-6 py-3 rounded-full font-bold hover:opacity-90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Enviando…' : 'Suscribirse'}
        </button>
      </form>

      <div aria-live="polite" className="mt-3 min-h-[1.25rem]">
        {message && <p className="text-sm font-medium text-emerald-100">✅ {message}</p>}
        {error && <p className="text-sm font-medium text-red-100">⚠️ {error}</p>}
      </div>
    </div>
  );
}
