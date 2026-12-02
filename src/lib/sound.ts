export type SoundName = 'hover' | 'click' | 'type' | 'verify' | 'fail' |
  'chunk' | 'cut' | 'reconnect' | 'deny' | 'whoosh' | 'hall';
type Options = { intensity?: number };
type Engine = { ctx: AudioContext; master: GainNode; noise: AudioBuffer };
type Hall = { gain: GainNode; sources: AudioScheduledSourceNode[]; nodes: AudioNode[] };

let engine: Engine | undefined;
let muted = true; // Explicit opt-in for everyone, including reduced-motion users.
let unlocked = false, listening = false;
let hall: Hall | undefined;
let whooshAt = -Infinity, chunkAt = -Infinity, hoverAt = -Infinity;
const gestures = ['pointerdown', 'pointerup', 'keydown', 'touchend', 'click'] as const;
const clamp = (n: number) => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;

function unlock(event: Event): void {
  if (!event.isTrusted || (navigator.userActivation && !navigator.userActivation.isActive)) return;
  try {
    if (!engine || engine.ctx.state === 'closed') {
      const Ctor = window.AudioContext ?? (window as Window & {
        webkitAudioContext?: typeof AudioContext;
      }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();
      const master = ctx.createGain(), comp = ctx.createDynamicsCompressor();
      master.gain.value = muted ? 0 : 0.18;
      comp.threshold.value = -24; comp.knee.value = 20; comp.ratio.value = 3;
      comp.attack.value = 0.003; comp.release.value = 0.15;
      master.connect(comp); comp.connect(ctx.destination);
      const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      engine = { ctx, master, noise };
    }
    unlocked = true;
    if (engine.ctx.state !== 'running') void engine.ctx.resume().catch(() => {});
  } catch { /* Unsupported or blocked audio: remain silent. */ }
}

/** Register once, preferably on mount; only trusted activation creates audio. */
export function initSound(): void {
  if (typeof window === 'undefined' || listening) return;
  listening = true;
  for (const name of gestures) window.addEventListener(name, unlock, { capture: true, passive: true });
}

export function setMuted(m: boolean): void {
  if (typeof window === 'undefined') return;
  muted = m;
  initSound();
  if (engine) {
    const { ctx, master } = engine;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(m ? 0 : 0.18, ctx.currentTime, 0.008);
  }
  if (m) stopHall();
}
export function isMuted(): boolean { return muted; }

function envelope(g: AudioParam, t: number, d: number, peak: number, attack = 0.003): void {
  g.setValueAtTime(0, t);
  g.linearRampToValueAtTime(peak, t + Math.min(attack, d * 0.35));
  g.exponentialRampToValueAtTime(0.00001, t + d);
  g.linearRampToValueAtTime(0, t + d + 0.002);
}

function tone(e: Engine, t: number, d: number, from: number, to: number,
  peak: number, type: OscillatorType = 'sine', attack = 0.003, detune = 0): void {
  const o = e.ctx.createOscillator(), g = e.ctx.createGain();
  o.type = type; o.detune.value = detune;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + d);
  envelope(g.gain, t, d, peak, attack);
  o.connect(g); g.connect(e.master);
  o.onended = () => { o.disconnect(); g.disconnect(); };
  o.start(t); o.stop(t + d + 0.003);
}

function noise(e: Engine, t: number, d: number, from: number, to: number,
  peak: number, type: BiquadFilterType = 'bandpass', q = 0.8, attack = 0.002): void {
  const s = e.ctx.createBufferSource(), f = e.ctx.createBiquadFilter(), g = e.ctx.createGain();
  s.buffer = e.noise; f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + d);
  envelope(g.gain, t, d, peak, attack);
  s.connect(f); f.connect(g); g.connect(e.master);
  s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
  s.start(t, Math.random() * Math.max(0, e.noise.duration - d - 0.01));
  s.stop(t + d + 0.003);
}

function startHall(e: Engine): void {
  if (hall) return;
  const { ctx, master } = e, t = ctx.currentTime;
  const gain = ctx.createGain(), s = ctx.createBufferSource();
  const lp = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter();
  const drone = ctx.createOscillator(), dg = ctx.createGain();
  const lfo = ctx.createOscillator(), depth = ctx.createGain();
  s.buffer = e.noise; s.loop = true;
  hp.type = 'highpass'; hp.frequency.value = 45; hp.Q.value = 0.5;
  lp.type = 'lowpass'; lp.frequency.value = 210; lp.Q.value = 0.5;
  drone.frequency.value = 55; dg.gain.value = 0.025;
  lfo.frequency.value = 0.075; depth.gain.value = 65;
  lfo.connect(depth); depth.connect(lp.frequency);
  s.connect(hp); hp.connect(lp); lp.connect(gain);
  drone.connect(dg); dg.connect(gain); gain.connect(master);
  gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(0.055, t + 1.5);
  const sources = [s, drone, lfo], nodes = [gain, s, hp, lp, drone, dg, lfo, depth];
  hall = { gain, sources, nodes };
  for (const source of sources) source.start(t);
}

