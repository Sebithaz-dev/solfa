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

      <div className="mt-3 rounded-2xl border border-line bg-surface-2/45 p-1.5 sm:p-2">
        <div className="relative h-36 overflow-hidden rounded-xl sm:h-44">
          <div className="flex h-full gap-[2px]">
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
                  className="piano-key piano-white-key min-w-0 flex-1 rounded-b-md"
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
            const width = (100 / model.whiteKeys.length) * 0.6;
            return (
              <button
                key={key.id}
                type="button"
                disabled={answered || unavailable}
                data-state={state}
                aria-label={`Tecla negra ${key.index + 1} de ${model.blackKeys.length}, entre las teclas blancas ${key.afterWhiteIndex + 1} y ${key.afterWhiteIndex + 2}`}
                onClick={() => pressKey(key.midi)}
                className="piano-key piano-black-key absolute top-0 z-10 h-[60%] rounded-b-[0.35rem]"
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
