// Plays the trailer with the real game, one fixed step for every picture, so there is no stutter. Only for development:
// open the game with ?trailer. In the browser's console: await trailer.play((canvas, n, shot, seconds) => ...)

import * as THREE from 'three';
import type { Settings } from '../input/settings';
import type { GameScene } from '../render/scene';
import type { DriveInput } from '../sim/chair';
import type { Ride } from '../sim/ride';
import type { Place } from '../world/place';
import { REACH } from '../world/streamer';
import { eye, input, startOf, type Eye, type Subject } from './film';
import fontFile from './font/BarlowCondensed-BlackItalic.ttf?url';
import { DONUT_HOLD, LINES, PICTURE, SHOTS, WORDS, type Line } from './shots';

export interface Game { ride: Ride; view: GameScene; place: Place; settings: Settings; fresh: Settings; frame(dt: number, draw?: boolean): void; ready(): void }
const FONT = 'Trailer'; // Barlow Condensed Black Italic, SIL Open Font License: font/OFL.txt
const wait = (ms: number) => new Promise((go) => setTimeout(go, ms));

export class Trailer {
  readonly shots = SHOTS;
  /** The keys that are down now. The game reads them instead of the keyboard. */
  readonly keys: DriveInput = { throttle: 0, steer: 0, nitro: false };
  readonly canvas = document.createElement('canvas');
  private paint = this.canvas.getContext('2d')!;
  private camera = new THREE.PerspectiveCamera();
  private font: FontFace | null = null;
  readonly lines = LINES;
  private low = { x: 0, y: 0, z: 0 };

  constructor(private g: Game) {
    this.canvas.width = PICTURE.wide; this.canvas.height = PICTURE.high;
    // The game's first settings, whatever the player has chosen. Nothing is saved
    Object.assign(g.settings, g.fresh, { sound: false, traffic: false, seated: false, flashes: true, donutHold: DONUT_HOLD });
    // Everything near is loaded long before it is seen, so nothing pops in
    Object.assign(REACH, { near: 260, nearDrop: 300, fetch: 400, far: 1500, farDrop: 1600 });
    g.ready();
    document.querySelector<HTMLElement>('#ui')!.style.display = 'none';
  }

  /** Play some shots, or all of them. `take` gets every picture, or only the ones at `times`. */
  async play(take: (picture: HTMLCanvasElement, n: number, shot: string, t: number) => unknown, names?: string[], times?: Record<string, number[]>) {
    const { ride, view } = this.g, R = view.renderer, dt = 1 / PICTURE.perSecond, c = ride.chair, log: string[] = [];
    R.setPixelRatio(PICTURE.finer); R.setSize(PICTURE.wide, PICTURE.high, false);
    if (!this.font) { this.font = await new FontFace(FONT, `url(${fontFile})`).load(); document.fonts.add(this.font); }
    let n = 0;
    for (let i = 0; i < SHOTS.length; i++) {
      const s = SHOTS[i]!, start = startOf(s);
      if (names && !names.includes(s.name)) continue;
      let last: Subject = { x: 0, y: 0, z: 0 };
      if (start) {
        this.clear();
        ride.moveTo(start); view.chair.settle(c.ground); c.charge = s.tank ?? 1; this.low.y = c.ground;
        await this.load();
        ride.moveTo(start); c.charge = s.tank ?? 1; ride.time = s.clock ?? 0;
        for (let k = Math.round(-(s.before ?? 0) * PICTURE.perSecond); k < 0; k++) this.step(input(s, k * dt), dt);
      }
      const first = this.subject(), frames = Math.round(s.seconds * PICTURE.perSecond), wanted = times?.[s.name]?.map((t) => Math.min(frames - 1, Math.round(t * PICTURE.perSecond)));
      last = first;
      for (let k = 0; k < frames; k++, n++) {
        const t = k * dt, e = eye(s, t, this.subject(), first, SHOTS[i + 1]);
        if (!wanted || wanted.includes(k)) { this.draw(e, s.name, t); await take(this.canvas, n, s.name, t); } else this.look(e);
        this.step(input(s, t), dt);
        if (k % 4 === 0) await wait(0);
      }
      log.push(`${s.name}: ${Math.hypot(c.x - last.x, c.z - last.z).toFixed(1)} m, ends at ${(Math.hypot(c.vx, c.vz) / 0.44704).toFixed(0)} mph, nitro left ${Math.round(c.charge * 100)}%, ${c.donut.phase}, on ${c.surface}`);
    }
    return log;
  }

