import type { ClefId } from "../music/types";
import {
  describeStaffPosition,
  getStaffPosition,
  isLinePosition,
  getLineNumber,
  getSpaceNumber,
} from "../music/staff";
import { formatPitchWithScientific } from "../music/pitch";
import type { PendingReviewEntry } from "./review";

export interface ReviewEntryView {
  readonly key: string;
  readonly kind: "note-name" | "staff-location";
  readonly title: string;
  readonly description: string;
  readonly position: number;
  readonly failures: number;
}

function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Etiqueta legible para mostrar una entrada del libro de fallos. */
export function describeReviewEntry(
  clef: ClefId,
  pending: PendingReviewEntry,
): ReviewEntryView {
  if (pending.parsed.kind === "note-name") {
    const position = getStaffPosition(clef, pending.parsed.pitch);
    return {
      key: pending.key,
      kind: "note-name",
      title: formatPitchWithScientific(pending.parsed.pitch),
      description: capitalise(describeStaffPosition(position)),
      position,
      failures: pending.entry.failures,
    };
  }

  const position = pending.parsed.position;
  const title = isLinePosition(position)
    ? `Línea ${getLineNumber(position)}`
    : `Espacio ${getSpaceNumber(position)}`;

  return {
    key: pending.key,
    kind: "staff-location",
    title,
    description: capitalise(describeStaffPosition(position)),
    position,
    failures: pending.entry.failures,
  };
}

/** Ordena las entradas por posición del pentagrama y luego por fallos. */
export function sortReviewEntryViews(
  views: readonly ReviewEntryView[],
): ReviewEntryView[] {
  return [...views].sort(
    (a, b) =>
      a.position - b.position ||
      b.failures - a.failures ||
      a.key.localeCompare(b.key),
  );
}
