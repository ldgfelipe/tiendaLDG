import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Política de Privacidad | TiendaLDG',
  description:
    'Política de privacidad de TiendaLDG: qué datos recopilamos, para qué los usamos y cómo ejercer tus derechos.',
  alternates: { canonical: '/privacidad' },
};

export default function PrivacidadPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Política de Privacidad</h1>
      <p className="text-sm text-gray-500 mb-8">Última actualización: diciembre de 2026</p>

      <div className="space-y-6 text-gray-700 leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">1. Datos que recopilamos</h2>
          <p>
            TiendaLDG recopila únicamente los datos que tú nos das de forma
            voluntaria:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>
              <strong>Newsletter:</strong> tu correo electrónico, si te
              suscribes desde el blog.
            </li>
            <li>
              <strong>Formulario de contacto:</strong> tu nombre, correo,
              asunto y mensaje, si nos escribes.
            </li>
          </ul>
          <p className="mt-2">
            No pedimos contraseñas, datos de pago ni documentos. No vendemos
            productos, así que nunca te pediremos datos de tarjeta.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">2. Para qué los usamos</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>Enviarte los artículos del newsletter, si te suscribiste.</li>
            <li>Responder a tu mensaje de contacto.</li>
            <li>Contar los clics en los enlaces de afiliado, de forma agregada y sin identificarte.</li>
          </ul>
          <p className="mt-2">
            No vendemos ni compartimos tus datos con terceros con fines
            publicitarios.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">3. Enlaces a terceros</h2>
          <p>
            Este sitio enlaza a tiendas de terceros, principalmente Mercado
            Libre. Al hacer clic en esos enlaces sales de TiendaLDG y se
            aplican las políticas de privacidad de esa tienda. Te
            recomendamos leerlas antes de comprar.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">4. Cookies y medición</h2>
          <p>
            TiendaLDG puede usar cookies técnicas necesarias para que el sitio
            funcione y, si se activa la medición, herramientas de analítica
            para saber qué páginas se visitan. Puedes borrar o bloquear las
            cookies desde tu navegador.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">5. Tus derechos</h2>
          <p>
            Puedes pedirnos en cualquier momento que te digamos qué datos
            tuyos guardamos, que los corrijamos o que los eliminemos. Para
            darte de baja del newsletter, usa el enlace de baja del propio
            correo o escríbenos a{' '}
            <a href="mailto:soporte@tiendaldg.com" className="text-indigo-600 hover:underline">soporte@tiendaldg.com</a>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-2">6. Contacto</h2>
          <p>
            Para cualquier duda sobre esta política, escríbenos a{' '}
            <a href="mailto:soporte@tiendaldg.com" className="text-indigo-600 hover:underline">soporte@tiendaldg.com</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
