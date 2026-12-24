import Link from "next/link";
import { ReviewExperience } from "@/components/practice/ReviewExperience";
import { ArrowLeftIcon } from "@/components/ui/Icons";

export const metadata = {
  title: "Repaso adaptativo",
  description:
    "Repasa las notas y posiciones que has fallado, con sesiones ponderadas de diez preguntas.",
};

export default function ReviewPage() {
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
        <p className="eyebrow">Repaso adaptativo</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
          Repasa justo lo que se te resiste
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          Tus fallos se guardan por clave en este dispositivo. El repaso
          prioriza lo que más veces has fallado y deja de insistir en lo que ya
          aciertas dos veces seguidas.
        </p>
      </header>

      <div className="mt-8">
        <ReviewExperience />
      </div>
    </div>
  );
}
