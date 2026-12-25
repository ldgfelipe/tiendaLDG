'use client';

import { useState } from 'react';

const LIGHTNING_ADDRESS = 'ldgfelipecarrera@blink.sv';

// Botón discreto de propina Lightning al final de los artículos del blog.
// Sin promesas ni presión: solo la dirección visible y copiable.
export default function LightningDonation() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(LIGHTNING_ADDRESS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="Propina en satoshis por Lightning"
      className="mt-12 rounded-lg border border-amber-200 bg-amber-50 px-4 py-4 text-center"
    >
      <p className="text-sm font-medium text-gray-800">
        ¿Te sirvió esta reseña? Deja una propina en satoshis ⚡
      </p>
      <p className="mt-1 text-xs text-gray-500">
        Por Lightning Network, el monto que tú quieras.
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <a
          href={`lightning:${LIGHTNING_ADDRESS}`}
          className="rounded-md bg-amber-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-600"
        >
          {LIGHTNING_ADDRESS}
        </a>
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium text-amber-700 hover:bg-amber-100"
        >
          {copied ? '¡Copiada!' : 'Copiar dirección'}
        </button>
      </div>
    </section>
  );
}
