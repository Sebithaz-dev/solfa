import Link from "next/link";
import { EarTrainingExperience } from "@/components/ear/EarTrainingExperience";
import { ArrowLeftIcon } from "@/components/ui/Icons";

export const metadata = {
  title: "Entrenamiento auditivo",
  description:
    "Entrena el oído reconociendo notas e intervalos: escucha, elige y comprueba al instante. Audio local, sin cuentas y sin conexión.",
};

export default function EarTrainingPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Volver a inicio
      </Link>

      <div className="mt-5">
        <EarTrainingExperience />
      </div>
    </div>
  );
}
