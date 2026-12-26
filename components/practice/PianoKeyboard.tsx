"use client";

import { useId, useMemo } from "react";
import type { Pitch } from "@/lib/music/types";
import {
  buildPianoKeyboard,
  keyboardAnswerId,
  normalizeMidiToKeyboard,
  parseKeyboardAnswerMidi,
  pitchToMidi,
  type PianoKeyboardModel,
} from "@/lib/practice/keyboard";

interface PianoKeyboardProps {
  includeAccidentals: boolean;
  pitch: Pitch;
  correctAnswerId: string;
  selectedAnswerId: string | null;
  onSelect: (answerId: string) => void;
}

type KeyVisualState = "idle" | "correct" | "incorrect" | "dimmed";

function resolveKeyState(
  keyMidi: number,
  answered: boolean,
  correctMidi: number,
  selectedMidi: number | null,
): KeyVisualState {
  if (!answered) return "idle";
  if (keyMidi === correctMidi) return "correct";
  if (keyMidi === selectedMidi) return "incorrect";
  return "dimmed";
}

function getSelectedMidi(
  selectedAnswerId: string | null,
  correctAnswerId: string,
  correctMidi: number,
): number | null {
  if (selectedAnswerId === null) return null;
  if (selectedAnswerId === correctAnswerId) return correctMidi;
  const parsed = parseKeyboardAnswerMidi(selectedAnswerId);
  return parsed === null ? null : normalizeMidiToKeyboard(parsed);
}

export function PianoKeyboard({
  includeAccidentals,
  pitch,
  correctAnswerId,
  selectedAnswerId,
  onSelect,
}: PianoKeyboardProps) {
  const titleId = useId();
  const model: PianoKeyboardModel = useMemo(() => buildPianoKeyboard(), []);

  const answered = selectedAnswerId !== null;
  const correctMidi = normalizeMidiToKeyboard(pitchToMidi(pitch));
  const selectedMidi = getSelectedMidi(
    selectedAnswerId,
    correctAnswerId,
    correctMidi,
  );

  const pressKey = (midi: number) => {
    if (answered) return;
    onSelect(keyboardAnswerId(correctAnswerId, correctMidi, midi));
  };

  return (
    <section aria-labelledby={titleId}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={titleId} className="text-sm font-semibold text-ink">
          Responde en el teclado
        </h3>
        <span className="text-xs text-muted">Do a Si · sin nombres</span>
      </div>

      <div className="mt-2.5 rounded-[1.65rem] border border-line bg-surface-2/75 p-2 shadow-[inset_0_2px_7px_rgba(28,38,32,0.12)] sm:p-2.5">
        <div className="relative h-40 overflow-hidden rounded-[1.1rem] sm:h-48">
          <div className="flex h-full gap-[3px]">
            {model.whiteKeys.map((key) => {
              const state = resolveKeyState(
                key.midi,
                answered,
                correctMidi,
                selectedMidi,
              );
              return (
                <button
                  key={key.id}
                  type="button"
                  disabled={answered}
                  data-state={state}
                  aria-label={`Tecla blanca ${key.index + 1} de ${model.whiteKeys.length}`}
                  onClick={() => pressKey(key.midi)}
                  className="piano-key piano-white-key min-w-0 flex-1 rounded-b-lg"
                />
              );
            })}
          </div>

          {model.blackKeys.map((key) => {
            const state = resolveKeyState(
              key.midi,
              answered,
              correctMidi,
              selectedMidi,
            );
            const unavailable = !includeAccidentals;
            const width = (100 / model.whiteKeys.length) * 0.62;
            return (
              <button
                key={key.id}
                type="button"
                disabled={answered || unavailable}
                data-state={state}
                aria-label={`Tecla negra ${key.index + 1} de ${model.blackKeys.length}, entre las teclas blancas ${key.afterWhiteIndex + 1} y ${key.afterWhiteIndex + 2}`}
                onClick={() => pressKey(key.midi)}
                className="piano-key piano-black-key absolute top-0 z-10 h-[62%] rounded-b-md"
                style={{
                  left: `${((key.afterWhiteIndex + 1) / model.whiteKeys.length) * 100}%`,
                  width: `${width}%`,
                }}
              />
            );
          })}
        </div>
      </div>

      {!includeAccidentals && !answered && (
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Esta práctica es solo de notas naturales: las teclas negras no están
          disponibles.
        </p>
      )}
    </section>
  );
}
