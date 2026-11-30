'use client';

import { useEffect, useState } from 'react';

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
}

/**
 * Imagen de producto con fallback a placeholder.
 * Es un Client Component porque necesita manejar el evento onError,
 * que no puede pasarse desde un Server Component.
 */
export default function ProductImage({ src, alt, className }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const imageSrc = !src || failed ? '/placeholder-product.jpg' : src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
