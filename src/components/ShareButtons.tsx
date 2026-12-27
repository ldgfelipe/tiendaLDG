'use client';

import { useState } from 'react';

interface ShareButtonsProps {
  /** URL absoluta de la página a compartir. */
  url: string;
  /** Título de la página, usado como texto al compartir. */
  title: string;
  className?: string;
}

// Botones para compartir sin SDKs ni rastreadores de terceros:
// solo enlaces estándar de cada red con la URL y el título.
export default function ShareButtons({ url, title, className = '' }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(`${title} ${url}`);

  const links = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodedText}`,
      className: 'border-green-200 text-green-700 hover:bg-green-50',
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      className: 'border-blue-200 text-blue-700 hover:bg-blue-50',
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      className: 'border-gray-300 text-gray-800 hover:bg-gray-100',
    },
    {
      name: 'Telegram',
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
      className: 'border-sky-200 text-sky-700 hover:bg-sky-50',
    },
  ];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Respaldo para navegadores sin API de portapapeles
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const buttonClass =
    'inline-flex items-center rounded-full border bg-white px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1';

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="text-sm font-medium text-gray-500">Compartir:</span>
      {links.map((link) => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Compartir en ${link.name}`}
          className={`${buttonClass} ${link.className}`}
        >
          {link.name}
        </a>
      ))}
      <button
        type="button"
        onClick={copyLink}
        aria-label="Copiar enlace de esta página"
        aria-live="polite"
        className={`${buttonClass} border-indigo-200 text-indigo-700 hover:bg-indigo-50`}
      >
        {copied ? '¡Enlace copiado!' : 'Copiar enlace'}
      </button>
    </div>
  );
}
