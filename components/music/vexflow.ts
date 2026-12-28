import { getPitchAtPosition } from "@/lib/music/staff";
import type { Accidental, ClefId } from "@/lib/music/types";
import {
  getFigure,
  getTimeSignature,
  type FigureId,
  type TimeSignatureId,
} from "@/lib/rhythm/figures";
import { SCORE_HEIGHT, SCORE_WIDTH } from "./scoreLayout";

type VexFlowModule = typeof import("vexflow/core");

export const RHYTHM_SCORE_WIDTH = 440;
export const RHYTHM_SCORE_HEIGHT = 136;
const RHYTHM_LINE_SPACING = 14;
const RHYTHM_STAVE_TOP_Y = 34;
const RHYTHM_STAVE_X = 20;
const RHYTHM_STAVE_WIDTH = 400;

/**
 * Geometría compartida con el pentagrama histórico (440 × 204): líneas de
 * 14 px centradas verticalmente (de y = 74 a y = 130). La fuente musical de
 * VexFlow se escala en la misma proporción para conservar el tamaño de notas
 * y claves.
 */
const LINE_SPACING = 14;
const MUSIC_FONT_SIZE = 42;
const STAVE_TOP_Y = 74;
const STAVE_X = 24;
const STAVE_WIDTH = 392;

const HERO_POSITIONS = [0, 2, 4, 6, 8] as const;
const HERO_ACCENT_INDEX = 2;

let vexFlowPromise: Promise<VexFlowModule> | null = null;
let fontsPromise: Promise<void> | null = null;

function loadMusicFonts(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) {
    return Promise.resolve();
  }

  if (!fontsPromise) {
    fontsPromise = Promise.all([
      document.fonts.load('30px "Bravura"'),
      document.fonts.load('30px "Academico"'),
    ])
      .then(() => document.fonts.ready)
      .then(() => undefined)
      .catch((error: unknown) => {
        fontsPromise = null;
        throw error;
      });
  }

  return fontsPromise;
}

/**
 * Carga diferida y compartida de VexFlow y de sus fuentes autohospedadas.
 * Si falla (por ejemplo, sin red antes de completar el precache), se olvida
 * la promesa para permitir un reintento posterior.
 */
export function loadVexFlow(): Promise<VexFlowModule> {
  if (!vexFlowPromise) {
    vexFlowPromise = Promise.all([import("vexflow/core"), loadMusicFonts()])
      .then(([vexflow]) => {
        if (vexflow.MetricsDefaults.fontSize !== MUSIC_FONT_SIZE) {
          vexflow.MetricsDefaults.fontSize = MUSIC_FONT_SIZE;
          vexflow.Metrics.clear();
        }
        return vexflow;
      })
      .catch((error: unknown) => {
        vexFlowPromise = null;
        throw error;
      });
  }

  return vexFlowPromise;
}

export interface StaffNoteScene {
  readonly clef: ClefId;
  readonly position: number;
  readonly accidental: Accidental;
  readonly showClef: boolean;
  readonly showStem: boolean;
}

function prepareSvg(
  vexflow: VexFlowModule,
  target: HTMLDivElement,
  width = SCORE_WIDTH,
  height = SCORE_HEIGHT,
) {
  target.replaceChildren();
  const renderer = new vexflow.Renderer(
    target,
    vexflow.Renderer.Backends.SVG,
  );
  renderer.resize(width, height);

  // VexFlow fija en línea un ancho de 440 px para el contenedor y el SVG.
  // Lo liberamos y dejamos que el viewBox escale con la tarjeta.
  target.style.removeProperty("width");
  target.style.removeProperty("height");
  const svg = target.querySelector("svg");
  if (svg) {
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.style.width = "100%";
    svg.style.height = "100%";
  }

  const context = renderer.getContext();
  context.setFillStyle("currentColor");
  context.setStrokeStyle("currentColor");
  return context;
}

