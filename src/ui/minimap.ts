// The round map in the corner. It is redrawn only when the chair has moved or turned.

import type { MapData } from '../world/whereabouts';

const REACH = 150; // metres from the middle to the edge

function path(lines: number[][], close = false) {
  const p = new Path2D();
  for (const l of lines) {
    p.moveTo(l[0]!, l[1]!);
    for (let i = 2; i < l.length; i += 2) p.lineTo(l[i]!, l[i + 1]!);
    if (close) p.closePath();
  }
  return p;
}

export class MiniMap {
  readonly canvas = document.createElement('canvas');
  private c = this.canvas.getContext('2d')!;
  private green: Path2D; private walks: Path2D; private here: Path2D; private beyond: Path2D;
  private x = NaN; private z = NaN; private h = NaN; private up = NaN; private px = 0;

  constructor(map: MapData) {
    this.green = path([...map.green, ...map.campus], true); this.walks = path(map.walks);
    this.here = path(map.streets.filter((s) => s.ride).map((s) => s.line));
    this.beyond = path(map.streets.filter((s) => !s.ride).map((s) => s.line));
    this.canvas.setAttribute('aria-hidden', 'true'); // the words beside it say the same
  }

  /** After a change of window or text size. */
  resize() {
    const px = Math.round(this.canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1));
    if (px && px !== this.px) { this.px = this.canvas.width = this.canvas.height = px; this.x = NaN; }
  }

  /** `up` is the direction at the top of the map: 0 for north. */
  draw(x: number, z: number, heading: number, up: number) {
    if (!this.px || (Math.abs(x - this.x) < 0.15 && Math.abs(z - this.z) < 0.15 && Math.abs(heading - this.h) < 0.008 && Math.abs(up - this.up) < 0.004)) return;
    this.x = x; this.z = z; this.h = heading; this.up = up;
    const c = this.c, R = this.px / 2, k = R / REACH, turn = -up;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#1d2b30'; c.fillRect(0, 0, this.px, this.px);
    c.translate(R, R); c.rotate(turn); c.scale(k, k); c.translate(-x, -z);
    c.lineCap = c.lineJoin = 'round';
    c.fillStyle = '#3d6647'; c.fill(this.green);
    c.strokeStyle = '#7f9d86'; c.lineWidth = 2.6; c.stroke(this.walks);
    c.strokeStyle = '#6d7b80'; c.lineWidth = 9; c.stroke(this.beyond);
    c.strokeStyle = '#dfe3e3'; c.lineWidth = 13; c.stroke(this.here);
    // North, on the rim
    const s = R / 68, nx = R + Math.sin(turn) * (R - 11 * s), ny = R - Math.cos(turn) * (R - 11 * s);
    c.setTransform(1, 0, 0, 1, nx, ny);
    c.fillStyle = '#1d2b30'; c.beginPath(); c.arc(0, 0, 8.5 * s, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = `700 ${12 * s}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', 0, 0.5 * s);
    // You
    c.setTransform(1, 0, 0, 1, R, R); c.rotate(heading - up); c.scale(s, s);
    c.beginPath(); c.moveTo(0, -11); c.lineTo(8, 9); c.lineTo(0, 4.5); c.lineTo(-8, 9); c.closePath();
    c.strokeStyle = '#12201f'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#fff'; c.fill();
  }
}
