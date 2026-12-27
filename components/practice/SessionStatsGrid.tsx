import type { SessionStats } from "@/lib/exercises/types";
import { formatAccuracy } from "@/lib/stats/format";

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="min-w-0 rounded-2xl border border-line bg-surface px-2 py-3 text-center sm:px-3">
      <dt className="text-[10px] font-medium uppercase leading-tight tracking-[0.05em] text-muted sm:text-[11px] sm:tracking-[0.07em]">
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
      className="grid grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-1.5 sm:grid-cols-5 sm:gap-3"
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
