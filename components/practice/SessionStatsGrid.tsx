import type { SessionStats } from "@/lib/exercises/types";
import { formatAccuracy } from "@/lib/stats/format";

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-1.5 py-2.5 text-center sm:px-3 sm:py-3">
      <dt className="text-[10px] font-medium uppercase leading-tight tracking-[0.07em] text-muted sm:text-[11px]">
        {label}
      </dt>
      <dd className="mt-1 font-display text-xl font-semibold leading-none text-ink sm:text-2xl">
        {value}
      </dd>
    </div>
  );
}

export function SessionStatsGrid({ stats }: { stats: SessionStats }) {
  return (
    <dl
      className="grid grid-cols-5 gap-1.5 sm:gap-3"
      aria-label="Estadísticas de la sesión"
    >
      <Stat label="Ejercicios" value={stats.answered} />
      <Stat label="Aciertos" value={stats.correct} />
      <Stat label="Errores" value={stats.incorrect} />
      <Stat
        label="% acierto"
        value={formatAccuracy(stats.correct, stats.answered)}
      />
      <Stat label="Racha" value={stats.streak} />
    </dl>
  );
}