function drawStave(
  vexflow: VexFlowModule,
  context: ReturnType<typeof prepareSvg>,
  clef: ClefId,
  showClef: boolean,
) {
  const stave = new vexflow.Stave(
    STAVE_X,
    STAVE_TOP_Y - LINE_SPACING,
    STAVE_WIDTH,
    {
      spacingBetweenLinesPx: LINE_SPACING,
      spaceAboveStaffLn: 1,
      spaceBelowStaffLn: 1,
      leftBar: false,
      rightBar: false,
    },
  );
  if (showClef) stave.addClef(clef);
  stave.setContext(context).draw();
  return stave;
}

function createNote(
  vexflow: VexFlowModule,
  clef: ClefId,
  position: number,
  accidental: Accidental,
) {
  const pitch = getPitchAtPosition(clef, position, accidental);
  const mark =
    pitch.accidental === 1 ? "#" : pitch.accidental === -1 ? "b" : "";
  const key = `${pitch.step.toLowerCase()}${mark}/${pitch.octave}`;

  const note = new vexflow.StaveNote({
    keys: [key],
    duration: "q",
    clef,
    autoStem: true,
  });
  note.setStyle({ fillStyle: "currentColor", strokeStyle: "currentColor" });

  if (pitch.accidental !== 0) {
    const modifier = new vexflow.Accidental(pitch.accidental === 1 ? "#" : "b");
    modifier.setStyle({
      fillStyle: "currentColor",
      strokeStyle: "currentColor",
    });
    note.addModifier(modifier, 0);
  }

  return note;
}

/** Dibuja pentagrama y clave sin nota para la selección visual de clave. */
export function drawClefDiagram(
  vexflow: VexFlowModule,
  target: HTMLDivElement,
  clef: ClefId,
): void {
  const context = prepareSvg(vexflow, target);
  drawStave(vexflow, context, clef, true);
}

/** Dibuja una única nota en el pentagrama, con la misma escena que StaffNote. */
export function drawStaffNote(
  vexflow: VexFlowModule,
  target: HTMLDivElement,
  scene: StaffNoteScene,
): void {
  const context = prepareSvg(vexflow, target);
  const stave = drawStave(vexflow, context, scene.clef, scene.showClef);
  const note = createNote(
    vexflow,
    scene.clef,
    scene.position,
    scene.accidental,
  );

  // Tres silencios invisibles colocan la nota en el último tiempo, a la
  // derecha del pentagrama, lejos de la clave.
  const tickables = [
    new vexflow.GhostNote("q"),
    new vexflow.GhostNote("q"),
    new vexflow.GhostNote("q"),
    note,
  ];
  const voice = new vexflow.Voice({ numBeats: 4, beatValue: 4 }).addTickables(
    tickables,
  );
  new vexflow.Formatter()
    .joinVoices([voice])
    .formatToStave([voice], stave);
  voice.draw(context, stave);

  if (!scene.showStem) {
    target.querySelectorAll(".vf-stem").forEach((stem) => stem.remove());
  }
}

export interface RhythmScoreScene {
  readonly figures: readonly FigureId[];
  /** Compás que se dibuja en el pentagrama; null si debe ocultarse. */
  readonly timeSignature: TimeSignatureId | null;
  /** Compás usado para agrupar las barras de corcheas. */
  readonly beamMeter: TimeSignatureId | null;
  readonly measures: number;
  readonly measureTicks: number;
  /** Reserva el hueco final para una figura que falta. */
  readonly placeholder?: boolean;
}

const GHOST_DURATIONS: readonly { readonly ticks: number; readonly duration: string }[] = [
  { ticks: 16, duration: "w" },
  { ticks: 12, duration: "hd" },
  { ticks: 8, duration: "h" },
  { ticks: 6, duration: "qd" },
  { ticks: 4, duration: "q" },
  { ticks: 2, duration: "8" },
  { ticks: 1, duration: "16" },
];

