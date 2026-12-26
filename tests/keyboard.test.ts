import { describe, expect, it } from "vitest";
import { getPitchAtPosition } from "@/lib/music/staff";
import {
  buildPianoKeyboard,
  findKeyboardKeyIdByMidi,
  keyboardAnswerId,
  KEYBOARD_ANSWER_PREFIX,
  normalizeMidiToKeyboard,
  parseKeyboardAnswerMidi,
  pitchToMidi,
} from "@/lib/practice/keyboard";
import {
  buildFreePracticeRule,
  DEFAULT_FREE_PRACTICE_SETTINGS,
  normalizeFreeSettings,
} from "@/lib/practice/settings";

describe("teclado de piano fijo de una octava (Do a Si)", () => {
  it("convierte alturas a MIDI con Do central = 60", () => {
    expect(pitchToMidi({ step: "C", octave: 4, accidental: 0 })).toBe(60);
    expect(pitchToMidi({ step: "A", octave: 4, accidental: 0 })).toBe(69);
    expect(pitchToMidi({ step: "C", octave: 4, accidental: 1 })).toBe(61);
    expect(pitchToMidi({ step: "D", octave: 4, accidental: -1 })).toBe(61);
    expect(pitchToMidi({ step: "B", octave: 3, accidental: 0 })).toBe(59);
  });

  it("construye siempre 7 teclas blancas y 5 negras, de Do a Si", () => {
    const model = buildPianoKeyboard();
    expect(model.whiteKeys).toHaveLength(7);
    expect(model.blackKeys).toHaveLength(5);
    expect(model.whiteKeys.map((key) => key.pitch.step)).toEqual([
      "C",
      "D",
      "E",
      "F",
      "G",
      "A",
      "B",
    ]);
    expect(
      model.whiteKeys.every(
        (key) =>
          key.pitch.octave === 4 && key.pitch.accidental === 0,
      ),
    ).toBe(true);
    expect(model.lowPitch).toEqual(model.whiteKeys[0].pitch);
    expect(model.highPitch).toEqual(model.whiteKeys[6].pitch);
    expect(model.whiteKeys.map((key) => key.midi)).toEqual([
      60, 62, 64, 65, 67, 69, 71,
    ]);
    expect(model.blackKeys.map((key) => key.afterWhiteIndex)).toEqual([
      0, 1, 3, 4, 5,
    ]);
    expect(model.blackKeys.map((key) => key.midi)).toEqual([
      61, 63, 66, 68, 70,
    ]);
    expect(model.minMidi).toBe(60);
    expect(model.maxMidi).toBe(71);
  });

  it("mantiene exactamente el mismo teclado en cada construcción", () => {
    expect(buildPianoKeyboard()).toEqual(buildPianoKeyboard());
  });

  it("localiza teclas por clase de altura y acepta enarmónicos y otras octavas", () => {
    const model = buildPianoKeyboard();
    const fSharp4 = getPitchAtPosition("treble", 1, 1);
    const gFlat4 = getPitchAtPosition("treble", 2, -1);
    const fSharp5 = { ...fSharp4, octave: 5 };
    expect(fSharp4).toEqual({ step: "F", octave: 4, accidental: 1 });
    expect(gFlat4).toEqual({ step: "G", octave: 4, accidental: -1 });
    expect(pitchToMidi(fSharp4)).toBe(pitchToMidi(gFlat4));

    const keyId = findKeyboardKeyIdByMidi(model, pitchToMidi(fSharp4));
    expect(keyId).toBe("black-2");
    expect(findKeyboardKeyIdByMidi(model, pitchToMidi(gFlat4))).toBe(keyId);
    expect(findKeyboardKeyIdByMidi(model, pitchToMidi(fSharp5))).toBe(keyId);
    expect(findKeyboardKeyIdByMidi(model, pitchToMidi({ step: "C", octave: 3, accidental: 0 }))).toBe(
      "white-0",
    );
    expect(findKeyboardKeyIdByMidi(model, pitchToMidi({ step: "C", octave: 5, accidental: 0 }))).toBe(
      "white-0",
    );
    expect(findKeyboardKeyIdByMidi(model, 62)).toBe("white-1");
    expect(findKeyboardKeyIdByMidi(model, 66.5)).toBeNull();

    expect(normalizeMidiToKeyboard(72)).toBe(60);
    expect(normalizeMidiToKeyboard(59)).toBe(71);

    expect(keyboardAnswerId("F#", pitchToMidi(fSharp5), 66)).toBe("F#");
    expect(keyboardAnswerId("Gb", pitchToMidi(gFlat4), 66)).toBe("Gb");
    expect(keyboardAnswerId("F#", pitchToMidi(fSharp4), 63)).toBe(
      `${KEYBOARD_ANSWER_PREFIX}63`,
    );
    expect(parseKeyboardAnswerMidi(`${KEYBOARD_ANSWER_PREFIX}63`)).toBe(63);
    expect(parseKeyboardAnswerMidi("F#")).toBeNull();
    expect(parseKeyboardAnswerMidi(`${KEYBOARD_ANSWER_PREFIX}no`)).toBeNull();
  });

  it("conserva el rango elegido en modo teclado sin recortarlo a una octava", () => {
    const insideStaff = normalizeFreeSettings({
      ...DEFAULT_FREE_PRACTICE_SETTINGS,
      answerMethod: "keyboard",
      includeLedgerLines: false,
      minPosition: 2,
      maxPosition: 8,
    });
    expect(insideStaff.answerMethod).toBe("keyboard");
    expect(insideStaff.minPosition).toBe(2);
    expect(insideStaff.maxPosition).toBe(8);

    const withLedger = normalizeFreeSettings({
      ...DEFAULT_FREE_PRACTICE_SETTINGS,
      answerMethod: "keyboard",
      includeLedgerLines: true,
      minPosition: -4,
      maxPosition: 12,
    });
    expect(withLedger.minPosition).toBe(-4);
    expect(withLedger.maxPosition).toBe(12);
    expect(buildFreePracticeRule(withLedger).positions).toEqual([
      -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ]);
    expect("keyboardOctave" in buildFreePracticeRule(withLedger)).toBe(false);

    const defaultRange = normalizeFreeSettings({
      ...DEFAULT_FREE_PRACTICE_SETTINGS,
      answerMethod: "keyboard",
    });
    expect(defaultRange.minPosition).toBe(0);
    expect(defaultRange.maxPosition).toBe(8);
  });
});
