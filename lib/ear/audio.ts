import {
  buildIntervalTones,
  buildNoteTones,
  type ToneSpec,
} from "../audio/synth";
import type { EarQuestion } from "./questions";
import { REFERENCE_MIDI } from "./questions";

/** Tonos que corresponden a una pregunta de oído. */
export function getEarQuestionTones(question: EarQuestion): readonly ToneSpec[] {
  if (question.kind === "ear-note") {
    return buildNoteTones(question.target.midi);
  }
  const [root, top] = question.notes;
  return buildIntervalTones(root, top - root);
}

/** Do central de referencia para el modo de reconocimiento de notas. */
export function getEarReferenceTones(): readonly ToneSpec[] {
  return buildNoteTones(REFERENCE_MIDI);
}

/** Dos notas de ejemplo (Do–Sol) para probar el sonido desde los ajustes. */
export function getEarPreviewTones(): readonly ToneSpec[] {
  return buildIntervalTones(REFERENCE_MIDI, 7);
}
