import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Política de Afiliados | TiendaLDG',
  description:
    'Política de afiliados de TiendaLDG: cómo funcionan los enlaces de afiliado, qué comisión podemos ganar y que no afecta a tu precio.',
  alternates: { canonical: '/afiliados' },
};

export default function AfiliadosPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Política de Afiliados</h1>
      <p className="text-sm text-gray-500 mb-8">Última actualización: diciembre de 2026</p>

      <div className="space-y-6 text-gray-700 leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">1. Qué es un enlace de afiliado</h2>
          <p>
            TiendaLDG participa en programas de afiliación, principalmente el
            de Mercado Libre. Cuando haces clic en un enlace de afiliado y
            compras en esa tienda, TiendaLDG puede ganar una comisión{' '}
            <strong>sin costo adicional para ti</strong>: pagas exactamente lo
            mismo que pagarías entrando directamente a la tienda.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">2. Cómo se identifican</h2>
          <p>
            Los productos recomendados muestran el botón «Comprar Ahora» o
            «Ver en Mercado Libre», que te lleva a la tienda original. Cada
            artículo del blog incluye además un aviso de afiliación. Los
            enlaces de afiliado suelen ser enlaces acortados (por ejemplo,
            enlaces de Mercado Libre).
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">3. Nuestras recomendaciones</h2>
          <p>
            Recomendamos productos por sus características, su precio y su
            utilidad, no por la comisión que podamos ganar. Las comisiones
            varían según el programa de afiliación y el producto, y no las
            publicamos como una promesa de ingresos: no garantizamos
            comisiones, ventas ni resultados.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">4. Dónde compras realmente</h2>
          <p>
            TiendaLDG no vende nada directamente. La compra, el pago, el
            envío, la garantía y la devolución los gestiona la tienda
            original, con sus propias condiciones. Los precios y la
            disponibilidad que ves en TiendaLDG pueden cambiar: el precio
            final es siempre el que muestra la tienda en el momento de la
            compra.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">5. Contacto</h2>
          <p>
            Si tienes dudas sobre los enlaces de afiliado, escríbenos a{' '}
            <a href="mailto:soporte@tiendaldg.com" className="text-indigo-600 hover:underline">soporte@tiendaldg.com</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
