import Link from "next/link";
import { FreePracticeExperience } from "@/components/practice/FreePracticeExperience";
import { ArrowLeftIcon } from "@/components/ui/Icons";

export const metadata = {
  title: "Práctica libre",
  description:
    "Configura tu sesión de lectura musical paso a paso: clave, método de respuesta con opciones o teclado de piano, rango de notas, alteraciones y dificultad.",
};

export default function FreePracticePage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        href="/lectura"
        className="inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Volver a lectura musical
      </Link>

      <div className="mt-5">
        <FreePracticeExperience />
      </div>
    </div>
  );
}
