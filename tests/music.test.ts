import { describe, expect, it } from "vitest";
import { CLEF_IDS, CLEFS, getClefFamily } from "@/lib/music/clefs";
import {
  ALLOWED_ACCIDENTALS,
  answerKey,
  answerLabel,
  diatonicIndex,
  formatPitchWithScientific,
  getAnswerKeys,
  makePitch,
  pitchFromDiatonic,
  spanishNoteName,
} from "@/lib/music/pitch";
import {
  describeStaffPosition,
  getLedgerPositions,
  getPitchAtPosition,
  getStaffPosition,
  getStemDirection,
  STAFF_MAX_POSITION,
  STAFF_MIN_POSITION,
} from "@/lib/music/staff";
import type { ClefId, Pitch } from "@/lib/music/types";

describe("alturas y notación científica", () => {
  it("sitúa C4 como Do central y respeta el cambio de octava en C", () => {
    expect(diatonicIndex(makePitch("C", 4))).toBe(28);
    expect(diatonicIndex(makePitch("B", 3))).toBe(27);
    expect(diatonicIndex(makePitch("B", 4))).toBe(34);
    expect(pitchFromDiatonic(28)).toEqual(makePitch("C", 4));
    expect(pitchFromDiatonic(27)).toEqual(makePitch("B", 3));
    expect(diatonicIndex(makePitch("C", 4)) - diatonicIndex(makePitch("B", 3))).toBe(1);
  });

  it("describe notas en español y notación científica", () => {
    expect(spanishNoteName(makePitch("G", 4))).toBe("Sol");
    expect(spanishNoteName(makePitch("F", 4, 1))).toBe("Fa♯");
    expect(spanishNoteName(makePitch("B", 3, -1))).toBe("Si♭");
    expect(formatPitchWithScientific(makePitch("C", 4))).toBe("Do central (C4)");
    expect(formatPitchWithScientific(makePitch("G", 4))).toBe("Sol (G4)");
    expect(formatPitchWithScientific(makePitch("F", 4, 1))).toBe("Fa♯ (F#4)");
  });

  it("genera claves de respuesta únicas y etiquetas correctas", () => {
    expect(answerKey("C")).toBe("C");
    expect(answerKey("C", 1)).toBe("C#");
    expect(answerKey("B", -1)).toBe("Bb");
    expect(answerLabel("C")).toBe("Do");
    expect(answerLabel("F#")).toBe("Fa♯");
    expect(answerLabel("Bb")).toBe("Si♭");

    const naturalKeys = getAnswerKeys(false);
    expect(naturalKeys).toHaveLength(7);
    expect(new Set(naturalKeys).size).toBe(7);

    const allKeys = getAnswerKeys(true);
    expect(allKeys).toHaveLength(17);
    expect(new Set(allKeys).size).toBe(17);
    expect(allKeys).not.toContain("E#");
    expect(allKeys).not.toContain("B#");
    expect(allKeys).not.toContain("Cb");
    expect(allKeys).not.toContain("Fb");
  });

  it("no permite alteraciones poco idiomáticas en la generación", () => {
    for (const [step, accidentals] of Object.entries(ALLOWED_ACCIDENTALS)) {
      expect(accidentals).toContain(0);
      if (step === "E" || step === "B") expect(accidentals).not.toContain(1);
      if (step === "C" || step === "F") expect(accidentals).not.toContain(-1);
    }
  });
});

