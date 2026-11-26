import {
  GENDER_LABELS,
  LIFESTYLE_LABELS,
  Profile,
  SCHEDULE_LABELS,
  fullName,
  occupationLine,
  stayLabel,
} from "@/lib/types";
import { SafeImg } from "./ui";

/** Ficha del perfil tal como la ve el dueño de la habitación */
export function ProfileSummary({ p, compact = false }: { p: Profile; compact?: boolean }) {
  const tags = [
    p.gender && p.gender !== "prefiero_no_decir" && GENDER_LABELS[p.gender],
    p.smoker === false && "🚭 No fuma",
    p.smoker === true && "Fuma",
    p.has_pets === true && "🐾 Tiene mascota",
    p.has_pets === false && "Sin mascotas",
    p.schedule && SCHEDULE_LABELS[p.schedule],
    p.lifestyle && LIFESTYLE_LABELS[p.lifestyle],
    p.stay_months && `📅 ${stayLabel(p.stay_months)}`,
    p.budget_max && `Hasta $${p.budget_max}`,
    p.move_in_date &&
      `Desde ${new Date(p.move_in_date + "T12:00").toLocaleDateString("es-VE", { day: "numeric", month: "short" })}`,
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <SafeImg
          src={p.avatar_url}
          alt={p.name}
          fallbackIcon={false}
          className="w-14 h-14 rounded-full object-cover shrink-0"
        />
        <div className="min-w-0">
          <p className="font-semibold text-ink leading-tight">
            {fullName(p)}
            {p.age ? <span className="font-normal text-muted">, {p.age}</span> : null}
          </p>
          <p className="text-sm text-muted truncate">{occupationLine(p)}</p>
        </div>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <span key={t} className="text-xs text-ink/70 bg-gray-100 px-2 py-0.5 rounded">
              {t}
            </span>
          ))}
        </div>
      )}
      {!compact && p.bio && <p className="text-sm text-ink/80 leading-relaxed">{p.bio}</p>}
    </div>
  );
}
