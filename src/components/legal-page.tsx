import { SITE } from "@/lib/site";

/** Plantilla común de las páginas legales */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-ink">{title}</h1>
      <p className="text-sm text-muted mt-1">Última actualización: {SITE.legalUpdated}</p>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink/80 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-ink [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_a]:text-primary [&_a]:underline">
        {children}
      </div>
    </article>
  );
}
