import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Política de privacidad — Rumi" };

export default function PrivacidadPage() {
  return (
    <LegalPage title="Política de privacidad">
      <section>
        <h2>Quién trata tus datos</h2>
        <p>
          {SITE.legalOwner} (“Rumi”) es responsable de los datos personales que se recogen en esta web.
          Puedes escribirnos desde la página de <Link href="/contacto">contacto</Link>.
        </p>
      </section>
      <section>
        <h2>Qué datos recogemos</h2>
        <ul>
          <li><b>Cuenta:</b> correo electrónico y, si entras con Google, tu nombre y foto de Google.</li>
          <li><b>Perfil:</b> nombre, apellido, edad, si eres chico o chica, foto, WhatsApp, ocupación, universidad y carrera, si fumas, si tienes mascota, horarios, estilo de convivencia, presupuesto, fechas y una presentación.</li>
          <li><b>Anuncios:</b> fotos, descripción, precio, condiciones y ubicación (exacta o aproximada, según elijas).</li>
          <li><b>Postulaciones:</b> a qué habitación te postulaste, tu mensaje y su estado.</li>
          <li><b>Contacto:</b> lo que nos envíes por el formulario.</li>
        </ul>
      </section>
      <section>
        <h2>Para qué los usamos</h2>
        <ul>
          <li>Crear y mantener tu cuenta.</li>
          <li>Mostrar tus anuncios y enviar tus postulaciones.</li>
          <li>Revisar anuncios y prevenir estafas o abusos.</li>
          <li>Responder tus mensajes y mejorar el servicio.</li>
        </ul>
        <p className="mt-2">No vendemos tus datos ni los usamos para publicidad de terceros.</p>
      </section>
      <section>
        <h2>Quién ve tu información</h2>
        <ul>
          <li>Tu perfil <b>no es público</b>. Solo lo ve el anunciante de las habitaciones a las que te postulas, incluido tu WhatsApp, para que pueda contactarte.</li>
          <li>Tus anuncios son públicos, pero tu teléfono no aparece en ellos.</li>
          <li>Usamos proveedores para alojar la web y los datos (Supabase y Vercel), que pueden guardar la información en servidores fuera de Venezuela.</li>
        </ul>
      </section>
      <section>
        <h2>Cuánto tiempo los guardamos</h2>
        <p>
          Mientras tu cuenta esté activa. Si pides eliminarla, borraremos tu perfil, tus anuncios y tus
          postulaciones, salvo lo que debamos conservar por obligación legal.
        </p>
      </section>
      <section>
        <h2>Tus derechos</h2>
        <p>
          Puedes ver y corregir tu perfil en cualquier momento desde <Link href="/cuenta">Mi cuenta</Link>.
          También puedes pedirnos una copia de tus datos o que los eliminemos escribiéndonos desde la página de{" "}
          <Link href="/contacto">contacto</Link>.
        </p>
      </section>
      <section>
        <h2>Cookies</h2>
        <p>
          Usamos solo el almacenamiento necesario para mantener tu sesión iniciada. No usamos cookies de
          publicidad.
        </p>
      </section>
    </LegalPage>
  );
}
