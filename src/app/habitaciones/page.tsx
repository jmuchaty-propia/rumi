"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { List, Map as MapIcon, SlidersHorizontal, X } from "lucide-react";
import { getRooms } from "@/lib/queries";
import { Room, STATE_NAMES, moveInCost } from "@/lib/types";
import { RoomCard } from "@/components/room-card";
import { RoomMap } from "@/components/room-map";
import {
  EMPTY_FILTERS,
  FilterPanel,
  Filters,
  SORT_LABELS,
  Sort,
  countActive,
  matches,
} from "@/components/filter-bar";

export default function HabitacionesPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<Sort>("recientes");
  const [sheet, setSheet] = useState(false);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const estado = q.get("estado");
    // ?ciudad= de enlaces antiguos se busca como texto
    const zone = [q.get("ciudad"), q.get("zona")].filter(Boolean).join(" ");
    if (estado || zone)
      setFilters((f) => ({ ...f, state: STATE_NAMES.includes(estado ?? "") ? estado! : "", zone }));
    getRooms()
      .then(setRooms)
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  const states = useMemo(
    () => STATE_NAMES,
    [rooms]
  );

  const results = useMemo(() => {
    const list = rooms.filter((r) => matches(r, filters));
    const real = (a: Room, b: Room) => Number(a.is_demo) - Number(b.is_demo);
    const by: Record<Sort, (a: Room, b: Room) => number> = {
      recientes: (a, b) => real(a, b) || b.created_at.localeCompare(a.created_at),
      precio_asc: (a, b) => real(a, b) || a.price - b.price,
      precio_desc: (a, b) => real(a, b) || b.price - a.price,
      mudarse_asc: (a, b) => real(a, b) || moveInCost(a) - moveInCost(b),
    };
    return list.sort(by[sort]);
  }, [rooms, filters, sort]);

  const active = countActive(filters);
  const heading = filters.state ? `Habitaciones, anexos y estudios en ${filters.state}` : "Habitaciones, anexos y estudios en Venezuela";

  return (
    <div className="max-w-wide mx-auto px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">{heading}</h1>
          <p className="text-sm text-muted">
            {loading ? "Buscando…" : `${results.length} habitacion${results.length !== 1 ? "es" : ""} encontrada${results.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-ink"
            aria-label="Ordenar"
          >
            {Object.entries(SORT_LABELS).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowMap(!showMap)}
            className="inline-flex items-center gap-1.5 text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-ink"
          >
            {showMap ? <List size={15} /> : <MapIcon size={15} />}
            {showMap ? "Lista" : "Mapa"}
          </button>
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-8">
        {/* Filtros escritorio */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 bg-white border border-gray-100 rounded-xl px-4 max-h-[calc(100vh-6rem)] overflow-y-auto">
            <div className="flex items-center justify-between pt-4">
              <p className="font-semibold text-ink">Filtros</p>
              {active > 0 && (
                <button onClick={() => setFilters(EMPTY_FILTERS)} className="text-xs text-primary">
                  Limpiar filtros
                </button>
              )}
            </div>
            <FilterPanel value={filters} onChange={setFilters} states={states} />
          </div>
        </aside>

        <div className="space-y-4">
          {/* Botón filtros móvil */}
          <button
            onClick={() => setSheet(true)}
            className={`lg:hidden w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-medium ${
              active ? "border-primary/40 text-primary bg-primary/5" : "border-gray-200 text-ink bg-white"
            }`}
          >
            <SlidersHorizontal size={16} />
            Filtros{active > 0 && ` (${active})`}
          </button>

          {showMap && <RoomMap rooms={results} />}

          {loading ? (
            <p className="text-center text-sm text-muted py-12">Cargando…</p>
          ) : loadError ? (
            <p className="text-center text-sm text-ink/60 py-12">
              No pudimos cargar los anuncios. Intenta de nuevo en un momento.
            </p>
          ) : results.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <p className="text-ink/60">No hay habitaciones con esos filtros todavía.</p>
              {active > 0 && (
                <button onClick={() => setFilters(EMPTY_FILTERS)} className="text-primary text-sm font-medium">
                  Limpiar filtros
                </button>
              )}
              <p>
                <Link href="/publicar" className="text-sm text-muted underline">
                  ¿Alquilas una habitación? Publícala gratis
                </Link>
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {results.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hoja de filtros móvil */}
      {sheet && (
        <div className="fixed inset-0 z-[60] bg-surface flex flex-col lg:hidden">
          <div className="flex items-center justify-between px-4 h-14 border-b border-gray-100">
            <button onClick={() => setSheet(false)} aria-label="Cerrar">
              <X size={20} />
            </button>
            <p className="font-semibold text-ink">Filtros</p>
            <button onClick={() => setFilters(EMPTY_FILTERS)} className="text-sm text-primary">
              Limpiar
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4">
            <FilterPanel value={filters} onChange={setFilters} states={states} />
          </div>
          <div className="p-4 border-t border-gray-100">
            <button
              onClick={() => setSheet(false)}
              className="w-full py-3 bg-primary text-white font-medium rounded-lg"
            >
              Ver {results.length} habitacion{results.length !== 1 && "es"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
