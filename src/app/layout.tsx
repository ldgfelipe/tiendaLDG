import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { SITE_URL } from '@/lib/seo';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'TiendaLDG - Referidos Premium de Alta Calidad',
  description:
    'Descubre los mejores productos de referidos verificados con recomendaciones de IA. Envíos gratis, garantía de devolución y precios optimizados.',
  keywords: [
    'referidos',
    'afiliados',
    'productos premium',
    'ropa',
    'calzado',
    'moda',
    'recomendaciones IA',
    'envíos gratis',
    'garantía devolución',
  ],
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    url: SITE_URL,
    siteName: 'TiendaLDG',
    title: 'TiendaLDG - Referidos Premium de Alta Calidad',
    description:
      'Los mejores productos de referidos verificados con recomendaciones de IA.',
    images: ['/images/og-image.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TiendaLDG - Referidos Premium de Alta Calidad',
    description:
      'Los mejores productos de referidos verificados con recomendaciones de IA.',
    images: ['/images/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head />
      <body className={`${inter.variable} font-sans antialiased bg-gradient-to-br from-slate-50 to-indigo-50`}>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}