const REST_LINES: Partial<Record<FigureId, number>> = {
  "whole-rest": 4,
  "half-rest": 3,
  "quarter-rest": 3,
  "eighth-rest": 3,
};

function ghostDurationForTicks(ticks: number): string {
  const match = GHOST_DURATIONS.find((item) => item.ticks <= ticks);
  return match?.duration ?? "16";
}

function ghostFillers(ticks: number): string[] {
  const result: string[] = [];
  let remaining = Math.max(0, Math.round(ticks));
  while (remaining > 0) {
    const match = GHOST_DURATIONS.find((item) => item.ticks <= remaining);
    if (!match) break;
    result.push(match.duration);
    remaining -= match.ticks;
  }
  return result;
}

function createRhythmNote(vexflow: VexFlowModule, figureId: FigureId) {
  const figure = getFigure(figureId);
  const restLine = REST_LINES[figureId];
  const note = new vexflow.StaveNote({
    keys: ["b/4"],
    duration: figure.vexDuration,
    type: figure.isRest ? "r" : "n",
    stemDirection: figure.isRest ? undefined : vexflow.Stem.DOWN,
    autoStem: false,
    restLine,
  });
  note.setStyle({ fillStyle: "currentColor", strokeStyle: "currentColor" });
  if (figure.vexDots > 0) {
    vexflow.Dot.buildAndAttach([note], { all: true });
  }
  return note;
}

function drawRhythmMeasure(
  vexflow: VexFlowModule,
  context: ReturnType<typeof prepareSvg>,
  target: HTMLDivElement,
  stave: InstanceType<VexFlowModule["Stave"]>,
  figures: readonly FigureId[],
  beamMeter: TimeSignatureId | null,
  trailingGhostTicks: number,
) {
  const notes = figures.map((figureId) => createRhythmNote(vexflow, figureId));
  const fillers = ghostFillers(trailingGhostTicks).map(
    (duration) => new vexflow.GhostNote(duration),
  );
  const tickables = [...notes, ...fillers];
  if (tickables.length === 0) return;

  const voice = new vexflow.Voice({ numBeats: 4, beatValue: 4 })
    .setMode(vexflow.Voice.Mode.SOFT)
    .addTickables(tickables);

  const beams = notes.some((note) => !note.isRest())
    ? vexflow.Beam.generateBeams(tickables, {
        groups: vexflow.Beam.getDefaultBeamGroups(beamMeter ?? "4/4"),
        stemDirection: vexflow.Stem.DOWN,
      })
    : [];

  new vexflow.Formatter()
    .joinVoices([voice])
    .formatToStave([voice], stave);
  voice.draw(context, stave);

  for (const beam of beams) {
    beam.setContext(context).draw();
  }

  void target;
}

