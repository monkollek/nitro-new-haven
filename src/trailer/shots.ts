// The trailer: every place, time and camera number, in one file. Change a number, save, and reload the page with ?trailer.
// Only for development. It is left out of the finished game.
//
// Lengths are metres, times are seconds from the start of the shot, angles are degrees.
//
// Places are given in two simple grids:
//   'green'  [a, v]  a: across College Street, minus on the Old Campus side, plus on the Green side.
//                    v: along it. 0 is Chapel Street, -262 is Elm Street.
//   'cedar'  [s, t]  s: along Cedar Street. 0 is Congress Avenue, plus towards Sterling Hall, minus past the Anlyan Center's corner.
//                    t: across it, plus on Sterling Hall's side, minus on the other side.

export type Grid = 'green' | 'cedar';
export type Spot = [number, number];
export type Key = 'forward' | 'left' | 'right' | 'nitro';

/** The game's own ways of filming. All of them ease, none of them roll. */
export type Camera =
  /** Down from high up to the start of the next shot. */
  | { kind: 'glide'; far: number; slope: number; soft: number; hurry: number; soften: [first: number, last: number]; side: number; turn: number; tilt: number; haze: [number, number] }
  /** Alongside, always looking straight across the street, so the view never turns. */
  | { kind: 'beside'; across: number; up: number; lead: number; tilt: number; speed: [before: number, after: number]; change: [from: number, to: number] }
  /** Low behind and to one side, always looking the way the chair was sent, so the view never turns. */
  | { kind: 'behind'; back: number; stretch: number; side: number; up: number; look: number; lookUp: number }
  /** Does not move at all. */
  | { kind: 'still'; from: Spot; up: number; at: Spot; atUp: number };

export interface Shot {
  name: string;
  seconds: number;
  grid: Grid;
  /** Where the chair starts, and the place it faces. Leave out to carry on from the shot before. */
  chair?: { from: Spot; to: Spot };
  /** Seconds the chair rides before the camera starts. Times in `keys` count from the start of the camera, so they can be below zero. */
  before?: number;
  /** What the traffic lights' clock says when the chair starts, in seconds. */
  clock?: number;
  /** Nitro in the tank when the chair starts: 1 is full. */
  tank?: number;
  keys: { press: Key[]; from: number; to: number }[];
  camera: Camera;
  /** Height of the picture, in degrees. Smaller is closer. */
  fov: number;
}

/** Parked cars taken away because they hide the chair: everything in these boxes, from corner to corner. */
export const NO_PARKING: { grid: Grid; from: Spot; to: Spot }[] = [
  { grid: 'green', from: [-9, -200], to: [-3, -90] }, // College Street, in front of the halls
  { grid: 'green', from: [3, -182], to: [7, -158] }, // the other side of College Street, where the camera comes down
  { grid: 'cedar', from: [-32, -8], to: [-12, -3] }, // Cedar Street, in front of the Anlyan Center
];

const CRUISE = 6.7; // what the chair does at normal speed, to keep the camera beside it

