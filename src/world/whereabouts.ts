// Where the chair is, in words and numbers: street names for the corner map, and coordinates for reporting a problem.

export interface MapData {
  /** `ride` is 1 for streets inside the game. `line` is x, z, x, z... in metres. */
  streets: { name: string; ride: 0 | 1; line: number[] }[];
  walks: number[][];
  green: number[][];
  /** The courtyard of Old Campus. */
  campus: number[][];
  crossings: { names: string[]; x: number; z: number }[];
}

/** Metres from the middle of a street to the back of its sidewalk, roughly. Further off, on the Green, you are on the Green. */
const STREET_SIDE = 17;
/** This close to the middle of a crossing, you are at the corner. */
const CORNER = 20;

export function inside(ring: number[], x: number, z: number) {
  let r = false;
  for (let i = 0, k = ring.length - 2; i < ring.length; k = i, i += 2) {
    const ax = ring[i]!, az = ring[i + 1]!, bx = ring[k]!, bz = ring[k + 1]!;
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) r = !r;
  }
  return r;
}

/** "College Street" and "Temple Street" become "College and Temple Streets". */
function both(a: string, b: string) {
  const end = ' Street';
  return a.endsWith(end) && b.endsWith(end) ? `${a.slice(0, -end.length)} and ${b}s` : `${a} and ${b}`;
}

export class Whereabouts {
  street = ''; detail = '';
  constructor(private map: MapData) {}

  /** Work out the place again. Returns true when the words changed. */
  update(x: number, z: number): boolean {
    let best = Infinity, held = Infinity, name = '', tx = 1, tz = 0, hx = 1, hz = 0;
    for (const s of this.map.streets) for (let i = 0; i + 3 < s.line.length; i += 2) {
      const ax = s.line[i]!, az = s.line[i + 1]!, dx = s.line[i + 2]! - ax, dz = s.line[i + 3]! - az, l = dx * dx + dz * dz;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)), d = Math.hypot(x - ax - dx * t, z - az - dz * t), k = Math.sqrt(l);
      if (d < best) { best = d; name = s.name; tx = dx / k; tz = dz / k; }
      if (s.name === this.street && d < held) { held = d; hx = dx / k; hz = dz / k; }
    }
    // Stay with the street you were on until another is clearly nearer, so the name does not flicker at a corner
    if (held < best + 4 && held < STREET_SIDE) { name = this.street; best = held; tx = hx; tz = hz; }
    let street = name, detail = '';
    if (best > STREET_SIDE && this.map.green.some((g) => inside(g, x, z))) { street = 'New Haven Green'; detail = `near ${name}`; }
    else if (best > STREET_SIDE - 3 && this.map.campus.some((g) => inside(g, x, z))) { street = 'Old Campus'; detail = `near ${name}`; }
    else {
      if (tx < 0 || (tx === 0 && tz < 0)) { tx = -tx; tz = -tz; } // name the crossings in the same order whichever way the line runs
      let before = Infinity, after = Infinity, from = '', to = '', near = CORNER, at = '';
      for (const c of this.map.crossings) {
        if (!c.names.includes(name)) continue;
        const other = c.names.find((n) => n !== name)!, along = (c.x - x) * tx + (c.z - z) * tz, d = Math.hypot(c.x - x, c.z - z);
        if (d < near) { near = d; at = other; }
        if (along < 0 && -along < before) { before = -along; from = other; }
        if (along >= 0 && along < after) { after = along; to = other; }
      }
      detail = at ? `at ${at}` : from && to ? `between ${both(from, to)}` : from || to ? `near ${from || to}` : '';
    }
    if (street === this.street && detail === this.detail) return false;
    this.street = street; this.detail = detail;
    return true;
  }
}

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
/** Heading 0 is north, and it grows to the east. */
export function facing(heading: number) {
  const deg = (Math.round((heading * 180) / Math.PI) % 360 + 360) % 360;
  return `${POINTS[Math.round(deg / 45) % 8]} (${deg}°)`;
}

/** Game metres to latitude and longitude. A straight-line fit made by pipeline/common.py, good to about 10 cm round the Green. */
export const latLon = (x: number, z: number) => [41.30800817 + 1.83395652e-8 * x - 9.004216431e-6 * z, -72.92600267 + 1.194147947e-5 * x + 2.432210988e-8 * z] as const;
