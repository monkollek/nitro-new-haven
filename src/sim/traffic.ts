// Moving cars: they keep to their lanes, stop for red lights, for each other and for the chair, and never drive into it.
// All of it is made up. The lanes come from pipeline/traffic.py. No drawing here.

import { CHAIR_SHAPE } from './chair';
import { lampAt } from './lamps';
import { wall, type Barrier } from './world';

export interface CarSize { name: string; long: number; wide: number; high: number; axles: [number, number]; wheel: number }
export interface WayData {
  name: string; path: number[]; next: [number, number][];
  /** Lanes that end at a traffic light: junction and street group. */
  stop?: [number, number];
  /** Lanes where cars come in, and how often. */
  enter?: number; bus?: boolean; halts?: number[];
  /** A stop sign at the end: cars stand still for a moment before they go on. */
  pause?: boolean;
  /** Ways across a junction: left -1, right 1, how fast, and which other ways they cross. */
  turn?: number; speed?: number; cross?: number[];
}
export interface StreetsData { parked: [number, number, number, number, string][]; ways: WayData[] }
/** What the cars need to know about the chair. */
export interface Someone { x: number; z: number; heading: number; vx: number; vz: number }

interface Way extends WayData { at: Float64Array; long: number; from: number }

const CRUISE = 8.6, SPEED_UP = 1.7, BRAKE = 2.6, HARD = 7, SPACE = 2; // metres and seconds
const THINK = 8; // a car decides every eighth step, and moves every step
const ROOM = 0.04; // the least room it leaves the chair
const ROUND = 0.25; // rounded corners
const HEAD_START = 112; // two full rounds of the lights, so the streets are busy from the start

/** The four sides of a car, as something solid. */
export function sides(x: number, z: number, heading: number, long: number, wide: number, top: number, into?: Barrier[]): Barrier[] {
  const out = into ?? [0, 1, 2, 3].map(() => ({ ...wall(0, 0, 0, 0, 0), radius: ROUND }));
  const fx = Math.sin(heading) * (long / 2 - ROUND), fz = -Math.cos(heading) * (long / 2 - ROUND), rx = Math.cos(heading) * (wide / 2 - ROUND), rz = Math.sin(heading) * (wide / 2 - ROUND);
  for (let k = 0; k < 4; k++) { // front, left, back, right
    const b = out[k]!, f = k === 0 || k === 1 ? 1 : -1, r = k === 0 || k === 3 ? 1 : -1, g = k === 0 || k === 3 ? 1 : -1, t = k < 2 ? -1 : 1;
    b.ax = x + fx * f + rx * r; b.az = z + fz * f + rz * r; b.bx = x + fx * g + rx * t; b.bz = z + fz * g + rz * t; b.top = top;
  }
  return out;
}

/** How far the chair is from a car's outline. Less than zero: they overlap. */
export function roomBetween(c: Someone, x: number, z: number, heading: number, long: number, wide: number): number {
  const fx = Math.sin(heading), fz = -Math.cos(heading), cx = Math.sin(c.heading) * CHAIR_SHAPE.halfAxis, cz = -Math.cos(c.heading) * CHAIR_SHAPE.halfAxis;
  let least = Infinity;
  for (let k = -1; k <= 1; k++) {
    const dx = c.x + cx * k - x, dz = c.z + cz * k - z, a = Math.abs(dx * fx + dz * fz) - long / 2, b = Math.abs(-dx * fz + dz * fx) - wide / 2;
    least = Math.min(least, a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b));
  }
  return least - CHAIR_SHAPE.radius;
}

export class Car {
  on = false;
  x = 0; z = 0; heading = 0;
  /** Before the last step, for a smooth picture. */
  px = 0; pz = 0; ph = 0;
  v = 0; roll = 0;
  way = 0; s = 0; next = -1; last = -1;
  /** Seconds still to stand at a bus stop, and how many stops of this lane are done. */
  rest = 0; halts = 0;
  a = 0; may = true; stood = false;
  readonly sides: Barrier[];
  constructor(readonly id: number, readonly kind: number, readonly size: CarSize, readonly colour: string, readonly cruise: number) { this.sides = sides(0, 0, 0, size.long, size.wide, 0); }
}

const NOBODY: Someone = { x: 1e6, z: 1e6, heading: 0, vx: 0, vz: 0 };

export class Traffic {
  readonly cars: Car[] = [];
  /** Sides of the cars close to the chair. The world hands them to the chair with everything else that is solid. */
  readonly close: Barrier[] = [];
  private ways: Way[];
  private seconds = 0; private tick = 0; private active = true;
  private seed = 20261;
  private p = { x: 0, z: 0 }; private q = { x: 0, z: 0 }; private pose = { x: 0, z: 0, heading: 0 }; private near = { s: 0, off: 0 };