  /** How far the render has come. */
  progress = '';
  /** Draw every picture once, and send them, and an H.264 video made from the same pictures, to scripts/trailer.py. */
  async render(to = 'http://127.0.0.1:4191') {
    const { wide, high, perSecond: fps } = PICTURE, T0 = performance.now(), chunks: Uint8Array[] = [], keys: number[] = [], ends: [number, number][] = [];
    let avcC = '', colour: unknown = null, wrong: unknown = null, name = '', last = -1, total = 0;
    for (const s of SHOTS) total += Math.round(s.seconds * fps);
    const encoder = new VideoEncoder({
      error: (e) => { wrong = e; },
      output: (c, m) => {
        if (c.timestamp <= last) wrong = new Error('pictures out of order'); last = c.timestamp;
        const d = m?.decoderConfig; if (d?.description) { avcC = [...new Uint8Array(d.description as ArrayBuffer)].map((b) => b.toString(16).padStart(2, '0')).join(''); colour = d.colorSpace; }
        if (c.type === 'key') keys.push(chunks.length);
        const b = new Uint8Array(c.byteLength); c.copyTo(b); chunks.push(b);
      },
    });
    encoder.configure({ codec: 'avc1.640020', width: wide, height: high, bitrate: 12e6, framerate: fps, avc: { format: 'avc' }, latencyMode: 'quality' });
    const log = await this.play(async (canvas, n, shot) => {
      if (wrong) throw wrong;
      if (shot !== name) { name = shot; ends.push([n, n]); } ends.at(-1)![1] = n + 1;
      const f = new VideoFrame(canvas, { timestamp: Math.round((n * 1e6) / fps), duration: Math.round(1e6 / fps) });
      encoder.encode(f, { keyFrame: ends.at(-1)![0] === n || n % 120 === 0 }); f.close();
      while (encoder.encodeQueueSize > 6) await wait(4);
      const b = await new Promise<Blob>((ok) => canvas.toBlob((q) => ok(q!), 'image/jpeg', 0.95));
      const r = await fetch(`${to}/picture/${n}`, { method: 'POST', body: b }); if (!r.ok) throw new Error('the picture was not taken');
      this.progress = `${n + 1} of ${total}`;
    });
    await encoder.flush(); encoder.close(); if (wrong) throw wrong;
    const info = new TextEncoder().encode(JSON.stringify({ wide, high, fps, avcC, colour, keys, shots: ends, sizes: chunks.map((c) => c.length) })), size = new DataView(new ArrayBuffer(4)); size.setUint32(0, info.length);
    await fetch(`${to}/video`, { method: 'POST', body: new Blob([size.buffer, info, ...chunks as BlobPart[]]) });
    this.progress = `done in ${Math.round((performance.now() - T0) / 1000)} s`;
    return log;
  }

  private subject(): Subject { const v = this.g.ride.view; return { x: v.x, z: v.z, y: this.low.y }; }
  private clear() { Object.assign(this.keys, { throttle: 0, steer: 0, nitro: false }); }

  private step(keys: DriveInput, dt: number) {
    Object.assign(this.keys, keys);
    this.g.frame(dt, false);
    this.low.y += (this.g.ride.chair.ground - this.low.y) * (1 - Math.exp(-dt * 5)); // smooths kerb ramps out of the camera
  }

  /** Stand still until no more of the map arrives. */
  private async load() {
    const s = this.g.place.stream; let same = 0, was = -1;
    for (let i = 0; i < 1500 && same < 60; i++) {
      this.g.frame(1 / 60, false); await wait(12);
      const have = s ? s.have(0) * 1000 + s.have(1) : 0;
      same = have === was ? same + 1 : 0; was = have;
    }
  }

  private look(e: Eye) {
    const k = this.camera, { ride, place, view } = this.g, fog = view.scene.fog as THREE.Fog, haze = e.haze ?? place.haze;
    k.fov = e.fov; k.aspect = PICTURE.wide / PICTURE.high; k.near = 0.1; k.far = Math.max(450, haze[1] + 50);
    fog.near = haze[0]; fog.far = haze[1];
    k.position.set(e.x, e.y, e.z); k.rotation.set(e.tilt, -e.heading, 0, 'YXZ');
    k.updateProjectionMatrix(); k.updateMatrixWorld(true);
    for (let i = 0; i < 3; i++) place.tick?.(ride.time, ride.mix, k); // more than once: wear on the ground is made a bit at a time
  }

  private draw(e: Eye, shot: string, t: number) {
    const { ride, view } = this.g, p = this.paint, { wide, high } = PICTURE;
    this.look(e);
    view.render(ride.view.x, view.chair.y, ride.view.z, this.camera);
    p.imageSmoothingQuality = 'high'; p.drawImage(view.renderer.domElement, 0, 0, wide, high);
    for (const l of LINES) if (l.shot === shot && t >= l.from - 1e-6 && t < l.to - 1e-6) this.write(l, t);
  }

  private write(l: Line, t: number) {
    const p = this.paint, inn = l.plain ? 1 : Math.min(1, (t - l.from) / WORDS.pop), big = 1 - (1 - WORDS.small) * (1 - inn) ** 3;
    p.save();
    p.globalAlpha = Math.min(1, 0.25 + inn) * Math.min(1, (l.to - t) / WORDS.gone + (l.to >= SHOTS.find((s) => s.name === l.shot)!.seconds ? 1 : 0)); // the last picture of a shot keeps its words
    p.translate(l.at[0] * PICTURE.wide, l.at[1] * PICTURE.high); p.scale(big, big);
    p.font = `${l.size}px "${FONT}"`; p.textAlign = 'center'; p.textBaseline = 'alphabetic'; p.lineJoin = 'round';
    const down = l.size * 0.35; // half the height of a capital, so the line's middle is where it was asked to be
    p.strokeStyle = WORDS.edge; p.lineWidth = l.size * WORDS.rim; p.strokeText(l.words, 0, down);
    p.fillStyle = WORDS[l.colour ?? 'white']; p.fillText(l.words, 0, down);
    p.restore();
  }

  /** The box a line fills, in points on the picture, for checking that it hides nothing. */
  box(l: Line) {
    const p = this.paint; p.font = `${l.size}px "${FONT}"`;
    const w = p.measureText(l.words).width / 2 + (l.size * WORDS.rim) / 2, h = l.size * (0.35 + WORDS.rim / 2), x = l.at[0] * PICTURE.wide, y = l.at[1] * PICTURE.high;
    return { left: x - w, right: x + w, top: y - h, bottom: y + h + (/[a-z]/.test(l.words) ? l.size * 0.2 : 0) };
  }

  /** Where a point of the map is in the last picture. */
  onPicture(x: number, y: number, z: number): [number, number] {
    const v = new THREE.Vector3(x, y, z).project(this.camera); return [((v.x + 1) / 2) * PICTURE.wide, ((1 - v.y) / 2) * PICTURE.high];
  }
}
