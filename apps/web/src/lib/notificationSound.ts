export const COMPLETION_SOUND_OPTIONS = [
  "chime",
  "ping",
  "bell",
  "synth",
  "xylophone",
  "t3",
  "celebration",
  "arcade",
  "bubble",
  "cosmic",
] as const;

export type CompletionSound = (typeof COMPLETION_SOUND_OPTIONS)[number];

export const COMPLETION_SOUND_LABELS: Record<CompletionSound, string> = {
  chime: "Chime",
  ping: "Ping",
  bell: "Bell",
  synth: "Synth",
  xylophone: "Xylophone",
  t3: "T3 Code",
  celebration: "Celebration",
  arcade: "Arcade",
  bubble: "Bubble Pop",
  cosmic: "Cosmic",
};

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  return audioContext;
}

// ── Helpers ─────────────────────────────────────────────────────

/** Schedule a single oscillator tone with automatic cleanup. */
function tone(
  ctx: AudioContext,
  opts: {
    freq: number;
    time: number;
    duration: number;
    volume: number;
    type?: OscillatorType;
  },
): OscillatorNode {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.freq, opts.time);
  gain.gain.setValueAtTime(opts.volume, opts.time);
  gain.gain.exponentialRampToValueAtTime(0.001, opts.time + opts.duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(opts.time);
  osc.stop(opts.time + opts.duration);
  return osc;
}

// ── Sounds ──────────────────────────────────────────────────────

/** Rising two-tone chime (A5 → D6) */
function playChime(ctx: AudioContext): void {
  const now = ctx.currentTime;
  tone(ctx, { freq: 880, time: now, duration: 0.15, volume: 0.15 });
  tone(ctx, { freq: 1174.66, time: now + 0.1, duration: 0.2, volume: 0.12 });
}

/** Short, crisp single-tone ping */
function playPing(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const osc = tone(ctx, { freq: 1800, time: now, duration: 0.15, volume: 0.18 });
  osc.frequency.exponentialRampToValueAtTime(1200, now + 0.08);
}

/** Warm bell with harmonics */
function playBell(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const fundamental = 660;
  const harmonics = [1, 2, 3, 4.2];
  const gains = [0.14, 0.06, 0.03, 0.015];
  const decays = [0.6, 0.4, 0.3, 0.2];

  for (let i = 0; i < harmonics.length; i++) {
    tone(ctx, {
      freq: fundamental * harmonics[i]!,
      time: now,
      duration: decays[i]!,
      volume: gains[i]!,
    });
  }
}

/** Soft synth pad sweep */
function playSynth(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0, now);
  gain.gain.linearRampToValueAtTime(0.1, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
  gain.connect(ctx.destination);

  const osc1 = ctx.createOscillator();
  osc1.type = "triangle";
  osc1.frequency.setValueAtTime(440, now);
  osc1.frequency.linearRampToValueAtTime(880, now + 0.2);
  osc1.connect(gain);
  osc1.start(now);
  osc1.stop(now + 0.4);

  const osc2 = ctx.createOscillator();
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(554.37, now);
  osc2.frequency.linearRampToValueAtTime(1108.73, now + 0.2);
  osc2.connect(gain);
  osc2.start(now);
  osc2.stop(now + 0.4);
}

/** Bright three-note xylophone arpeggio (C6 → E6 → G6) */
function playXylophone(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const notes = [1046.5, 1318.51, 1567.98];
  for (let i = 0; i < notes.length; i++) {
    tone(ctx, { freq: notes[i]!, time: now + i * 0.08, duration: 0.2, volume: 0.14 });
  }
}

/** T3 Code signature jingle — a bouncy 6-note melody with vibrato tail */
function playT3(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66, 1567.98];
  const times = [0, 0.08, 0.16, 0.28, 0.36, 0.44];
  const durations = [0.1, 0.1, 0.14, 0.1, 0.1, 0.35];
  const volumes = [0.14, 0.12, 0.13, 0.15, 0.13, 0.11];
  const types: OscillatorType[] = ["triangle", "triangle", "sine", "sine", "sine", "sine"];

  for (let i = 0; i < notes.length; i++) {
    const t = now + times[i]!;
    const osc = tone(ctx, {
      freq: notes[i]!,
      time: t,
      duration: durations[i]!,
      volume: volumes[i]!,
      type: types[i]!,
    });
    // Last note gets a gentle vibrato for the "~" tail
    if (i === notes.length - 1) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(6, t);
      lfoGain.gain.setValueAtTime(8, t);
      lfo.connect(lfoGain).connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + durations[i]!);
    }
  }
}

