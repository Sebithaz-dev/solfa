import Link from "next/link";
import { buttonClassName } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/Icons";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-5 py-20 text-center sm:px-8 sm:py-28">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl">
        Esta nota no está en el pentagrama
      </h1>
      <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
        La página que buscas no existe o ha cambiado de sitio. Vuelve al inicio
        o entra directamente en la sección de lectura musical.
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className={buttonClassName({ size: "lg" })}>
          Volver al inicio
        </Link>
        <Link
          href="/lectura"
          className={buttonClassName({ variant: "secondary", size: "lg" })}
        >
          Ir a lectura musical
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
