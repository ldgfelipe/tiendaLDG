// Bloque de anuncios AADS reutilizable.
// Bloques: 2467312 home/listados, 2467313 ficha de producto,
// 2467314 blog arriba y 2466439 blog abajo (predeterminado).
// Filtros activos en AADS: sin inversiones/cripto, apuestas, NSFW ni HYIP.
// Siempre etiquetado como publicidad y lejos de los botones de compra
// de afiliado, para no competir con ellos.
export default function AadsBanner({
  blockId = '2466439',
  className = 'mt-12',
}: {
  blockId?: string;
  className?: string;
}) {
  return (
    <section aria-label="Publicidad" className={className}>
      <p className="text-xs uppercase tracking-wide text-gray-400 text-center mb-2">
        Publicidad
      </p>
      <div
        style={{ width: '100%', margin: 'auto', position: 'relative', zIndex: 99998 }}
      >
        <iframe
          data-aa={blockId}
          src={`//acceptable.a-ads.com/${blockId}/?size=Adaptive`}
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