/** Dibuja una figura o un patrón rítmico sobre un pentagrama sin clave. */
export function drawRhythmScore(
  vexflow: VexFlowModule,
  target: HTMLDivElement,
  scene: RhythmScoreScene,
): void {
  const context = prepareSvg(
    vexflow,
    target,
    RHYTHM_SCORE_WIDTH,
    RHYTHM_SCORE_HEIGHT,
  );
  if (scene.figures.length === 0) return;

  const timeSignatureLabel = scene.timeSignature;

  // Una sola figura sin compás: se centra con dos silencios fantasma.
  if (
    scene.figures.length === 1 &&
    timeSignatureLabel === null &&
    scene.measures === 1
  ) {
    const figure = getFigure(scene.figures[0]);
    const stave = new vexflow.Stave(
      RHYTHM_STAVE_X,
      RHYTHM_STAVE_TOP_Y,
      RHYTHM_STAVE_WIDTH,
      {
        spacingBetweenLinesPx: RHYTHM_LINE_SPACING,
        spaceAboveStaffLn: 1,
        spaceBelowStaffLn: 1,
      },
    );
    stave.setBegBarType(vexflow.BarlineType.NONE);
    stave.setEndBarType(vexflow.BarlineType.NONE);
    stave.setContext(context).draw();

    const pad = ghostDurationForTicks(figure.ticks);
    const note = createRhythmNote(vexflow, scene.figures[0]);
    const tickables = [
      new vexflow.GhostNote(pad),
      note,
      new vexflow.GhostNote(pad),
    ];
    const voice = new vexflow.Voice({ numBeats: 4, beatValue: 4 })
      .setMode(vexflow.Voice.Mode.SOFT)
      .addTickables(tickables);
    new vexflow.Formatter()
      .joinVoices([voice])
      .formatToStave([voice], stave);
    voice.draw(context, stave);
    return;
  }

  const measures = Math.max(1, scene.measures);
  const gap = measures > 1 ? 12 : 0;
  const width = (RHYTHM_STAVE_WIDTH - gap * (measures - 1)) / measures;
  const total = scene.measureTicks * measures;
  const sum = scene.figures.reduce(
    (accumulator, id) => accumulator + getFigure(id).ticks,
    0,
  );
  const placeholderTicks = scene.placeholder ? Math.max(0, total - sum) : 0;

  let figureIndex = 0;
  for (let measure = 0; measure < measures; measure += 1) {
    const stave = new vexflow.Stave(
      RHYTHM_STAVE_X + measure * (width + gap),
      RHYTHM_STAVE_TOP_Y,
      width,
      {
        spacingBetweenLinesPx: RHYTHM_LINE_SPACING,
        spaceAboveStaffLn: 1,
        spaceBelowStaffLn: 1,
      },
    );
    stave.setBegBarType(vexflow.BarlineType.NONE);
    stave.setEndBarType(
      measure === measures - 1
        ? vexflow.BarlineType.END
        : vexflow.BarlineType.SINGLE,
    );
    if (measure === 0 && timeSignatureLabel) {
      stave.addTimeSignature(getTimeSignature(timeSignatureLabel).id);
    }
    stave.setContext(context).draw();

    const measureFigures: FigureId[] = [];
    let ticksInMeasure = 0;
    while (figureIndex < scene.figures.length) {
      const id = scene.figures[figureIndex];
      const ticks = getFigure(id).ticks;
      if (ticksInMeasure > 0 && ticksInMeasure + ticks > scene.measureTicks) {
        break;
      }
      measureFigures.push(id);
      figureIndex += 1;
      ticksInMeasure += ticks;
      if (ticksInMeasure >= scene.measureTicks) break;
    }

    const trailingGhosts =
      measure === measures - 1 ? placeholderTicks : 0;
    drawRhythmMeasure(
      vexflow,
      context,
      target,
      stave,
      measureFigures,
      scene.beamMeter ?? scene.timeSignature,
      trailingGhosts,
    );
  }
}

/** Dibuja la melodía decorativa de la portada. */
export function drawHeroScore(
  vexflow: VexFlowModule,
  target: HTMLDivElement,
): void {
  const context = prepareSvg(vexflow, target);
  const stave = drawStave(vexflow, context, "treble", true);
  const notes = HERO_POSITIONS.map((position, index) => {
    const note = createNote(vexflow, "treble", position, 0);
    if (index === HERO_ACCENT_INDEX) {
      note.setStyle({
        fillStyle: "var(--accent-solid)",
        strokeStyle: "var(--accent-solid)",
      });
    }
    return note;
  });

  // Dos tiempos de silencio dejan aire junto a la clave antes de la melodía.
  const tickables = [new vexflow.GhostNote("h"), ...notes];
  const voice = new vexflow.Voice({ numBeats: 7, beatValue: 4 }).addTickables(
    tickables,
  );
  new vexflow.Formatter()
    .joinVoices([voice])
    .formatToStave([voice], stave);
  voice.draw(context, stave);
}