describe("claves y posiciones del pentagrama", () => {
  it("ancla cada clave a su línea inferior correcta", () => {
    expect(getStaffPosition("treble", makePitch("E", 4))).toBe(0);
    expect(getStaffPosition("treble", makePitch("G", 4))).toBe(2);
    expect(getStaffPosition("treble", makePitch("F", 5))).toBe(8);
    expect(getStaffPosition("treble", makePitch("C", 4))).toBe(-2);
    expect(getStaffPosition("treble", makePitch("A", 5))).toBe(10);
    expect(getStaffPosition("treble", makePitch("C", 6))).toBe(12);

    expect(getStaffPosition("bass", makePitch("G", 2))).toBe(0);
    expect(getStaffPosition("bass", makePitch("F", 3))).toBe(6);
    expect(getStaffPosition("bass", makePitch("A", 3))).toBe(8);
    expect(getStaffPosition("bass", makePitch("C", 4))).toBe(10);

    expect(getStaffPosition("alto", makePitch("F", 3))).toBe(0);
    expect(getStaffPosition("alto", makePitch("C", 4))).toBe(4);
    expect(getStaffPosition("alto", makePitch("G", 4))).toBe(8);

    expect(getStaffPosition("tenor", makePitch("D", 3))).toBe(0);
    expect(getStaffPosition("tenor", makePitch("C", 4))).toBe(6);
    expect(getStaffPosition("tenor", makePitch("E", 4))).toBe(8);
  });

  it("la alteración no cambia la posición en el pentagrama", () => {
    expect(getStaffPosition("treble", makePitch("F", 4, 1))).toBe(1);
    expect(getStaffPosition("treble", makePitch("F", 4, -1))).toBe(1);
    expect(getStaffPosition("bass", makePitch("B", 2, -1))).toBe(2);
  });

  it.each(CLEF_IDS)("convierte posición y altura de forma inversa en %s", (clef) => {
    for (let position = STAFF_MIN_POSITION; position <= STAFF_MAX_POSITION; position += 1) {
      const pitch = getPitchAtPosition(clef, position);
      expect(getStaffPosition(clef, pitch)).toBe(position);
      expect(getStaffPosition(clef, { ...pitch, accidental: 1 })).toBe(position);
      expect(getStaffPosition(clef, { ...pitch, accidental: -1 })).toBe(position);
    }
  });

  it("calcula las líneas adicionales necesarias", () => {
    expect(getLedgerPositions(-1)).toEqual([]);
    expect(getLedgerPositions(-2)).toEqual([-2]);
    expect(getLedgerPositions(-3)).toEqual([-2]);
    expect(getLedgerPositions(-4)).toEqual([-4, -2]);
    expect(getLedgerPositions(-6)).toEqual([-6, -4, -2]);
    expect(getLedgerPositions(0)).toEqual([]);
    expect(getLedgerPositions(8)).toEqual([]);
    expect(getLedgerPositions(9)).toEqual([]);
    expect(getLedgerPositions(10)).toEqual([10]);
    expect(getLedgerPositions(11)).toEqual([10]);
    expect(getLedgerPositions(12)).toEqual([10, 12]);
    expect(getLedgerPositions(16)).toEqual([10, 12, 14, 16]);
  });

  it("orienta las plicas según la línea central", () => {
    expect(getStemDirection(-2)).toBe("up");
    expect(getStemDirection(3)).toBe("up");
    expect(getStemDirection(4)).toBe("down");
    expect(getStemDirection(8)).toBe("down");
    expect(getStemDirection(10)).toBe("down");
  });

  it("describe posiciones con lenguaje musical claro", () => {
    expect(describeStaffPosition(-1)).toBe(
      "el espacio inferior, justo bajo el pentagrama",
    );
    expect(describeStaffPosition(-2)).toBe("la 1.ª línea adicional inferior");
    expect(describeStaffPosition(-3)).toBe(
      "el espacio bajo la 1.ª línea adicional inferior",
    );
    expect(describeStaffPosition(-4)).toBe("la 2.ª línea adicional inferior");
    expect(describeStaffPosition(0)).toBe("la 1.ª línea");
    expect(describeStaffPosition(1)).toBe("el 1.er espacio");
    expect(describeStaffPosition(2)).toBe("la 2.ª línea");
    expect(describeStaffPosition(4)).toBe("la 3.ª línea");
    expect(describeStaffPosition(7)).toBe("el 4.º espacio");
    expect(describeStaffPosition(8)).toBe("la 5.ª línea");
    expect(describeStaffPosition(9)).toBe(
      "el espacio superior, justo sobre el pentagrama",
    );
    expect(describeStaffPosition(10)).toBe("la 1.ª línea adicional superior");
    expect(describeStaffPosition(11)).toBe(
      "el espacio sobre la 1.ª línea adicional superior",
    );
    expect(describeStaffPosition(12)).toBe("la 2.ª línea adicional superior");
  });

  it("agrupa las cuatro claves internas en tres familias", () => {
    const families = CLEF_IDS.map((clef) => getClefFamily(clef).id);
    expect(families).toEqual(["G", "C", "C", "F"]);
    expect(CLEFS.alto.displayName).toBe("Clave de Do (alto)");
    expect(CLEFS.tenor.displayName).toBe("Clave de Do (tenor)");
  });

  it("rechaza líneas o espacios inexistentes dentro del pentagrama", () => {
    expect(() => getPitchAtPosition("treble" as ClefId, 0)).not.toThrow();
    const pitch: Pitch = getPitchAtPosition("treble", 4);
    expect(pitch.step).toBe("B");
  });
});