export const SHOTS: Shot[] = [
  {
    name: '1-sky', seconds: 4, grid: 'green', fov: 44,
    chair: { from: [-11.5, -194.6], to: [-11.5, -20] }, before: 1.5,
    keys: [{ press: ['forward'], from: -1.5, to: 4 }],
    // It comes down over the open lawn, then passes under the branches of the elms by the street
    // far: how far away it starts. slope: how high for every metre away. soft: larger comes down sooner. hurry: larger gets close sooner. soften: seconds to set off, and to settle
    camera: { kind: 'glide', far: 200, slope: 0.9, soft: 80, hurry: 3, soften: [0.8, 1.3], side: -0.42, turn: -24, tilt: -24, haze: [600, 1700] },
  },
  {
    name: '2-college', seconds: 5, grid: 'green', fov: 34,
    keys: [{ press: ['forward'], from: 0, to: 5 }, { press: ['nitro'], from: 2.3, to: 5 }],
    // The camera speeds up later and less than the chair, so the chair pulls ahead and the buildings go by more slowly
    camera: { kind: 'beside', across: 1, up: 1.7, lead: 3.8, tilt: 4, speed: [CRUISE, 17.9], change: [2.3, 3.9] },
  },
  {
    name: '3-sterling', seconds: 2, grid: 'cedar', fov: 62,
    chair: { from: [148.6, 15.9], to: [86, 11.5] }, keys: [],
    camera: { kind: 'still', from: [140.5, 4], up: 1.9, at: [150.5, 24], atUp: 7 },
  },
  {
    name: '4a-launch', seconds: 1.7, grid: 'cedar', fov: 55,
    chair: { from: [148.6, 15.9], to: [86, 11.5] }, tank: 1,
    keys: [{ press: ['forward', 'nitro'], from: 0.2, to: 1.7 }],
    camera: { kind: 'behind', back: 3.8, stretch: 2, side: 0.8, up: 1.15, look: 20, lookUp: 2.4 },
  },
  {
    // The same tank goes on: 1.5 seconds of it are used before the camera starts, as in the launch
    name: '4b-arrive', seconds: 1.5, grid: 'cedar', fov: 55,
    chair: { from: [50, -5], to: [-16, -5.5] }, before: 2, clock: 0, tank: 1,
    keys: [{ press: ['forward'], from: -2, to: 1.5 }, { press: ['nitro'], from: -1.5, to: 1.5 }],
    camera: { kind: 'behind', back: 5, stretch: 0.6, side: 1.3, up: 1.15, look: 20, lookUp: 3 },
  },
  {
    // The end card is the last 2.5 seconds, over the end of the donut
    name: '5-donut', seconds: 5.5, grid: 'cedar', fov: 55,
    chair: { from: [-14.8, -11], to: [-20, -14] }, before: 0.4, tank: 1,
    keys: [{ press: ['forward'], from: -0.4, to: 0.1 }, { press: ['right'], from: 0.6, to: 4 }, { press: ['nitro'], from: 0.95, to: 4 }],
    camera: { kind: 'still', from: [-10.6, -6.6], up: 4.4, at: [-20.5, -15.6], atUp: 0.9 },
  },
];

/** One line of text. */
export interface Line {
  shot: string;
  words: string;
  /** Seconds from the start of the shot. It pops in at `from` and is gone at `to`. */
  from: number; to: number;
  /** Middle of the line, as a share of the picture: 0, 0 is top left and 1, 1 is bottom right. */
  at: [number, number];
  /** Height of the letters' line, in points on the 1280 x 720 picture. The GIF is half that size. */
  size: number;
  colour?: 'white' | 'nitro';
  /** The map credit: plain, small and without a pop. */
  plain?: boolean;
}
/** Every word in the trailer. */
export const LINES: Line[] = [
  { shot: '1-sky', words: 'NEW HAVEN, CT', from: 0.4, to: 2.3, at: [0.5, 0.86], size: 150 },
  { shot: '2-college', words: 'REAL STREETS.', from: 0.2, to: 2.1, at: [0.38, 0.915], size: 118 },
  { shot: '2-college', words: 'UNREAL WHEELCHAIR.', from: 2.3, to: 4.6, at: [0.5, 0.92], size: 118, colour: 'nitro' },
  { shot: '3-sterling', words: 'THE DOCTOR WILL SEE YOU NOW.', from: 0.15, to: 2, at: [0.5, 0.91], size: 100 },
  { shot: '4a-launch', words: '45 MPH.', from: 0.2, to: 1.7, at: [0.5, 0.15], size: 190, colour: 'nitro' },
  // The end card starts at the left, so it hides neither the chair nor the building's doors
  { shot: '5-donut', words: 'NITRO NEW HAVEN', from: 3, to: 5.5, at: [0.442, 0.1], size: 150 },
  { shot: '5-donut', words: "Still can't climb a curb.", from: 3.7, to: 5.5, at: [0.309, 0.24], size: 78 },
  { shot: '5-donut', words: 'Map data © OpenStreetMap contributors', from: 3, to: 5.5, at: [0.243, 0.96], size: 34, plain: true },
];
/** How the words look and move. They grow from `small` to full size in `pop` seconds, then stand still, then fade in `gone` seconds. */
export const WORDS = { pop: 0.15, gone: 0.1, small: 0.75, white: '#ffffff', nitro: '#4fc3ff', edge: '#0a121c', /** Width of the dark edge, as a share of the size. */ rim: 0.17 };

/** Seconds of holding a turn before the donut is ready. It is a choice in the game's own Settings, from 0.3 to 2. */
export const DONUT_HOLD = 0.3;

export const PICTURE = { wide: 1280, high: 720, perSecond: 60, /** Drawn this many times larger, then made smaller, so fine lines stay calm. */ finer: 2 };
