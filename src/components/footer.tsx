import Link from "next/link";
import { SITE } from "@/lib/site";

const COLS: { title: string; links: [string, string][] }[] = [
  {
    title: "Explorar",
    links: [
      ["Buscar habitación", "/habitaciones"],
      ["En Distrito Capital", "/habitaciones?estado=Distrito%20Capital"],
      ["En Miranda", "/habitaciones?estado=Miranda"],
      ["Publicar gratis", "/publicar"],
    ],
  },
  {
    title: "Rumi",
    links: [
      ["Cómo funciona", "/#como-funciona"],
      ["Mi cuenta", "/cuenta"],
      ["Contacto", "/contacto"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["Términos y condiciones", "/terminos"],
      ["Política de privacidad", "/privacidad"],
      ["Aviso legal", "/aviso-legal"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-100 bg-white">
      <div className="max-w-wide mx-auto px-4 py-10 grid gap-8 grid-cols-2 sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-1 space-y-2">
          <p className="text-lg font-extrabold text-ink">rumi</p>
          <p className="text-sm text-muted">
            Habitaciones, anexos y estudios en toda {SITE.country}. Anuncios revisados, trato directo y sin comisiones.
          </p>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-semibold text-ink mb-3">{c.title}</p>
            <ul className="space-y-2">
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-muted hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-gray-100">
        <p className="max-w-wide mx-auto px-4 py-4 text-xs text-muted">
          © {SITE.year} {SITE.legalOwner}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
