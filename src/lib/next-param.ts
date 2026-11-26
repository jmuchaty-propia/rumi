/** Lee ?next= de la URL y solo acepta rutas internas */
export function readNext(fallback = "/cuenta"): string {
  if (typeof window === "undefined") return fallback;
  const n = new URLSearchParams(window.location.search).get("next");
  return n && n.startsWith("/") && !n.startsWith("//") ? n : fallback;
}
