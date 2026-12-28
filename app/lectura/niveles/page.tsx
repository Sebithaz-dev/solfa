import { EditorialHero } from "@/components/layout/EditorialHero";
import { LevelsExplorer } from "@/components/practice/LevelsExplorer";
import { LevelsNotice } from "@/components/practice/LevelsNotice";

export const metadata = {
  title: "Niveles progresivos",
  description:
    "Ocho niveles de lectura musical, del reconocimiento de líneas y espacios a las alteraciones y líneas adicionales.",
};

export default function LevelsPage() {
  return (
    <>
      <EditorialHero
        eyebrow="Niveles progresivos"
        title={
          <>
            Ocho pasos para{" "}
            <span className="text-accent-strong">leer mejor.</span>
          </>
        }
        description="Cada nivel propone diez ejercicios y se considera superado con ocho aciertos. No hay bloqueos: si ya dominas la lectura, entra directamente en el nivel que quieras."
        backHref="/lectura"
        backLabel="Volver a lectura musical"
      />

      <div className="mx-auto max-w-5xl px-5 pb-16 sm:px-8 sm:pb-20">
        <LevelsExplorer />
      </div>

      <LevelsNotice />
    </>
  );
}
