// The chair's sounds are made in code. Car sounds are short loops cut from recordings by pipeline/sounds.py.
// Nothing plays until the player has pressed something.

import { TUNING } from '../config/tuning';
import type { Chair } from '../sim/chair';
import { SURFACES } from '../sim/chair';
import type { Traffic } from '../sim/traffic';

/** How long each loop is, as in pipeline/sounds.py. The files are a little longer, so the ends never show. */
const LOOPS = { car: 2.6, van: 2.6, bus: 3, street: 14 }, SPARE = 0.1;
type Loop = keyof typeof LOOPS;
/** The nearest cars have a sound of their own. */
const VOICES = 5, HEARD = 60;
interface Voice { car: number; source: AudioBufferSourceNode | null; gain: GainNode; pan: StereoPannerNode }

export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private motor!: OscillatorNode; private motorGain!: GainNode;
  private whine!: OscillatorNode; private whine2!: OscillatorNode; private whineGain!: GainNode;
  private rush!: GainNode; private rushTone!: BiquadFilterNode;
  private tyre!: GainNode;
  private noise!: AudioBuffer;
  private burn = 0;
  private loops: Partial<Record<Loop, AudioBuffer>> | null = null; private voices: Voice[] = []; private street: GainNode | null = null;
  private order: number[] = []; private far: number[] = [];

  /** Call from a key press or a click. Browsers do not allow sound before that. */
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') void this.ctx.resume(); return; }
    let c: AudioContext;
    try { c = new AudioContext(); } catch { return; }
    this.ctx = c;
    const gain = (v: number, to: AudioNode) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
    const limit = c.createDynamicsCompressor(); limit.connect(c.destination);
    this.out = gain(0, limit);
    const osc = (type: OscillatorType, f: number, to: AudioNode) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); return o; };
    const low = c.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 700;
    this.motorGain = gain(0, this.out); low.connect(this.motorGain);
    this.motor = osc('triangle', 70, low);
    this.whineGain = gain(0, this.out);
    const soft = c.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 2600; soft.connect(this.whineGain);
    this.whine = osc('sawtooth', 200, soft); this.whine2 = osc('sine', 400, soft);

    this.noise = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type: BiquadFilterType, f: number, q: number) => {
      const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true;
      const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q;
      const g = gain(0, this.out); s.connect(b).connect(g); s.start();
      return [g, b] as const;
    };
    [this.rush, this.rushTone] = loop('bandpass', 500, 0.7);
    [this.tyre] = loop('bandpass', 1500, 2.5);
  }

  update(chair: Chair, dt: number, volume: number, playing: boolean) {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime, set = (p: AudioParam, v: number, s = 0.04) => p.setTargetAtTime(v, t, s);
    set(this.out.gain, playing ? volume * 0.8 : 0, 0.05);
    const v = Math.hypot(chair.vx, chair.vz), spin = Math.abs(chair.turn);
    const work = Math.min(1, v / 6.7 + spin * 0.15);
    set(this.motor.frequency, 62 + v * 17 + spin * 9);
    set(this.motorGain.gain, 0.05 + work * 0.12);
    // Getting ready for a donut: a quiet whine that rises, and is highest when it is ready
    const { glow, burning } = chair.donut, W = TUNING.donut.whine;
    if (glow > 0) this.burn = Math.max(this.burn, 0.5 * glow);
    // The whine climbs for as long as the rocket burns
    this.burn = chair.nitro ? Math.min(1, this.burn + dt / 2.6) : Math.max(0, this.burn - dt * 2.4);
    const f = chair.nitro || glow === 0 ? 210 + 760 * this.burn ** 1.3 : W.low + (W.high - W.low) * glow;
    set(this.whine.frequency, f, 0.03); set(this.whine2.frequency, f * 2.01, 0.03);
    set(this.whineGain.gain, chair.nitro ? 0.055 + this.burn * 0.035 : glow * W.loud, chair.nitro ? 0.05 : 0.14);
    set(this.rush.gain, chair.nitro ? 0.42 : SURFACES[chair.surface].rough * Math.min(1, v / 5) * 0.16, 0.06);
    set(this.rushTone.frequency, chair.nitro ? 520 + this.burn * 900 : 300);
    set(this.tyre.gain, chair.drifting || burning ? 0.07 : 0, 0.06);
  }

  /** Fetches the car sounds once. The game is just quieter if they do not come. */
  private async fetchLoops(c: AudioContext, base: string) {
    const got: Partial<Record<Loop, AudioBuffer>> = this.loops = {};
    await Promise.all((Object.keys(LOOPS) as Loop[]).map(async (n) => {
      try { const r = await fetch(`${base}${n}.m4a`); if (r.ok) got[n] = await c.decodeAudioData(await r.arrayBuffer()); } catch { /* quieter */ }
    }));
    for (let i = 0; i < VOICES; i++) { const gain = c.createGain(), pan = c.createStereoPanner(); gain.gain.value = 0; gain.connect(pan).connect(this.out); this.voices.push({ car: -1, source: null, gain, pan }); }
    this.street = c.createGain(); this.street.gain.value = 0; this.street.connect(this.out); this.play('street', this.street);
  }

  private play(n: Loop, to: AudioNode): AudioBufferSourceNode | null {
    const b = this.loops?.[n]; if (!b || !this.ctx) return null;
    const s = this.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = SPARE; s.loopEnd = SPARE + LOOPS[n]; s.connect(to); s.start(0, SPARE + Math.random() * LOOPS[n]);
    return s;
  }

  /** The nearest cars, heard from where the chair is and which way you look, and a quiet hum of the city. */
  cars(traffic: Traffic, base: string, x: number, z: number, heading: number) {
    const c = this.ctx; if (!c) return;
    if (!this.loops) void this.fetchLoops(c, base);
    if (!this.voices.length) return;
    const t = c.currentTime, { order, far, voices } = this, list = traffic.cars, rx = Math.cos(heading), rz = Math.sin(heading);
    this.street!.gain.setTargetAtTime(traffic.moving ? 0.055 : 0.02, t, 0.5);
    order.length = 0;
    for (let i = 0; i < list.length; i++) { const o = list[i]!; far[i] = o.on && traffic.moving ? Math.max(0, Math.hypot(o.x - x, o.z - z) - o.size.long / 2) : Infinity; if (far[i]! < HEARD) order.push(i); }
    order.sort(this.nearer); if (order.length > VOICES) order.length = VOICES;
    for (const v of voices) if (v.car >= 0 && !order.includes(v.car)) { // too far now: fade out, then the voice is free
      v.gain.gain.setTargetAtTime(0, t, 0.08); v.source?.stop(t + 0.5); v.source = null; v.car = -1;
    }
    for (const i of order) {
      const o = list[i]!; let v = voices.find((q) => q.car === i);
      if (!v) { v = voices.find((q) => q.car < 0)!; v.car = i; v.source = this.play(o.size.name === 'bus' ? 'bus' : o.size.high > 1.6 ? 'van' : 'car', v.gain); }
      const d = far[i]!, near = (3 / (3 + d)) ** 1.25 * Math.min(1, (HEARD - d) / 15), bus = o.size.name === 'bus', side = ((o.x - x) * rx + (o.z - z) * rz) / (d + 3);
      // Standing cars tick over quietly. A bus is loud even when it waits
      v.gain.gain.setTargetAtTime(near * (bus ? 0.55 + Math.min(1, o.v / 7) * 0.35 : 0.1 + Math.min(1, o.v / 7) * 0.6), t, 0.08);
      v.pan.pan.setTargetAtTime(Math.max(-0.8, Math.min(0.8, side)), t, 0.08);
      v.source?.playbackRate.setTargetAtTime(bus ? 0.9 + o.v * 0.055 : 0.7 + o.v * 0.045, t, 0.15);
    }
  }
  private nearer = (a: number, b: number) => this.far[a]! - this.far[b]!;

  /** A soft thud. */
  bump(strength: number, kerb: boolean) {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime, g = c.createGain(), o = c.createOscillator();
    const loud = Math.min(1, strength / 8);
    o.type = 'sine';
    o.frequency.setValueAtTime(kerb ? 95 : 130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    g.gain.setValueAtTime(0.12 + loud * 0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    o.connect(g).connect(this.out); o.start(t); o.stop(t + 0.26);
    const s = c.createBufferSource(), b = c.createBiquadFilter(), h = c.createGain();
    s.buffer = this.noise; b.type = 'lowpass'; b.frequency.value = kerb ? 500 : 900;
    h.gain.setValueAtTime(loud * 0.35, t); h.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    s.connect(b).connect(h).connect(this.out); s.start(t); s.stop(t + 0.12);
  }
}
