import { getPitchAtPosition } from "@/lib/music/staff";
import type { Accidental, ClefId } from "@/lib/music/types";
import { SCORE_HEIGHT, SCORE_WIDTH } from "./scoreLayout";

type VexFlowModule = typeof import("vexflow/core");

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

function prepareSvg(vexflow: VexFlowModule, target: HTMLDivElement) {
  target.replaceChildren();
  const renderer = new vexflow.Renderer(
    target,
    vexflow.Renderer.Backends.SVG,
  );
  renderer.resize(SCORE_WIDTH, SCORE_HEIGHT);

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
