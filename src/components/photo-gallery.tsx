"use client";

import { useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { SafeImg } from "./ui";

/** Carrusel deslizable (scroll-snap): nativo en el móvil, sin librerías. */
export function PhotoGallery({
  photos,
  alt,
  mapSlide,
}: {
  photos: string[];
  alt: string;
  /** Última diapositiva: el mapa de la ubicación */
  mapSlide?: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const total = photos.length + (mapSlide ? 1 : 0);
  const onMap = !!mapSlide && index === photos.length;

  if (total === 0) {
    return <SafeImg src={null} alt={alt} className="w-full aspect-[4/3] rounded-xl" />;
  }

  const go = (i: number) => ref.current?.scrollTo({ left: i * ref.current.clientWidth, behavior: "smooth" });

  return (
    <div className="relative">
      <div
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="flex overflow-x-auto snap-x snap-mandatory rounded-xl no-scrollbar"
      >
        {photos.map((url, i) => (
          <SafeImg
            key={url + i}
            src={url}
            alt={`${alt} — foto ${i + 1}`}
            className="w-full shrink-0 snap-center aspect-[4/3] object-cover"
          />
        ))}
        {mapSlide && <div className="w-full shrink-0 snap-center aspect-[4/3]">{mapSlide}</div>}
      </div>
      {total > 1 && (
        <>
          <span className="absolute top-2 right-2 z-[5] text-xs font-medium bg-black/60 text-white px-2 py-0.5 rounded-full">
            {onMap ? "Ubicación" : `${index + 1}/${photos.length}`}
          </span>
          {mapSlide && !onMap && (
            <button
              type="button"
              onClick={() => go(photos.length)}
              className="absolute bottom-3 left-3 z-[5] inline-flex items-center gap-1 text-xs font-semibold bg-white/95 text-ink px-2.5 py-1.5 rounded-full shadow"
            >
              <MapPin size={13} className="text-primary" /> Ver ubicación
            </button>
          )}
          <div className="absolute bottom-2 inset-x-0 flex justify-center gap-1.5 z-[5] pointer-events-none">
            {Array.from({ length: total }).map((_, i) => (
              <button
                key={i}
                aria-label={mapSlide && i === photos.length ? "Ubicación" : `Foto ${i + 1}`}
                onClick={() => go(i)}
                className={`pointer-events-auto h-1.5 rounded-full transition-all ${
                  i === index ? "w-4 bg-white" : "w-1.5 bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
