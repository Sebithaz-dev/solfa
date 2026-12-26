import {
  buildIntervalTones,
  buildNoteTones,
  type ToneSpec,
} from "../audio/synth";
import type { EarQuestion } from "./questions";
import { REFERENCE_MIDI } from "./questions";
import type { EarTrainingSettings } from "./settings";
import {
  DEFAULT_EAR_TONALITY_ID,
  getTonalityReferenceMidi,
} from "./tonalities";

/** Tonos que corresponden a una pregunta de oído. */
export function getEarQuestionTones(question: EarQuestion): readonly ToneSpec[] {
  if (question.kind === "ear-note") {
    return buildNoteTones(question.target.midi);
  }
  const [root, top] = question.notes;
  return buildIntervalTones(root, top - root);
}

/** Tónica de la tonalidad elegida como sonido de referencia. */
export function getEarReferenceTones(
  tonality: string = DEFAULT_EAR_TONALITY_ID,
): readonly ToneSpec[] {
  return buildNoteTones(getTonalityReferenceMidi(tonality));
}

/**
 * Dos notas de ejemplo (Do–Sol) para probar el sonido o, en el modo de notas,
 * la tónica de la tonalidad elegida.
 */
export function getEarPreviewTones(
  settings?: Pick<EarTrainingSettings, "mode" | "tonality">,
): readonly ToneSpec[] {
  if (settings?.mode === "note") {
    return getEarReferenceTones(settings.tonality);
  }
  return buildIntervalTones(REFERENCE_MIDI, 7);
}