/** Celebration fanfare — major chord arpeggio with sparkle shimmer */
function playCelebration(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];

  for (let i = 0; i < notes.length; i++) {
    tone(ctx, {
      freq: notes[i]!,
      time: now + i * 0.06,
      duration: 0.3,
      volume: 0.1 + i * 0.01,
      type: i < 3 ? "triangle" : "sine",
    });
  }

  // Sparkle shimmer at the end
  const sparkleStart = now + notes.length * 0.06;
  for (let i = 0; i < 3; i++) {
    tone(ctx, {
      freq: 2600 + i * 400,
      time: sparkleStart + i * 0.04,
      duration: 0.12,
      volume: 0.06,
    });
  }
}

/** Arcade level-up — retro game power-up sweep with ding */
function playArcade(ctx: AudioContext): void {
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(300, now);
  osc.frequency.exponentialRampToValueAtTime(600, now + 0.08);
  osc.frequency.exponentialRampToValueAtTime(900, now + 0.14);
  osc.frequency.exponentialRampToValueAtTime(1400, now + 0.2);
  osc.frequency.setValueAtTime(1400, now + 0.22);
  osc.frequency.exponentialRampToValueAtTime(1800, now + 0.3);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.setValueAtTime(0.08, now + 0.25);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.4);

  tone(ctx, { freq: 2200, time: now + 0.3, duration: 0.25, volume: 0.12 });
}

/** Bubble pop — three rising bubbly plops */
function playBubble(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const pops = [
    { freq: 400, time: 0, volume: 0.14 },
    { freq: 600, time: 0.1, volume: 0.12 },
    { freq: 900, time: 0.18, volume: 0.15 },
  ];

  for (const pop of pops) {
    const t = now + pop.time;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(pop.freq * 1.8, t);
    osc.frequency.exponentialRampToValueAtTime(pop.freq, t + 0.04);
    osc.frequency.exponentialRampToValueAtTime(pop.freq * 0.6, t + 0.12);
    gain.gain.setValueAtTime(pop.volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.14);
  }
}

/** Cosmic — spacey warp sweep with shimmer harmonics and sub bass */
function playCosmic(ctx: AudioContext): void {
  const now = ctx.currentTime;

  // Sweep upward
  const sweep = ctx.createOscillator();
  const sweepGain = ctx.createGain();
  sweep.type = "sine";
  sweep.frequency.setValueAtTime(200, now);
  sweep.frequency.exponentialRampToValueAtTime(1200, now + 0.25);
  sweep.frequency.exponentialRampToValueAtTime(800, now + 0.5);
  sweepGain.gain.setValueAtTime(0.1, now);
  sweepGain.gain.setValueAtTime(0.12, now + 0.15);
  sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
  sweep.connect(sweepGain).connect(ctx.destination);
  sweep.start(now);
  sweep.stop(now + 0.6);

  // Shimmer harmonics
  const harmonicFreqs = [1600, 2000, 2400];
  for (let i = 0; i < harmonicFreqs.length; i++) {
    const t = now + 0.15 + i * 0.05;
    const osc = tone(ctx, { freq: harmonicFreqs[i]!, time: t, duration: 0.4, volume: 0.04 });
    osc.frequency.linearRampToValueAtTime(harmonicFreqs[i]! * 0.85, t + 0.4);
  }

  // Sub bass thump
  const sub = tone(ctx, { freq: 80, time: now, duration: 0.2, volume: 0.12 });
  sub.frequency.exponentialRampToValueAtTime(40, now + 0.2);
}

// ── Registry ────────────────────────────────────────────────────

const SOUND_PLAYERS: Record<CompletionSound, (ctx: AudioContext) => void> = {
  chime: playChime,
  ping: playPing,
  bell: playBell,
  synth: playSynth,
  xylophone: playXylophone,
  t3: playT3,
  celebration: playCelebration,
  arcade: playArcade,
  bubble: playBubble,
  cosmic: playCosmic,
};

/**
 * Plays the specified completion sound.
 * Fails silently if audio is unavailable (e.g. autoplay policy not yet unlocked).
 */
export function playTurnCompletionSound(sound: CompletionSound = "chime"): void {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    SOUND_PLAYERS[sound](ctx);
  } catch {
    // Silently fail — audio is best-effort
  }
}
