import { VexFlowDiagram } from "@/components/music/VexFlowDiagram";

/** Ilustración decorativa de la portada: una melodía sencilla en clave de Sol. */
export function HeroScore() {
  return (
    <VexFlowDiagram variant="hero" decorative className="text-staff" />
  );
}
