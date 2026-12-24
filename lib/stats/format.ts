/** Porcentaje entero de aciertos, o null si todavía no hay respuestas. */
export function calculateAccuracy(
  correct: number,
  answered: number,
): number | null {
  if (answered <= 0) return null;
  return Math.round((correct / answered) * 100);
}

export function formatAccuracy(correct: number, answered: number): string {
  const accuracy = calculateAccuracy(correct, answered);
  return accuracy === null ? "—" : `${accuracy}%`;
}
