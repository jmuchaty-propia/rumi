/**
 * Mapa de Google Maps incrustado (no necesita clave). Se usa en la ficha del
 * anuncio. Si la ubicación es aproximada, las coordenadas ya vienen
 * redondeadas (~500 m) desde la base de datos y se acerca menos.
 */
export function GoogleMapEmbed({
  lat,
  lng,
  exact,
  className = "w-full h-full",
}: {
  lat: number;
  lng: number;
  exact: boolean;
  className?: string;
}) {
  const src = `https://maps.google.com/maps?q=${lat},${lng}&z=${exact ? 16 : 14}&hl=es&output=embed`;
  return (
    <div className={`${className} relative bg-gray-100`}>
      <iframe
        title="Ubicación en el mapa"
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="w-full h-full border-0"
      />
      {!exact && (
        <span className="absolute bottom-2 left-2 text-[11px] font-medium bg-white/95 text-ink px-2 py-1 rounded-full shadow">
          Zona aproximada
        </span>
      )}
    </div>
  );
}
