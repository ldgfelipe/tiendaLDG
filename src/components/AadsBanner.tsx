// Bloque de anuncios AADS (ID 2466439, "TiendaLDG blog").
// Filtros activos en AADS: sin inversiones/cripto, apuestas, NSFW ni HYIP.
// Se muestra solo al final de los artículos del blog, etiquetado como publicidad,
// para no competir con los botones de compra de afiliado.
export default function AadsBanner() {
  return (
    <section aria-label="Publicidad" className="mt-12">
      <p className="text-xs uppercase tracking-wide text-gray-400 text-center mb-2">
        Publicidad
      </p>
      <div
        id="frame"
        style={{ width: '100%', margin: 'auto', position: 'relative', zIndex: 99998 }}
      >
        <iframe
          data-aa="2466439"
          src="//acceptable.a-ads.com/2466439/?size=Adaptive"
          title="Publicidad"
          loading="lazy"
          style={{
            border: 0,
            padding: 0,
            width: '70%',
            height: 'auto',
            overflow: 'hidden',
            display: 'block',
            margin: 'auto',
          }}
        />
      </div>
    </section>
  );
}