  constructor(data: StreetsData, sizes: CarSize[], cars: number, buses: number, private ground: (x: number, z: number) => number) {
    this.ways = data.ways.map((w) => {
      const at = new Float64Array(w.path.length / 2);
      for (let i = 1; i < at.length; i++) at[i] = at[i - 1]! + Math.hypot(w.path[i * 2]! - w.path[i * 2 - 2]!, w.path[i * 2 + 1]! - w.path[i * 2 - 1]!);
      return { ...w, at, long: at[at.length - 1]!, from: -1 };
    });
    this.ways.forEach((w, n) => { for (const [k] of w.next) if (this.ways[k]!.speed !== undefined) this.ways[k]!.from = n; });
    const bus = sizes.findIndex((s) => s.name === 'bus'), colours = data.parked.map((p) => p[4]), kinds = data.parked.map((p) => p[3]);
    for (let i = 0; i < cars + buses; i++) {
      const kind = i < cars ? kinds[Math.floor(this.random() * kinds.length)]! : bus;
      this.cars.push(new Car(i, kind, sizes[kind]!, i < cars ? colours[Math.floor(this.random() * colours.length)]! : '#2f6f62', (kind === bus ? 0.82 : 0.88 + this.random() * 0.24) * CRUISE));
    }
    // Drive for a while with nobody there, so the cars are spread out when the ride begins
    for (let t = 0; t < HEAD_START * 20; t++) this.step(1 / 20, NOBODY);
    this.seconds = HEAD_START;
  }

  private random() { return (this.seed = (this.seed * 16807) % 2147483647) / 2147483647; }

  get moving() { return this.active; }
  /** Switches the moving cars on or off. Cars next to the chair are not switched on: they come in again at the edge of the map. */
  set moving(on: boolean) { this.active = on; if (!on) this.close.length = 0; this.fresh = on; }
  private fresh = false;

  /** One fixed step. */
  step(dt: number, chair: Someone) {
    if (!this.active) return;
    if (this.fresh) { this.fresh = false; this.clearAround(chair); }
    this.seconds += dt; this.tick++;
    for (let i = 0; i < this.cars.length; i++) {
      const c = this.cars[i]!;
      if (!c.on) { if ((this.tick + i) % 40 === 0) this.enter(c, chair); continue; }
      if ((this.tick + i) % THINK === 0 || dt > 0.02) this.think(c, chair);
      this.move(c, dt, chair);
    }
    this.close.length = 0;
    for (const c of this.cars) {
      if (!c.on || Math.hypot(c.x - chair.x, c.z - chair.z) > c.size.long / 2 + 3) continue;
      sides(c.x, c.z, c.heading, c.size.long, c.size.wide, this.ground(c.x, c.z) + c.size.high, c.sides);
      for (let k = 0; k < 4; k++) this.close.push(c.sides[k]!);
    }
  }

  /** Before the chair is put down somewhere else: no car may stand there. */
  clearAround(at: { x: number; z: number }) {
    for (const c of this.cars) if (c.on && Math.hypot(c.x - at.x, c.z - at.z) < c.size.long / 2 + 2) c.on = false;
    this.close.length = 0;
  }

  // ---- Where things are

  /** A place `s` metres along a way. Before its start is the way the car came from, and past its end the way it goes to. */
  private locate(c: Car, s: number, out: { x: number; z: number }) {
    let w = this.ways[c.way]!;
    if (s < 0 && c.last >= 0) { w = this.ways[c.last]!; s += w.long; }
    else if (s > w.long && c.next >= 0) { s -= w.long; w = this.ways[c.next]!; }
    let i = 1; while (i < w.at.length - 1 && w.at[i]! < s) i++;
    const f = (s - w.at[i - 1]!) / (w.at[i]! - w.at[i - 1]!), p = w.path; // the first and last pieces go on straight
    out.x = p[i * 2 - 2]! + (p[i * 2]! - p[i * 2 - 2]!) * f; out.z = p[i * 2 - 1]! + (p[i * 2 + 1]! - p[i * 2 - 1]!) * f;
  }

  /** Both axles are on the path. That makes a car swing round a corner the way a real one does. */
  private stand(c: Car, s: number) {
    const [f, b] = c.size.axles, front = c.size.long / 2 + f, back = c.size.long / 2 + b, { p, q, pose } = this;
    this.locate(c, s - front, p); this.locate(c, s - back, q);
    const dx = p.x - q.x, dz = p.z - q.z, l = Math.hypot(dx, dz) || 1;
    pose.x = p.x + (dx / l) * f; pose.z = p.z + (dz / l) * f; pose.heading = Math.atan2(dx, -dz);
  }

