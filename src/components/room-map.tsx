"use client";

import { useEffect, useRef } from "react";
import { Room } from "@/lib/types";
import { TILE_ATTRIBUTION, TILE_URL } from "./ui";

// Leaflet is loaded via CDN in layout
declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    L: any;
  }
}

interface RoomMapProps {
  rooms: Room[];
}

export function RoomMap({ rooms }: RoomMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const L = window.L;
    if (!L) return;

    // Center on Venezuela
    const map = L.map(mapRef.current, {
      scrollWheelZoom: false,
    }).setView([9.5, -66.9], 6);

    L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19, subdomains: "abcd" }).addTo(map);

    const roomsWithCoords = rooms.filter((r) => r.latitude && r.longitude);

    roomsWithCoords.forEach((room) => {
      // Pin con el precio, como en los portales inmobiliarios
      const icon = L.divIcon({
        className: "",
        html: `<div style="transform: translate(-50%, -100%); display: inline-block; white-space: nowrap; background: #7C3AED; color: #fff; font: 700 13px 'Plus Jakarta Sans', system-ui, sans-serif; padding: 5px 10px; border-radius: 999px; border: 2px solid #fff; box-shadow: 0 2px 6px rgba(0,0,0,.25)">$${Number(room.price)}</div>`,
        iconSize: [0, 0],
        popupAnchor: [0, -30],
      });
      const marker = L.marker([room.latitude!, room.longitude!], { icon }).addTo(map);


      const photo = room.photos[0]
        ? `<img src="${esc(room.photos[0])}" alt="" style="width:100%;height:100px;object-fit:cover;border-radius:6px;margin-bottom:6px" />`
        : "";
      const cta = `<a href="/habitacion/${room.id}" style="display:block;text-align:center;background:#7C3AED;color:white;padding:6px 12px;border-radius:6px;text-decoration:none;font-size:12px;font-weight:600;margin-top:8px;">Ver anuncio</a>`;

      marker.bindPopup(`
        <div style="font-family: 'Plus Jakarta Sans', system-ui, sans-serif; min-width: 200px;">
          ${photo}
          <strong style="font-size: 14px; color: #1C1530;">${esc(room.title)}</strong>
          <p style="color: #64748B; font-size: 12px; margin: 4px 0;">${esc(room.location_zone)}, ${esc(room.location_city)}</p>
          <p style="color: #7C3AED; font-weight: 700; font-size: 16px; margin: 4px 0;">$${Number(room.price)}/mes</p>
          ${cta}
        </div>
      `);
    });

    // Fit bounds if rooms have coords
    if (roomsWithCoords.length > 0) {
      const bounds = L.latLngBounds(
        roomsWithCoords.map((r) => [r.latitude!, r.longitude!])
      );
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
    }

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [rooms]);

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-ink">
        Mapa de habitaciones
      </h2>
      <div
        ref={mapRef}
        className="w-full h-[350px] sm:h-[450px] rounded-xl overflow-hidden border border-gray-200"
      />
    </div>
  );
}

function esc(t: string) {
  return String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
