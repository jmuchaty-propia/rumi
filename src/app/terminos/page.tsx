import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Términos y condiciones — Rumi" };

export default function TerminosPage() {
  return (
    <LegalPage title="Términos y condiciones">
      <section>
        <h2>1. Qué es Rumi</h2>
        <p>
          {SITE.name} es una plataforma web que pone en contacto a personas que ofrecen una habitación en
          alquiler (“anunciantes”) con personas que buscan una (“postulantes”) en {SITE.country}. Rumi no es
          propietario de las habitaciones, no actúa como agente inmobiliario y no es parte de los acuerdos de
          alquiler que hagan los usuarios entre sí.
        </p>
      </section>
      <section>
        <h2>2. Aceptación</h2>
        <p>
          Al crear una cuenta o usar Rumi aceptas estos términos y la{" "}
          <Link href="/privacidad">política de privacidad</Link>. Si no estás de acuerdo, no uses la
          plataforma.
        </p>
      </section>
      <section>
        <h2>3. Cuentas</h2>
        <ul>
          <li>Debes tener 18 años o más.</li>
          <li>Los datos de tu perfil deben ser reales y tuyos. No puedes crear cuentas en nombre de otra persona.</li>
          <li>Eres responsable de lo que se haga con tu cuenta y de mantener tu contraseña en secreto.</li>
          <li>Puedes pedir que eliminemos tu cuenta en cualquier momento desde la página de <Link href="/contacto">contacto</Link>.</li>
        </ul>
      </section>
      <section>
        <h2>4. Publicar una habitación</h2>
        <ul>
          <li>Solo puedes publicar habitaciones que tienes derecho a alquilar.</li>
          <li>Las fotos, el precio, los costos para mudarse y las condiciones deben ser reales y estar actualizados.</li>
          <li>Rumi revisa los anuncios antes de publicarlos y puede rechazar, pausar o retirar cualquier anuncio que incumpla estos términos o parezca engañoso.</li>
          <li>Publicar en Rumi es gratis. Si en el futuro hay servicios de pago, se informarán antes de cobrar.</li>
        </ul>
      </section>
      <section>
        <h2>5. Postularse a una habitación</h2>
        <p>
          Al postularte, el anunciante de esa habitación podrá ver tu perfil completo, incluido tu número de
          WhatsApp, para contactarte. Rumi no garantiza que el anunciante responda ni que la habitación siga
          disponible.
        </p>
      </section>
      <section>
        <h2>6. Conducta prohibida</h2>
        <ul>
          <li>Publicar anuncios falsos, duplicados o de habitaciones que no existen.</li>
          <li>Pedir pagos, depósitos o datos bancarios antes de que la persona haya visto la habitación.</li>
          <li>Discriminar, acosar o amenazar a otros usuarios.</li>
          <li>Usar los datos de contacto de otros usuarios para fines distintos al alquiler de la habitación.</li>
          <li>Copiar el contenido de Rumi o extraerlo de forma automatizada.</li>
        </ul>
        <p className="mt-2">Podemos suspender o eliminar cuentas que incumplan estas reglas.</p>
      </section>
      <section>
        <h2>7. Seguridad y responsabilidad</h2>
        <p>
          Rumi no verifica la identidad de todos los usuarios ni inspecciona las habitaciones. Antes de pagar,
          visita la habitación, conoce a la persona y pide un recibo. Nunca envíes dinero por adelantado a
          alguien que no conoces. Los acuerdos, pagos y contratos de alquiler son responsabilidad exclusiva de
          las partes. En la medida en que la ley lo permita, Rumi no responde por daños derivados de esos
          acuerdos ni de la información que publiquen los usuarios.
        </p>
      </section>
      <section>
        <h2>8. Propiedad intelectual</h2>
        <p>
          La marca, el diseño y el código de Rumi son de {SITE.legalOwner}. Al publicar fotos y textos nos
          autorizas a mostrarlos en la plataforma y a usarlos para promocionar tu anuncio mientras esté
          activo. Sigues siendo dueño de tu contenido.
        </p>
      </section>
      <section>
        <h2>9. Cambios</h2>
        <p>
          Podemos actualizar estos términos. Si el cambio es importante, lo avisaremos en la plataforma. Seguir
          usando Rumi después de un cambio significa que lo aceptas.
        </p>
      </section>
      <section>
        <h2>10. Ley aplicable</h2>
        <p>
          Estos términos se rigen por las leyes de la República Bolivariana de Venezuela. Para cualquier
          duda o reclamo, escríbenos desde la página de <Link href="/contacto">contacto</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
