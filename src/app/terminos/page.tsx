import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Términos y Condiciones | TiendaLDG',
  description:
    'Términos y condiciones de uso de TiendaLDG, una página de recomendaciones con enlaces de afiliado. TiendaLDG no vende productos directamente.',
  alternates: { canonical: '/terminos' },
};

export default function TerminosPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Términos y Condiciones</h1>
      <p className="text-sm text-gray-500 mb-8">Última actualización: diciembre de 2026</p>

      <div className="space-y-6 text-gray-700 leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">1. Qué es TiendaLDG</h2>
          <p>
            TiendaLDG es una página de recomendaciones. Publicamos fichas de
            productos y artículos del blog (reseñas, comparativas y guías) con
            enlaces a tiendas de terceros, principalmente Mercado Libre.
            TiendaLDG <strong>no vende productos directamente</strong>, no
            cobra por ellos, no gestiona envíos, devoluciones ni garantías: la
            compra se completa siempre en la tienda original.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">2. Precios, stock y disponibilidad</h2>
          <p>
            Los precios, la disponibilidad, las características y las
            condiciones de venta son los que muestra la tienda original en el
            momento de la compra y <strong>pueden cambiar sin aviso</strong>.
            Los precios que ves en TiendaLDG son precios vistos en una fecha
            concreta y pueden no coincidir con el precio final. Antes de
            comprar, revisa siempre el precio y las condiciones en la ficha de
            la tienda original.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">3. Enlaces de afiliado</h2>
          <p>
            Algunos enlaces de este sitio son enlaces de afiliado. Si compras
            a través de ellos, TiendaLDG puede ganar una comisión{' '}
            <strong>sin costo adicional para ti</strong>. Esto no influye en
            el precio que pagas ni en nuestras recomendaciones. Más detalle en
            nuestra <a href="/afiliados" className="text-indigo-600 hover:underline">Política de Afiliados</a>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">4. Contenido del blog</h2>
          <p>
            Las reseñas, comparativas y guías se basan en la información
            pública de las fichas de los productos y en sus características
            declaradas. No hemos probado físicamente todos los productos
            recomendados. La información puede contener errores o quedar
            desactualizada; si detectas alguno, escríbenos a{' '}
            <a href="mailto:soporte@tiendaldg.com" className="text-indigo-600 hover:underline">soporte@tiendaldg.com</a>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">5. Uso del sitio</h2>
          <p>
            Puedes navegar por el sitio libremente. No está permitido usarlo
            para fines ilícitos, intentar acceder a su panel de administración
            sin autorización, ni extraer sus datos de forma masiva.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">6. Responsabilidad</h2>
          <p>
            TiendaLDG no se hace responsable de los productos vendidos por
            terceros, de sus envíos, de sus garantías ni de sus políticas de
            devolución. Cualquier reclamación sobre una compra debe dirigirse
            a la tienda donde se realizó.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">7. Contacto</h2>
          <p>
            Para cualquier duda sobre estos términos, escríbenos a{' '}
            <a href="mailto:soporte@tiendaldg.com" className="text-indigo-600 hover:underline">soporte@tiendaldg.com</a>{' '}
            o usa la <a href="/contact" className="text-indigo-600 hover:underline">página de contacto</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
