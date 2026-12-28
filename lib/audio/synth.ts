/**
 * Sintetizador local con Web Audio API. No usa archivos de audio externos:
 * cada nota se genera con osciladores y una envolvente suave, de modo que
 * funciona sin conexión y sin peticiones de red.
 */

export interface ToneSpec {
  readonly midi: number;
  readonly start: number;
  readonly duration: number;
}

const NOTE_DURATION = 0.95;
const INTERVAL_FIRST_DURATION = 0.62;
const INTERVAL_GAP = 0.08;
const INTERVAL_SECOND_DURATION = 0.95;

/** Secuencia de una sola nota. */
export function buildNoteTones(midi: number): ToneSpec[] {
  return [{ midi, start: 0, duration: NOTE_DURATION }];
}

/** Dos notas ascendentes separadas por el número de semitonos indicado. */
export function buildIntervalTones(
  rootMidi: number,
  semitones: number,
): ToneSpec[] {
  return [
    { midi: rootMidi, start: 0, duration: INTERVAL_FIRST_DURATION },
    {
      midi: rootMidi + semitones,
      start: INTERVAL_FIRST_DURATION + INTERVAL_GAP,
      duration: INTERVAL_SECOND_DURATION,
    },
  ];
}

export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

const FEEDBACK_CORRECT_TONES: readonly ToneSpec[] = [
  { midi: 84, start: 0, duration: 0.075 },
  { midi: 88, start: 0.06, duration: 0.1 },
];

const FEEDBACK_INCORRECT_TONES: readonly ToneSpec[] = [
  { midi: 55, start: 0, duration: 0.075 },
  { midi: 51, start: 0.06, duration: 0.1 },
];

/** Cue sonoro muy breve para respuestas correctas o incorrectas. */
export function buildFeedbackTones(correct: boolean): readonly ToneSpec[] {
  return correct ? FEEDBACK_CORRECT_TONES : FEEDBACK_INCORRECT_TONES;
}

/**
 * Reproduce un cue de acierto o error de menos de 200 ms con un volumen bajo.
 * Usa nodos propios para no interrumpir otras notas que estén sonando.
 */
export function playFeedbackCue(correct: boolean): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }

  try {
    const baseTime = ctx.currentTime + 0.015;
    const tones = buildFeedbackTones(correct);
    const master = ctx.createGain();
    master.gain.setValueAtTime(correct ? 0.42 : 0.34, baseTime);
    master.connect(ctx.destination);

    let remaining = tones.length;
    for (const tone of tones) {
      const startTime = baseTime + tone.start;
      const endTime = startTime + tone.duration;
      const oscillator = ctx.createOscillator();
      oscillator.type = correct ? "sine" : "triangle";
      oscillator.frequency.setValueAtTime(midiToFrequency(tone.midi), startTime);

      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(0.0001, startTime);
      envelope.gain.exponentialRampToValueAtTime(0.22, startTime + 0.008);
      envelope.gain.exponentialRampToValueAtTime(0.0001, endTime);

      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.start(startTime);
      oscillator.stop(endTime + 0.015);
      oscillator.onended = () => {
        try {
          oscillator.disconnect();
          envelope.disconnect();
        } catch {
          // Los nodos ya estaban desconectados.
        }
        remaining -= 1;
        if (remaining === 0) {
          try {
            master.disconnect();
          } catch {
            // El nodo master ya estaba desconectado.
          }
        }
      };
    }
    return true;
  } catch {
    return false;
  }
}

type AudioContextWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let audioContext: AudioContext | null = null;
let activeSources: AudioScheduledSourceNode[] = [];
let activeGains: GainNode[] = [];
let endTimer: ReturnType<typeof setTimeout> | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (audioContext) return audioContext;

  const audioWindow = window as AudioContextWindow;
  const Ctor = window.AudioContext ?? audioWindow.webkitAudioContext;
  if (typeof Ctor !== "function") return null;

  try {
    audioContext = new Ctor();
    return audioContext;
  } catch {
    return null;
  }
}

export function isAudioSupported(): boolean {
  if (typeof window === "undefined") return false;
  const audioWindow = window as AudioContextWindow;
  return (
    typeof (window.AudioContext ?? audioWindow.webkitAudioContext) ===
    "function"
  );
}

/**
 * Crea o reanuda el contexto de audio. Conviene llamarla desde un gesto del
 * usuario (por ejemplo, el botón de empezar) para desbloquear el sonido.
 */
export function unlockAudio(): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
  return true;
}

let clickSources: OscillatorNode[] = [];
let clickGains: GainNode[] = [];
let clickTimer: ReturnType<typeof setTimeout> | null = null;
let clickToken = 0;

/** Detiene el metrónomo o pista de clics activa, si la hay. */
export function stopClickTrack(): void {
  clickToken += 1;
  if (clickTimer !== null) {
    clearTimeout(clickTimer);
    clickTimer = null;
  }
  for (const source of clickSources) {
    try {
      source.stop();
    } catch {
      // Ya estaba detenido.
    }
    try {
      source.disconnect();
    } catch {
      // Ya estaba desconectado.
    }
  }
  for (const gain of clickGains) {
    try {
      gain.disconnect();
    } catch {
      // Ya estaba desconectado.
    }
  }
  clickSources = [];
  clickGains = [];
}

export interface ScheduledClick {
  readonly offsetSeconds: number;
  readonly accent?: boolean;
}

export interface ClickTrackTiming {
  /** Marca de `performance.now()` que corresponde al offset 0 de la pista. */
  readonly startedAtMs: number;
  readonly durationMs: number;
}

