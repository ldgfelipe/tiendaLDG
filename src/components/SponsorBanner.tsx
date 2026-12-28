'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

// Patrocinadores de TiendaLDG. Para dar de alta uno nuevo, agrega un objeto
// a esta lista con su imagen en public/, título, texto y enlace a su post.
// El banner rota automáticamente cada 6 segundos si hay más de uno.
export interface Sponsor {
  name: string;
  image: string;
  title: string;
  text: string;
  href: string;
}

export const SPONSORS: Sponsor[] = [
  {
    name: 'PerfuApp',
    image: '/patrocinador-perfuapp.svg',
    title: 'PerfuApp: encuentra el dupe árabe de tu perfume',
    text: 'Compara el porcentaje de parecido, las notas que comparten y lo que huele distinto.',
    href: '/blog/perfuapp-dupes-arabes-perfumes',
  },
];

const ROTATE_MS = 6000;

export default function SponsorBanner() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (SPONSORS.length < 2) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % SPONSORS.length),
      ROTATE_MS,
    );
    return () => clearInterval(id);
  }, []);

  const sponsor = SPONSORS[index];
  if (!sponsor) return null;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4">
      <Link
        href={sponsor.href}
        className="group relative block overflow-hidden rounded-xl shadow-sm ring-1 ring-black/5"
        aria-label={`Patrocinador: ${sponsor.title}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={sponsor.image}
          alt={sponsor.title}
          className="h-28 w-full object-cover sm:h-36"
          loading="lazy"
        />
        <span className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />
        <span className="absolute left-3 top-3 rounded bg-black/60 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
          Patrocinador
        </span>
        <span className="absolute bottom-3 left-3 right-3 text-white">
          <span className="block text-base font-bold leading-tight sm:text-xl">
            {sponsor.title}
          </span>
          <span className="mt-1 hidden text-sm text-white/90 sm:block">
            {sponsor.text}
          </span>
        </span>
        {SPONSORS.length > 1 && (
          <span className="absolute bottom-3 right-3 flex gap-1.5">
            {SPONSORS.map((s, i) => (
              <span
                key={s.name}
                className={`h-2 w-2 rounded-full ${i === index ? 'bg-white' : 'bg-white/40'}`}
              />
            ))}
          </span>
        )}
      </Link>
    </div>
  );
}
