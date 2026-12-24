import {
  STAFF_LEFT,
  STAFF_LINE_COUNT,
  STAFF_LINE_GAP,
  STAFF_RIGHT,
  STAFF_STROKE_WIDTH,
  STAFF_TOP,
} from "./scoreLayout";

export function StaffLines() {
  return (
    <g
      stroke="currentColor"
      strokeWidth={STAFF_STROKE_WIDTH}
      strokeLinecap="round"
      aria-hidden="true"
    >
      {Array.from({ length: STAFF_LINE_COUNT }, (_, index) => {
        const y = STAFF_TOP + index * STAFF_LINE_GAP;
        return (
          <line key={y} x1={STAFF_LEFT} x2={STAFF_RIGHT} y1={y} y2={y} />
        );
      })}
    </g>
  );
}
