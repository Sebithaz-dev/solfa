import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LevelPractice } from "@/components/practice/LevelPractice";
import { ArrowLeftIcon } from "@/components/ui/Icons";
import {
  getLevel,
  LEVEL_IDS,
  TOTAL_LEVELS,
} from "@/lib/levels/definitions";

interface LevelPageProps {
  params: Promise<{ levelId: string }>;
}

export function generateStaticParams() {
  return LEVEL_IDS.map((levelId) => ({ levelId }));
}

export async function generateMetadata({ params }: LevelPageProps) {
  const { levelId } = await params;
  const level = getLevel(levelId);
  if (!level) return { title: "Nivel no encontrado" };
  return {
    title: `Nivel ${level.number}: ${level.title}`,
    description: level.summary,
  };
}

function LevelPageSkeleton() {
  return (
    <div role="status" aria-label="Cargando nivel" className="animate-pulse">
      <div className="flex items-center justify-between gap-3">
        <div className="h-5 w-36 rounded-full bg-surface-2" />
        <div className="h-4 w-24 rounded-full bg-surface-2" />
      </div>
      <div className="mt-7 space-y-5">
        <div className="space-y-3">
          <div className="h-3 w-24 rounded-full bg-surface-2" />
          <div className="h-9 w-64 max-w-full rounded-xl bg-surface-2" />
          <div className="h-4 w-full max-w-xl rounded-full bg-surface-2" />
          <div className="h-4 w-4/5 max-w-lg rounded-full bg-surface-2" />
        </div>
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-16 rounded-2xl bg-surface-2" />
          ))}
        </div>
        <div className="card h-80" />
      </div>
    </div>
  );
}

async function LevelContent({ params }: LevelPageProps) {
  const { levelId } = await params;
  const level = getLevel(levelId);
  if (!level) notFound();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/lectura/niveles"
          className="inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Todos los niveles
        </Link>
        <span className="text-xs font-medium text-muted">
          Nivel {level.number} de {TOTAL_LEVELS}
        </span>
      </div>

      <div className="mt-7">
        <LevelPractice levelId={level.id} />
      </div>

      <aside className="mt-6 rounded-2xl border border-line bg-surface/50 px-5 py-4 text-xs leading-relaxed text-muted sm:text-sm">
        <strong className="font-semibold text-ink">Cómo funciona:</strong> cada
        respuesta cuenta para tus estadísticas. Al terminar las diez preguntas
        se guarda tu mejor resultado y, si aciertas al menos{" "}
        {level.passThreshold}, el nivel queda marcado como aprobado en la clave
        activa.
      </aside>
    </>
  );
}

export default function LevelPage({ params }: LevelPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <Suspense fallback={<LevelPageSkeleton />}>
        <LevelContent params={params} />
      </Suspense>
    </div>
  );
}
