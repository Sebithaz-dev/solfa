import { getLedgerPositions, getStemDirection } from "@/lib/music/staff";
import type { Accidental } from "@/lib/music/types";
import { AccidentalGlyph } from "./AccidentalGlyph";
import {
  LEDGER_HALF_WIDTH,
  NOTE_X,
  STAFF_STROKE_WIDTH,
  yForPosition,
} from "./scoreLayout";

interface NoteGlyphProps {
  position: number;
  accidental?: Accidental;
  x?: number;
  showStem?: boolean;
}

export function NoteGlyph({
  position,
  accidental = 0,
  x = NOTE_X,
  showStem = true,
}: NoteGlyphProps) {
  const y = yForPosition(position);
  const ledgerPositions = getLedgerPositions(position);
  const stemDirection = getStemDirection(position);
  const stemX = stemDirection === "up" ? x + 7.3 : x - 7.3;
  const stemStartY = stemDirection === "up" ? y - 0.5 : y + 0.5;
  const stemEndY = stemDirection === "up" ? y - 46 : y + 46;

  return (
    <g>
      {ledgerPositions.map((ledger) => {
        const ledgerY = yForPosition(ledger);
        return (
          <line
            key={ledger}
            x1={x - LEDGER_HALF_WIDTH}
            x2={x + LEDGER_HALF_WIDTH}
            y1={ledgerY}
            y2={ledgerY}
            stroke="currentColor"
            strokeWidth={STAFF_STROKE_WIDTH}
            strokeLinecap="round"
          />
        );
      })}

      {accidental !== 0 && (
        <AccidentalGlyph accidental={accidental} x={x - 27} y={y} />
      )}

      <ellipse
        cx={x}
        cy={y}
        rx={8.7}
        ry={6.4}
        transform={`rotate(-20 ${x} ${y})`}
        fill="currentColor"
      />

      {showStem && (
        <line
          x1={stemX}
          x2={stemX}
          y1={stemStartY}
          y2={stemEndY}
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      )}
    </g>
  );
}
