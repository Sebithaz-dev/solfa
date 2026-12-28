import { ReviewExperience } from "@/components/practice/ReviewExperience";

export const metadata = {
  title: "Repaso adaptativo",
  description:
    "Repasa las notas y posiciones que has fallado, con sesiones ponderadas de diez preguntas.",
};

export default function ReviewPage() {
  return <ReviewExperience />;
}
