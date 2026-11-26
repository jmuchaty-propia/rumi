import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Aviso legal — Rumi" };

export default function AvisoLegalPage() {
  return (
    <LegalPage title="Aviso legal">
      <section>
        <h2>Titular</h2>
        <p>
          Este sitio web es propiedad de {SITE.legalOwner}. Contacto: <Link href="/contacto">formulario de contacto</Link>.
        </p>
      </section>
      <section>
        <h2>Derechos de autor y marca</h2>
        <p>
          © {SITE.year} {SITE.legalOwner}. Todos los derechos reservados. El nombre y el logo de Rumi, el diseño
          de la web, sus textos y su código están protegidos. No está permitido copiarlos, reproducirlos ni
          usarlos con fines comerciales sin autorización por escrito.
        </p>
        <p className="mt-2">
          Las fotos y textos de los anuncios pertenecen a quienes los publican. Si crees que un anuncio usa
          contenido tuyo sin permiso, escríbenos y lo retiraremos.
        </p>
      </section>
      <section>
        <h2>Contenido de los usuarios</h2>
        <p>
          Rumi no garantiza la exactitud de los anuncios ni de los perfiles. Cada usuario es responsable de lo
          que publica. Consulta los <Link href="/terminos">términos y condiciones</Link>.
        </p>
      </section>
      <section>
        <h2>Enlaces</h2>
        <p>
          Rumi puede enlazar a sitios de terceros, como WhatsApp o mapas. No somos responsables de su contenido
          ni de sus políticas.
        </p>
      </section>
    </LegalPage>
  );
}
