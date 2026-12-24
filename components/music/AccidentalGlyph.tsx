import type { Accidental } from "@/lib/music/types";

interface AccidentalGlyphProps {
  accidental: Accidental;
  x: number;
  y: number;
}

function SharpGlyph({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1={-3.6} y1={-12} x2={-3.6} y2={11} strokeWidth={1.8} />
      <line x1={3.6} y1={-13} x2={3.6} y2={10} strokeWidth={1.8} />
      <line x1={-8} y1={-3.2} x2={8} y2={-6.4} strokeWidth={2.7} />
      <line x1={-8} y1={6.2} x2={8} y2={3} strokeWidth={2.7} />
    </g>
  );
}

function FlatGlyph({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1={-1.5} y1={-17} x2={-1.5} y2={9} />
      <path d="M -1.5 9 C 6 6 11 1.5 9.5 -2.5 C 8.2 -6 3.5 -4.2 -1.5 0.5" />
    </g>
  );
}

export function AccidentalGlyph({
  accidental,
  x,
  y,
}: AccidentalGlyphProps) {
  if (accidental === 1) return <SharpGlyph x={x} y={y} />;
  if (accidental === -1) return <FlatGlyph x={x} y={y} />;
  return null;
}
