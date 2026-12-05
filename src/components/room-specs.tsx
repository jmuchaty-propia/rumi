import { Check, Wallet, X } from "lucide-react";
import {
  AC_LABELS,
  AMENITY_LABEL,
  BED_LABELS,
  KITCHEN_LABELS,
  OCCUPATION_PLURAL,
  ROOMMATES_GENDER_LABELS,
  Room,
  moveInCost,
  stayLabel,
} from "@/lib/types";

/** Línea resumen bajo el precio: "Privada · Baño privado · 3 en casa · No se puede fumar" */
export function quickFacts(r: Room): string[] {
  return [
    r.room_type === "anexo" ? "Anexo independiente" : r.room_type === "estudio" ? "Estudio independiente" : r.private_bathroom ? "Baño privado" : "Baño compartido",
    r.roommates != null && (r.roommates === 0 ? "Vivirías solo/a" : `${r.roommates} en casa`),
    r.gender_pref === "solo_mujeres" ? "Solo chicas" : r.gender_pref === "solo_hombres" ? "Solo chicos" : "Chicos/as",
    r.smoking_allowed ? "Se puede fumar" : "No se puede fumar",
  ].filter(Boolean) as string[];
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="py-5 border-t border-gray-100">
      <h2 className="text-base font-semibold text-ink mb-3">{title}</h2>
      {children}
    </section>
  );
}

function Bullets({ items }: { items: (string | false | null | undefined)[] }) {
  const list = items.filter(Boolean) as string[];
  return (
    <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5">
      {list.map((t) => (
        <li key={t} className="flex items-start gap-2 text-sm text-ink/80">
          <span className="w-1.5 h-1.5 rounded-full bg-primary/60 mt-2 shrink-0" />
          {t}
        </li>
      ))}
    </ul>
  );
}

function Rule({ ok, yes, no }: { ok: boolean; yes: string; no: string }) {
  return (
    <li className="flex items-center gap-2 text-sm text-ink/80">
      {ok ? <Check size={16} className="text-emerald-600" /> : <X size={16} className="text-red-500" />}
      {ok ? yes : no}
    </li>
  );
}

/** Ficha completa del anuncio, al estilo Idealista */
export function RoomSpecs({ room: r, hideMoveIn = false }: { room: Room; hideMoveIn?: boolean }) {
  const parts = [
    r.deposit_months > 0 && `${r.deposit_months} ${r.deposit_months === 1 ? "mes" : "meses"} de depósito`,
    r.advance_months > 0 && `${r.advance_months} ${r.advance_months === 1 ? "mes" : "meses"} adelantado`,
  ].filter(Boolean);

  const ages =
    r.age_min || r.age_max
      ? `Entre ${r.age_min ?? 18} y ${r.age_max ?? 99} años`
      : "Personas de 18 años en adelante";

  const available =
    r.available_from && new Date(r.available_from) > new Date()
      ? `Disponible desde el ${new Date(r.available_from + "T12:00").toLocaleDateString("es-VE", { day: "numeric", month: "long" })}`
      : "Ya disponible";

  return (
    <div>
      {!hideMoveIn && (
      <div className="bg-rumi-soft rounded-xl p-4 flex items-start gap-3 mb-1">
        <Wallet size={20} className="text-primary shrink-0 mt-0.5" />
        <div>
          {parts.length ? (
            <>
              <p className="text-sm text-ink">
                Para mudarte: <span className="font-bold text-primary">${moveInCost(r)}</span>
              </p>
              <p className="text-xs text-muted">{parts.join(" + ")}</p>
            </>
          ) : (
            <p className="text-sm font-semibold text-emerald-800">Sin depósito ni adelanto</p>
          )}
          {r.includes_services && <p className="text-xs text-muted">Servicios incluidos en el alquiler</p>}
        </div>
      </div>
      )}

      <Block title="Están buscando…">
        <Bullets
          items={[
            ages,
            r.gender_pref === "solo_mujeres" ? "Solo chicas" : r.gender_pref === "solo_hombres" ? "Solo chicos" : "El género da igual",
            r.allowed_occupations.length > 0
              ? "Solo " + r.allowed_occupations.map((o) => OCCUPATION_PLURAL[o]).join(" o ")
              : "Estudiantes o trabajadores",
            r.min_stay_months ? `Estancia mínima de ${stayLabel(r.min_stay_months)}` : "Sin estancia mínima",
            available,
          ]}
        />
      </Block>

      <Block title="Normas de la casa">
        <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5">
          <Rule ok={r.smoking_allowed} yes="Se puede fumar" no="No se puede fumar" />
          <Rule ok={r.pets_allowed} yes="Se admiten mascotas" no="No se admiten mascotas" />
          <Rule ok={r.couples_allowed} yes="Se admiten parejas" no="No se admiten parejas" />
          <Rule ok={r.visits_allowed} yes="Se permiten visitas" no="Sin visitas" />
        </ul>
      </Block>

      <Block title={r.room_type === "anexo" ? "Características del anexo" : r.room_type === "estudio" ? "Características del estudio" : "Características de la habitación"}>
        <Bullets
          items={[
            r.private_bathroom ? "Baño privado" : "Baño compartido",
            r.furnished ? "Amueblada" : "Sin amueblar",
            r.bed_type && BED_LABELS[r.bed_type],
            r.ac_type !== "ninguno" ? AC_LABELS[r.ac_type] : r.has_ac ? "Aire acondicionado" : "Sin aire acondicionado",
          ]}
        />
      </Block>

      <Block title="Características de la vivienda">
        <Bullets
          items={[
            !!r.home_size_m2 && `Vivienda de ${r.home_size_m2} m²`,
            !!r.home_bedrooms && `${r.home_bedrooms} ${r.home_bedrooms === 1 ? "habitación" : "habitaciones"}`,
            r.home_bathrooms != null && `${r.home_bathrooms} ${r.home_bathrooms === 1 ? "baño" : "baños"}`,
            r.kitchen_type && KITCHEN_LABELS[r.kitchen_type] + (r.kitchen_equipped && r.kitchen_type !== "sin_cocina" ? ", equipada (nevera, microondas)" : ""),
            r.has_wifi && "WiFi",
            r.has_washer && "Lavadora",
            r.accepts_crypto && "Acepta pago en crypto",
          ]}
        />
      </Block>

      <Block title="Servicios del edificio o la casa">
        {r.has_planta || r.has_agua || r.has_parking || r.building_amenities?.length ? (
          <Bullets
            items={[
              r.has_planta && "Planta eléctrica",
              r.has_agua && "Agua todo el día",
              r.has_parking && "Estacionamiento",
              ...(r.building_amenities ?? []).map((k) => AMENITY_LABEL[k]),
            ]}
          />
        ) : (
          <p className="text-sm text-muted">El anunciante no indicó servicios. Pregúntale por agua, luz y seguridad.</p>
        )}
      </Block>

      <Block title="Tus compañeros/as">
        <Bullets
          items={[
            r.roommates === 0
              ? "Vivirías solo/a"
              : r.roommates != null
              ? `${r.roommates} ${r.roommates === 1 ? "persona vive" : "personas viven"} en la casa`
              : null,
            r.roommates_gender && r.roommates ? ROOMMATES_GENDER_LABELS[r.roommates_gender] : null,
            r.owner_lives_in ? "El propietario/a vive en la casa" : "El propietario/a no vive en la casa",
          ]}
        />
      </Block>
    </div>
  );
}
