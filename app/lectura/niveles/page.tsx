import Link from "next/link";
import { LevelsExplorer } from "@/components/practice/LevelsExplorer";
import { LevelsNotice } from "@/components/practice/LevelsNotice";
import { ArrowLeftIcon } from "@/components/ui/Icons";

export const metadata = {
  title: "Niveles progresivos",
  description:
    "Ocho niveles de lectura musical, del reconocimiento de líneas y espacios a las alteraciones y líneas adicionales.",
};

export default function LevelsPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        href="/lectura"
        className="inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Volver a lectura musical
      </Link>

      <header className="mt-5 max-w-2xl">
        <p className="eyebrow">Niveles progresivos</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
          Ocho pasos para leer mejor
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          Cada nivel propone diez ejercicios y se considera superado con ocho
          aciertos. No hay bloqueos: si ya dominas la lectura, entra
          directamente en el nivel que quieras.
        </p>
      </header>

      <div className="mt-8">
        <LevelsExplorer />
      </div>

      <LevelsNotice />
    </div>
  );
}