/**
 * Programa una pista de clics breves (metrónomo) con Web Audio. Devuelve la
 * referencia de tiempo para sincronizar las pulsaciones del usuario. El
 * audio se programa con precisión de reloj de audio y no depende de timers.
 */
export function startClickTrack(
  events: readonly ScheduledClick[],
  durationSeconds: number,
  onEnded?: () => void,
): ClickTrackTiming | null {
  if (events.length === 0) return null;
  const ctx = getAudioContext();
  if (!ctx) return null;

  stopClickTrack();
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }

  const token = clickToken;
  const anchorPerf = performance.now();
  const anchorAudio = ctx.currentTime;
  const leadSeconds = 0.08;
  const startAudio = anchorAudio + leadSeconds;
  const startedAtMs = anchorPerf + leadSeconds * 1000;
  const sources: OscillatorNode[] = [];
  const gains: GainNode[] = [];

  try {
    for (const event of events) {
      const when = startAudio + Math.max(0, event.offsetSeconds);
      const oscillator = ctx.createOscillator();
      oscillator.type = event.accent ? "sine" : "triangle";
      oscillator.frequency.setValueAtTime(event.accent ? 1568 : 1046.5, when);

      const envelope = ctx.createGain();
      const peak = event.accent ? 0.34 : 0.2;
      envelope.gain.setValueAtTime(0.0001, when);
      envelope.gain.exponentialRampToValueAtTime(peak, when + 0.004);
      envelope.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);

      oscillator.connect(envelope);
      envelope.connect(ctx.destination);
      oscillator.start(when);
      oscillator.stop(when + 0.06);
      sources.push(oscillator);
      gains.push(envelope);
    }
  } catch {
    for (const source of sources) {
      try {
        source.disconnect();
      } catch {
        // Sin conexión que liberar.
      }
    }
    for (const gain of gains) {
      try {
        gain.disconnect();
      } catch {
        // Sin conexión que liberar.
      }
    }
    return null;
  }

  clickSources = sources;
  clickGains = gains;
  const durationMs = Math.max(120, Math.ceil((durationSeconds + 0.08) * 1000));

  if (onEnded) {
    clickTimer = setTimeout(() => {
      clickTimer = null;
      if (token !== clickToken) return;
      clickSources = [];
      clickGains = [];
      onEnded();
    }, durationMs);
  } else {
    clickTimer = setTimeout(() => {
      clickTimer = null;
      if (token !== clickToken) return;
      clickSources = [];
      clickGains = [];
    }, durationMs);
  }

  return { startedAtMs, durationMs };
}

export function stopAudio(): void {
  if (endTimer !== null) {
    clearTimeout(endTimer);
    endTimer = null;
  }
  for (const source of activeSources) {
    try {
      source.stop();
    } catch {
      // Ya estaba detenido.
    }
    try {
      source.disconnect();
    } catch {
      // Ya estaba desconectado.
    }
  }
  activeSources = [];
  for (const gain of activeGains) {
    try {
      gain.disconnect();
    } catch {
      // Ya estaba desconectado.
    }
  }
  activeGains = [];
}

/**
 * Reproduce una secuencia de notas sintetizadas. Devuelve false si el
 * navegador no ofrece Web Audio o no hay tonos; nunca lanza errores.
 */
export function playTones(
  tones: readonly ToneSpec[],
  onEnded?: () => void,
): boolean {
  if (tones.length === 0) return false;
  const ctx = getAudioContext();
  if (!ctx) return false;

  stopAudio();
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }

  const baseTime = ctx.currentTime + 0.04;
  let latestEnd = 0;

  for (const tone of tones) {
    const startTime = baseTime + Math.max(0, tone.start);
    const duration = Math.max(0.12, tone.duration);
    const endTime = startTime + duration;
    latestEnd = Math.max(latestEnd, endTime);

    const frequency = midiToFrequency(tone.midi);

    const envelope = ctx.createGain();
    envelope.connect(ctx.destination);

    const fundamental = ctx.createOscillator();
    fundamental.type = "triangle";
    fundamental.frequency.setValueAtTime(frequency, startTime);
    fundamental.connect(envelope);

    const overtone = ctx.createOscillator();
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(frequency * 2, startTime);
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.2, startTime);
    overtone.connect(overtoneGain);
    overtoneGain.connect(envelope);

    const peak = 0.24;
    const attack = Math.min(0.02, duration * 0.25);
    const decayEnd = startTime + Math.min(0.18, duration * 0.4);
    const releaseStart = Math.max(
      decayEnd + 0.02,
      endTime - Math.min(0.12, duration * 0.25),
    );

    envelope.gain.setValueAtTime(0.0001, startTime);
    envelope.gain.exponentialRampToValueAtTime(peak, startTime + attack);
    envelope.gain.exponentialRampToValueAtTime(peak * 0.62, decayEnd);
    envelope.gain.setValueAtTime(peak * 0.62, releaseStart);
    envelope.gain.exponentialRampToValueAtTime(0.0001, endTime);

    fundamental.start(startTime);
    overtone.start(startTime);
    fundamental.stop(endTime + 0.03);
    overtone.stop(endTime + 0.03);

    activeSources.push(fundamental, overtone);
    activeGains.push(envelope, overtoneGain);
  }

  const totalMs = Math.max(
    40,
    Math.ceil((latestEnd - baseTime + 0.08) * 1000),
  );
  endTimer = setTimeout(() => {
    endTimer = null;
    activeSources = [];
    activeGains = [];
    onEnded?.();
  }, totalMs);

  return true;
}