/** Fade and dispose of the ambient loop; safe to call repeatedly. */
export function stopHall(): void {
  if (!hall || !engine) return;
  const old = hall, t = engine.ctx.currentTime;
  hall = undefined;
  old.gain.gain.cancelAndHoldAtTime(t);
  old.gain.gain.setTargetAtTime(0, t, 0.06);
  let remaining = old.sources.length;
  for (const source of old.sources) {
    source.onended = () => {
      if (--remaining === 0) for (const node of old.nodes) node.disconnect();
    };
    source.stop(t + 0.35);
  }
}

export function play(name: SoundName, opts?: Options): void {
  if (typeof window === 'undefined') return;
  initSound();
  const e = engine;
  if (muted || !unlocked || !e || e.ctx.state !== 'running') return;
  const t = e.ctx.currentTime, i = clamp(opts?.intensity ?? 0.5);
  switch (name) {
    case 'hover': // Barely audible, 12 ms soft tick.
      if (t - hoverAt < 0.035) break;
      hoverAt = t;
      tone(e, t, 0.012, 1250, 850, 0.035);
      break;
    case 'click': // Dry mechanical transient with a tiny body.
      noise(e, t, 0.019, 2400, 950, 0.15, 'bandpass', 1.2);
      tone(e, t, 0.032, 260, 105, 0.10, 'triangle');
      break;
    case 'type': { // Soft key tap; independently jittered by ±5%.
      const p = 0.95 + Math.random() * 0.10;
      tone(e, t, 0.027, 680 * p, 280 * p, 0.065, 'triangle');
      noise(e, t, 0.012, 1700 * p, 1000 * p, 0.045);
      break;
    }
    case 'verify': // Glassy D5–A5 perfect fifth, 400 ms total.
      tone(e, t, 0.23, 587.33, 587.33, 0.075, 'sine', 0.018);
      tone(e, t + 0.14, 0.26, 880, 880, 0.065, 'sine', 0.022);
      tone(e, t + 0.14, 0.14, 1760, 1760, 0.012, 'triangle', 0.012);
      break;
    case 'fail': // Descending, detuned fracture with filtered grit.
      tone(e, t, 0.35, 190, 48, 0.055, 'sawtooth', 0.006, -16);
      tone(e, t, 0.24, 185, 52, 0.032, 'square', 0.005, 19);
      noise(e, t, 0.095, 3100, 450, 0.13, 'bandpass', 0.9);
      break;
    case 'chunk': { // Tiny metallic data tick; pitch follows intensity.
      if (t - chunkAt < 0.018) break;
      chunkAt = t;
      const p = 900 + i * 1700;
      tone(e, t, 0.014, p, p * 0.93, 0.048);
      tone(e, t, 0.009, p * 2.37, p * 2.2, 0.018);
      break;
    }
    case 'cut': // Substantial low thud and electrical crackle.
      tone(e, t, 0.22, 105, 35, 0.19, 'sine', 0.008);
      noise(e, t, 0.065, 3400, 700, 0.12, 'bandpass', 1.3);
      noise(e, t + 0.038, 0.025, 4200, 1400, 0.045);
      break;
    case 'reconnect': // Rising hum settles into a stable resolved pitch.
      tone(e, t, 0.28, 110, 220, 0.085, 'sine', 0.06);
      tone(e, t + 0.20, 0.20, 220, 220, 0.07, 'sine', 0.045);
      tone(e, t + 0.20, 0.20, 330, 330, 0.027, 'triangle', 0.045);
      break;
    case 'deny': // Two restrained low buzzes.
      tone(e, t, 0.075, 115, 105, 0.065, 'triangle', 0.006);
      tone(e, t + 0.105, 0.09, 105, 95, 0.065, 'triangle', 0.006);
      break;
    case 'whoosh': // Scroll-driven filtered air; throttle overlapping sweeps.
      if (i === 0 || t - whooshAt < 0.09) break;
      whooshAt = t;
      noise(e, t, 0.30, 220 + i * 2400, 90 + i * 500,
        0.22 * i, 'lowpass', 0.65, 0.045);
      break;
    case 'hall': // Slowly breathing dark room tone; idempotent start.
      startHall(e);
      break;
  }
}