  /** The nearest place on a way: how far along, and how far to the side. */
  private nearest(w: Way, x: number, z: number) {
    const o = this.near, p = w.path; o.off = Infinity;
    for (let i = 1; i < w.at.length; i++) {
      const ax = p[i * 2 - 2]!, az = p[i * 2 - 1]!, ux = p[i * 2]! - ax, uz = p[i * 2 + 1]! - az, l = w.at[i]! - w.at[i - 1]!;
      const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (l * l))), off = Math.hypot(ax + ux * t - x, az + uz * t - z);
      if (off < o.off) { o.off = off; o.s = w.at[i - 1]! + t * l; }
    }
    return o;
  }

  // ---- Coming and going

  private enter(c: Car, chair: Someone) {
    const bus = c.size.name === 'bus'; let total = 0;
    const open = (w: Way, n: number) => (w.enter ?? 0) > 0 && (!bus || w.bus) && Math.hypot(w.path[0]! - chair.x, w.path[1]! - chair.z) > 120 && !this.cars.some((o) => o.on && o.way === n && o.s - o.size.long < c.size.long + 12);
    this.ways.forEach((w, n) => { if (open(w, n)) total += w.enter!; });
    let pick = this.random() * total;
    for (let n = 0; n < this.ways.length; n++) {
      const w = this.ways[n]!;
      if (!open(w, n) || (pick -= w.enter!) > 0) continue;
      c.on = true; c.way = n; c.last = -1; c.s = c.size.long; c.v = c.cruise * 0.9; c.a = 0; c.rest = 0; c.halts = 0; c.may = true; c.stood = false;
      this.choose(c); this.stand(c, c.s);
      c.x = c.px = this.pose.x; c.z = c.pz = this.pose.z; c.heading = c.ph = this.pose.heading;
      return;
    }
  }

  private choose(c: Car) {
    const next = this.ways[c.way]!.next, straight = c.size.name === 'bus' ? next.filter(([n]) => !this.ways[n]!.turn && (this.ways[n]!.speed === undefined || this.ways[this.ways[n]!.next[0]![0]]!.bus || !this.ways[this.ways[n]!.next[0]![0]]!.next.length)) : next;
    const from = straight.length ? straight : next; let pick = this.random() * from.reduce((a, [, k]) => a + k, 0);
    c.next = from.length ? from[from.length - 1]![0] : -1;
    for (const [n, k] of from) if ((pick -= k) <= 0) { c.next = n; break; }
  }

  // ---- Deciding

  private think(c: Car, chair: Someone) {
    const w = this.ways[c.way]!, left = w.long - c.s, next = c.next >= 0 ? this.ways[c.next]! : undefined, v = c.v;
    let top = w.speed ?? c.cruise;
    if (w.speed === undefined && next) top = Math.min(top, Math.sqrt(next.speed! ** 2 + 3.4 * Math.max(0, left)));
    const free = v > top ? -Math.min(BRAKE, (v - top) * 2) : SPEED_UP * (1 - (v / top) ** 4);
    let a = free;
    // Keep a gap that grows with speed (the "intelligent driver model", a common formula for traffic)
    const behind = (gap: number, speed: number) => { const want = SPACE + Math.max(0, v * 1.1 + (v * (v - speed)) / (2 * Math.sqrt(SPEED_UP * BRAKE))); a = Math.min(a, gap < 0.05 ? -HARD : free - SPEED_UP * (want / gap) ** 2); };

    for (let i = 0; i < this.cars.length; i++) {
      const o = this.cars[i]!; if (o === c || !o.on) continue;
      const tail = o.s - o.size.long;
      if (o.way === c.way) { if (o.s > c.s || (o.s === c.s && o.id < c.id)) behind(tail - c.s, o.v); }
      else if (o.way === c.next) behind(left + tail, o.v);
      else if (next && next.speed !== undefined && o.way === next.next[0]![0]) behind(left + next.long + tail, o.v);
      else if (w.speed === undefined ? this.ways[o.way]!.from === c.way && tail < 5 : this.ways[o.way]!.from === w.from && o.s > c.s && tail < 5) behind((w.speed === undefined ? left : -c.s) + tail, o.v); // just turning off in front of us
    }

    c.may = true;
    if (w.speed === undefined && next) {
      const lamp = w.stop ? lampAt(this.seconds, w.stop[1], w.stop[0]) : 2;
      if (w.pause && left < 2.5 && v < 0.2) c.stood = true;
      if (lamp === 0 || (lamp === 1 && (v * v) / (2 * 3.2) < left) || (w.pause && !c.stood) || this.blocked(c, c.next)) { c.may = false; behind(left + SPACE - 0.4, 0); }
    }

    const halt = c.size.name === 'bus' ? w.halts?.[c.halts] : undefined;
    if (c.rest > 0) a = -HARD;
    else if (halt !== undefined) {
      if (halt - c.s < -4) c.halts++;
      else { behind(Math.max(0.1, halt - c.s) + SPACE - 0.4, 0); if (halt - c.s < 1.2 && v < 0.15) { c.rest = 6 + this.random() * 5; c.halts++; } }
    }

    // The chair: where it is, and where it will be in a moment if it goes on like this
    if (Math.hypot(chair.x - c.x, chair.z - c.z) < 45) {
      const wide = c.size.wide / 2 + CHAIR_SHAPE.radius + 0.45;
      for (let k = 0; k < 3; k++) {
        const x = chair.x + chair.vx * k * 0.7, z = chair.z + chair.vz * k * 0.7;
        let n = this.nearest(w, x, z);
        if (n.off < wide && n.s > c.s) behind(n.s - c.s - 1.2, 0);
        if (!next) continue;
        n = this.nearest(next, x, z);
        if (n.off < wide && (n.s > 0 || left > 0)) behind(left + n.s - 1.2, 0);
      }
    }
    c.a = Math.max(-HARD, Math.min(a, SPEED_UP));
  }

  /** May a car not cross the junction this way yet? Somebody is in the way, has the right of way, or there is no room behind it. */
  private blocked(c: Car, n: number): boolean {
    const w = this.ways[n]!, into = w.next[0]![0], rank = (t = 0) => (t === 0 ? 2 : t > 0 ? 1 : 0); // straight on, then right, then left
    for (let i = 0; i < this.cars.length; i++) {
      const o = this.cars[i]!; if (o === c || !o.on) continue;
      const tail = o.s - o.size.long;
      if ((o.way === into || o.way === n) && o.v < 2.5 && (o.way === n || tail < c.size.long + SPACE)) return true;
      const across = o.way === into ? (tail < 0.5 ? o.last : -1) : this.ways[o.way]!.speed !== undefined ? o.way : tail < 0 ? o.last : -1;
      if (across >= 0 && w.cross!.includes(across)) return true;
      if (o.next >= 0 && this.ways[o.way]!.speed === undefined && w.cross!.includes(o.next) && rank(this.ways[o.next]!.turn) > rank(w.turn)) {
        const lane = this.ways[o.way]!, lamp = lane.stop ? lampAt(this.seconds, lane.stop[1], lane.stop[0]) : 2;
        if (lamp > 0 && o.v > 2 && lane.long - o.s < o.v * 3.4 + 2) return true;
      }
    }
    return false;
  }

  // ---- Moving

  private move(c: Car, dt: number, chair: Someone) {
    c.px = c.x; c.pz = c.z; c.ph = c.heading;
    if (c.rest > 0) c.rest -= dt;
    c.v = Math.max(0, c.v + c.a * dt);
    let ds = c.v * dt; const w = this.ways[c.way]!;
    if (c.may && c.s + ds > w.long && w.speed === undefined && c.next >= 0 && this.blocked(c, c.next)) c.may = false; // look once more on the line: another car may just have set off
    if (!c.may && c.s + ds > w.long) { ds = Math.max(0, w.long - c.s); c.v = 0; }
    if (ds <= 0) return;
    this.stand(c, c.s + ds); const p = this.pose;
    // A last check, whatever was decided: never into the chair
    if (Math.hypot(chair.x - c.x, chair.z - c.z) < c.size.long / 2 + 3) {
      const room = roomBetween(chair, p.x, p.z, p.heading, c.size.long, c.size.wide);
      if (room < ROOM && room < roomBetween(chair, c.x, c.z, c.heading, c.size.long, c.size.wide)) { c.v = 0; return; }
    }
    c.s += ds; c.roll = (c.roll + ds / c.size.wheel) % (Math.PI * 2);
    c.x = p.x; c.z = p.z; c.heading = p.heading;
    if (c.s <= w.long) return;
    if (c.next < 0) { c.on = false; return; }
    c.s -= w.long; c.last = c.way; c.way = c.next; c.halts = 0; c.stood = false;
    this.choose(c);
  }
}
