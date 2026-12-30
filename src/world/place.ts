// A place to ride: the ground rules for the chair, and how to draw it. The yard and the street are both one of these.

import type { Camera, Group } from 'three';
import type { Kit } from '../render/kit';
import type { Detail, Marks } from '../render/wear';
import type { Pose } from '../sim/chair';
import type { Traffic } from '../sim/traffic';
import type { World } from '../sim/world';
import type { Part } from '../auto/turnRide';
import type { Streamer } from './streamer';
import type { MapData } from './whereabouts';

/** Parts of the nicer look that change what is drawn. */
export interface Look { leafy: boolean; fronts: boolean; marks?: Marks }

export interface Place {
  world: World;
  start: Pose;
  /** Other places to start from. The first is `start`. */
  starts?: (Pose & { name: string })[];
  /** One line under the title on the first screen. */
  intro: string;
  /** Things to find, listed on the pause screen. */
  list: { title: string; items: string[] };
  /** Distance where haze starts, and where it hides everything. */
  haze: [number, number];
  build(kit: Kit, look?: Look): Group;
  /** Places that load in pieces have one. Only after `build`. */
  stream?: Streamer;
  /** Things that change by themselves: traffic lights and cars. `seconds` of the ride, and how far the picture is between two steps. Only after `build`. */
  tick?(seconds: number, mix: number, camera: Camera): void;
  /** How much wear to draw on the road and sidewalk. Only after `build`. */
  detail?(d: Detail): void;
  /** Moving cars, if there are any. */
  traffic?: Traffic;
  /** Street lines and names for the map in the corner. */
  map?: MapData;
  /** A way round for the automatic ride. */
  tour?: { x: number; z: number }[];
  /** Another way for the automatic ride: ?ride=college. */
  college?: { x: number; z: number }[];
  /** And ?ride=medical. */
  medical?: { x: number; z: number }[];
  /** And ?ride=anlyan. */
  anlyan?: { x: number; z: number }[];
  /** And ?ride=york. */
  york?: { x: number; z: number }[];
  /** The turning test: straight, turning and pivoting, always the same. */
  turns?: Part[];
}
