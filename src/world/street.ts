// Loads the streets round the Green, College Street down to Congress Avenue, and the two blocks of the medical school, from public/world/. The ground the chair feels comes whole, before the ride starts.
// What you see comes in tiles, as you go.

import { unzlibSync } from 'fflate';
import { TUNING } from '../config/tuning';
import { turnParts } from '../auto/turnRide';
import { CarModel, type CarFiles } from '../render/cars';
import { FixtureModel, type Fixtures } from '../render/fixtures';
import { StreetModel } from '../render/streetModel';
import type { Pose } from '../sim/chair';
import { Wear } from '../render/wear';
import { StreetWorld, type RideData } from '../sim/streetWorld';
import { sides, Traffic } from '../sim/traffic';
import type { Place } from './place';
import { Streamer, type TileEntry } from './streamer';
import { makeUnpacker } from './unpacker';
import type { MapData } from './whereabouts';

export interface Manifest {
  credit: string; step: number; tile: number; trees: number; starts: (Pose & { name: string })[];
  junctions: { name: string; x: number; z: number }[];
  fixtures: Fixtures;
  tiles: TileEntry[];
  ride: { file: string; bytes: number };
  /** The map in the corner, from OpenStreetMap. */
  map: { file: string; bytes: number };
}

export function readRide(file: Uint8Array): RideData { return JSON.parse(new TextDecoder().decode(unzlibSync(file))) as RideData; }

/** The automatic ride: Chapel, Church, Elm and College Streets, round the Green. */
export function tour(m: Manifest): { x: number; z: number }[] {
  const o = m.junctions[0]!, e = m.junctions[2]!, l = Math.hypot(e.x - o.x, e.z - o.z), ux = (e.x - o.x) / l, uz = (e.z - o.z) / l;
  // Metres along Chapel Street from College Street, and metres across it towards the shops
  return ([[18, 9.6], [148, 9.8], [153, 9], [166.5, 8.6], [172, 9.4], [262, 9.6], [265.8, 9.8], [268.6, 7.6], [270.6, -8.4], [268.6, -12],
    [268.9, -20], [268.9, -62], [268.2, -132], [267.2, -202], [266.4, -250], [264, -262.5], [258, -265.4], [170, -265.2], [165, -263.6], [147, -263.6], [144.5, -265.2], [139, -265.6], [14, -265.4],
    [8.6, -262], [7.9, -250], [7.9, -132], [7.7, -20], [7.4, -12], [5.8, -8], [3.6, 6.8], [6.4, 9.8], [18, 9.6]] as const)
    .map(([a, v]) => ({ x: o.x + ux * a - uz * v, z: o.z + uz * a + ux * v }));
}

/** A second automatic ride: down College Street from Chapel to Congress Avenue. Only for measuring, with ?ride=college. */
export function collegeTour(m: Manifest): { x: number; z: number }[] {
  const o = m.junctions[0]!, e = m.junctions[2]!, l = Math.hypot(e.x - o.x, e.z - o.z), ux = (e.x - o.x) / l, uz = (e.z - o.z) / l;
  return ([[-10.2, 18], [-10.2, 50], [-10.7, 112], [-9.6, 154], [-9.4, 172], [-9.9, 180], [-10.9, 190], [-10.9, 208], [-10.2, 222], [-10.4, 254], [-9.4, 266], [-9.2, 274], [-10.8, 279], [-13.8, 281.5], [-13.8, 292], [-14.1, 299], [-12.9, 303], [-12.9, 327], [-14.7, 332],
    [-14.7, 374], [-15.1, 376.5], [-14.6, 379.5], [-12.6, 384], [-12.4, 389.5], [-13, 392.5], [-14.4, 396], [-14.4, 453], [-12.4, 459], [-12.2, 465], [-15.8, 472], [-16.3, 475.5], [-14.1, 481], [-13.9, 522], [-14.7, 529], [-14.7, 630], [-15.6, 638]] as const)
    .map(([a, v]) => ({ x: o.x + ux * a - uz * v, z: o.z + uz * a + ux * v }));
}

/** A third automatic ride: once round the medical school block, on its own sidewalks, without crossing a road. Only for measuring, with ?ride=medical. */
export function medicalTour(m: Manifest): { x: number; z: number }[] {
  const o = m.junctions[0]!, e = m.junctions[2]!, l = Math.hypot(e.x - o.x, e.z - o.z), ux = (e.x - o.x) / l, uz = (e.z - o.z) / l;
  return ([[-14.8, 622.0], [-14.8, 636.2], [-15.4, 637.2], [-15.6, 648.2], [-17.0, 650.0], [-17.2, 655.8], [-23.2, 662.6], [-23.4, 664.4], [-32.8, 674.0], [-34.0, 677.2], [-34.8, 678.2], [-35.0, 679.6], [-49.6, 695.0], [-52.6, 698.4], [-52.8, 700.2], [-62.2, 709.6], [-63.0, 711.0],
    [-64.6, 712.2], [-65.6, 712.0], [-66.6, 710.6], [-68.6, 709.8], [-71.2, 707.6], [-74.4, 705.2], [-77.6, 702.0], [-79.2, 701.4], [-85.6, 696.0], [-87.0, 695.4], [-91.8, 691.0], [-93.6, 690.2], [-100.4, 684.4], [-103.0, 682.8], [-108.0, 678.6], [-119.6, 669.4], [-125.6, 664.6],
    [-128.2, 662.4], [-130.8, 660.8], [-134.6, 657.2], [-136.0, 656.6], [-142.0, 651.4], [-143.4, 650.8], [-150.8, 644.6], [-152.2, 643.2], [-153.2, 643.0], [-155.8, 640.6], [-157.4, 640.2], [-166.8, 631.2], [-168.4, 630.6], [-172.0, 627.4], [-173.4, 627.0], [-179.4, 621.8], [-182.8, 618.8],
    [-184.2, 618.4], [-189.4, 613.4], [-191.0, 613.0], [-193.4, 611.6], [-199.2, 606.0], [-201.4, 605.6], [-204.6, 602.8], [-206.0, 602.2], [-212.0, 597.0], [-213.0, 596.8], [-222.8, 587.6], [-224.4, 587.4], [-234.0, 577.8], [-236.2, 576.8], [-243.2, 572.0], [-247.4, 570.4], [-265.4, 569.6],
    [-264.8, 565.2], [-265.0, 561.6], [-265.8, 558.4], [-266.8, 557.8], [-270.0, 557.4], [-270.8, 556.2], [-271.0, 538.2], [-270.8, 520.2], [-270.8, 502.4], [-271.0, 484.4], [-271.2, 474.6], [-270.0, 471.8], [-268.2, 470.4], [-266.8, 469.6], [-265.8, 469.2], [-247.8, 468.4], [-243.2, 468.6],
    [-242.2, 469.0], [-224.2, 468.8], [-206.2, 468.8], [-188.2, 468.8], [-175.2, 468.4], [-173.2, 468.0], [-158.6, 467.8], [-140.6, 468.0], [-122.6, 468.2], [-105.2, 468.8], [-87.2, 470.0], [-69.2, 471.2], [-53.2, 472.2], [-35.2, 473.8], [-19.8, 475.2], [-15.0, 480.0], [-14.1, 481.5],
    [-13.9, 522], [-14.7, 529], [-14.7, 621]] as const)
    .map(([a, v]) => ({ x: o.x + ux * a - uz * v, z: o.z + uz * a + ux * v }));
}

/** A fourth automatic ride: once round the block of the Anlyan Center, on its own sidewalks. Only for measuring, with ?ride=anlyan. */
export function anlyanTour(m: Manifest): { x: number; z: number }[] {
  const o = m.junctions[0]!, e = m.junctions[2]!, l = Math.hypot(e.x - o.x, e.z - o.z), ux = (e.x - o.x) / l, uz = (e.z - o.z) / l;
  return ([[-61.6, 739.0], [-62.6, 738.6], [-65.8, 742.6], [-71.6, 748.8], [-74.0, 752.2], [-76.2, 754.4], [-77.0, 755.8], [-80.0, 759.0], [-80.2, 760.2], [-84.0, 763.8], [-87.0, 767.8], [-93.4, 776.0], [-93.6, 777.6], [-96.0, 779.0],
    [-98.0, 781.6], [-98.2, 783.4], [-106.0, 791.4], [-106.2, 793.8], [-114.6, 803.4], [-124.8, 813.8], [-125.0, 816.2], [-133.6, 825.4], [-133.8, 826.4], [-142.6, 835.4], [-142.4, 837.8], [-139.2, 841.4], [-138.8, 847.0], [-127.2, 858.8],
    [-127.0, 860.0], [-125.0, 863.0], [-119.0, 869.2], [-118.2, 870.6], [-111.8, 877.2], [-111.8, 878.4], [-104.4, 886.0], [-104.0, 887.0], [-97.2, 894.2], [-97.0, 897.6], [-86.2, 908.8], [-84.8, 910.8], [-84.6, 912.0], [-82.8, 913.6],
    [-79.6, 909.6], [-73.4, 891.8], [-73.0, 889.2], [-72.8, 886.6], [-72.0, 885.4], [-71.8, 879.4], [-67.8, 875.0], [-61.8, 857.2], [-61.2, 854.0], [-59.6, 851.0], [-58.0, 845.4], [-57.4, 840.4], [-55.6, 837.0], [-54.2, 831.0],
    [-52.8, 828.4], [-51.2, 822.4], [-50.0, 820.2], [-48.0, 813.2], [-47.2, 811.6], [-46.6, 811.4], [-45.2, 804.8], [-44.0, 803.0], [-42.6, 799.2], [-42.4, 796.8], [-41.0, 794.2], [-39.6, 789.4], [-39.2, 787.6], [-38.0, 785.4],
    [-36.2, 779.0], [-35.2, 777.2], [-33.0, 769.8], [-31.6, 767.8], [-31.0, 762.4], [-31.2, 759.8], [-35.8, 755.0], [-36.0, 754.0], [-43.8, 747.4], [-47.2, 744.2], [-49.6, 744.0], [-56.2, 737.6], [-60.4, 737.8], [-61.6, 739.0]] as const)
    .map(([a, v]) => ({ x: o.x + ux * a - uz * v, z: o.z + uz * a + ux * v }));
}

/** A fifth automatic ride: up the east side of York Street from the parking garage, then along Elm Street to College Street. Only for measuring, with ?ride=york. */
export function yorkTour(m: Manifest): { x: number; z: number }[] {
  const o = m.junctions[0]!, e = m.junctions[2]!, l = Math.hypot(e.x - o.x, e.z - o.z), ux = (e.x - o.x) / l, uz = (e.z - o.z) / l;
  return ([[-271.6, 447.0], [-271.6, 444.6], [-272.2, 440.8], [-272.0, 434.4], [-272.2, 424.0], [-272.6, 415.6], [-272.2, 414.2], [-272.8, 411.2], [-272.8, 403.8], [-273.4, 389.2], [-272.8, 389.0], [-273.2, 388.0], [-272.8, 387.0], [-272.8, 369.0],
    [-272.6, 368.0], [-271.8, 366.8], [-272.0, 349.0], [-271.8, 334.2], [-270.6, 332.6], [-270.8, 331.2], [-272.6, 329.8], [-272.4, 318.4], [-272.0, 316.8], [-271.6, 298.8], [-271.8, 294.4], [-273.2, 293.0], [-272.2, 292.8], [-271.8, 291.8],
    [-272.6, 289.8], [-272.6, 277.4], [-272.0, 276.4], [-272.8, 275.4], [-273.0, 257.8], [-273.4, 240.4], [-274.0, 240.0], [-273.2, 238.8], [-273.6, 220.8], [-273.6, 202.8], [-273.8, 199.8], [-273.8, 186.6], [-273.8, 173.8], [-273.0, 170.0],
    [-273.8, 168.2], [-274.2, 165.2], [-274.6, 164.2], [-274.4, 159.2], [-273.8, 158.2], [-274.4, 155.8], [-273.6, 152.4], [-273.2, 147.0], [-273.6, 145.0], [-273.4, 132.4], [-273.0, 130.8], [-273.4, 121.8], [-275.0, 120.0], [-274.0, 120.4],
    [-273.2, 119.4], [-273.6, 101.4], [-273.8, 83.4], [-274.2, 80.2], [-274.4, 67.2], [-275.0, 66.2], [-274.8, 55.0], [-274.2, 53.6], [-273.6, 47.6], [-273.8, 29.6], [-274.0, 17.4], [-275.6, 16.0], [-274.8, 14.8], [-274.0, 12.8],
    [-275.0, 4.8], [-275.2, -2.8], [-274.4, -4.0], [-275.0, -5.6], [-274.6, -7.2], [-274.4, -22.8], [-274.2, -40.8], [-274.4, -43.4], [-275.0, -44.8], [-275.0, -59.8], [-275.8, -60.0], [-275.2, -61.0], [-275.0, -75.4], [-275.0, -93.4],
    [-275.0, -111.4], [-275.2, -129.4], [-275.4, -132.8], [-276.6, -134.0], [-275.2, -135.8], [-275.8, -144.6], [-275.8, -162.6], [-275.8, -180.6], [-275.8, -198.6], [-277.0, -200.4], [-276.4, -204.4], [-276.2, -210.8], [-276.6, -219.8], [-276.6, -237.8],
    [-276.6, -250.8], [-276.2, -254.8], [-277.0, -255.0], [-276.6, -256.0], [-276.4, -268.2], [-275.2, -269.0], [-257.4, -269.0], [-239.4, -269.0], [-226.6, -268.8], [-217.8, -269.0], [-199.8, -269.0], [-181.8, -269.0], [-173.8, -268.8], [-160.6, -269.6],
    [-155.6, -269.2], [-154.6, -268.8], [-136.8, -269.0], [-133.0, -268.6], [-130.4, -269.0], [-122.4, -268.8], [-120.8, -268.4], [-117.2, -268.8], [-100.2, -268.8], [-85.2, -268.8], [-76.4, -268.2], [-58.4, -268.2], [-50.2, -268.4], [-50.0, -268.8],
    [-49.0, -268.2], [-33.0, -268.4], [-20.2, -268.8], [-20.0, -269.0]] as const)
    .map(([a, v]) => ({ x: o.x + ux * a - uz * v, z: o.z + uz * a + ux * v }));
}

function turns(m: Manifest) {
  const o = m.junctions[0]!, e = m.junctions[2]!, l = Math.hypot(e.x - o.x, e.z - o.z), ux = (e.x - o.x) / l, uz = (e.z - o.z) / l;
  return turnParts((a, v) => ({ x: o.x + ux * a - uz * v, z: o.z + uz * a + ux * v }), Math.atan2(ux, -uz));
}

export async function get(path: string): Promise<ArrayBuffer> {
  const r = await fetch(path);
  // A web server may answer a missing file with a page instead of an error
  if (!r.ok || r.headers.get('content-type')?.includes('text/html')) throw new Error(`Could not load ${path}`);
  return r.arrayBuffer();
}

/** Moving cars and buses, on the loop, on College Street and on the streets leading there. */
const CARS = 54, BUSES = 2;

export async function loadStreet(base: string, coming?: Promise<CarFiles | undefined>): Promise<Place> {
  const m = JSON.parse(new TextDecoder().decode(await get(`${base}manifest.json`))) as Manifest;
  const unpack = makeUnpacker(); // starts the workers while the ground downloads
  const mapFile = get(base + m.map.file).then((b) => JSON.parse(new TextDecoder().decode(b)) as MapData).catch(() => undefined); // the ride works without it
  const ride = readRide(new Uint8Array(await get(base + m.ride.file)));
  const world = new StreetWorld(ride);
  const cars = await coming, level = (x: number, z: number) => world.terrainAt(x, z);
  if (cars) {
    for (const [x, z, heading, k] of cars.streets.parked) { const c = cars.kinds[k]!; world.add(sides(x, z, heading, c.long, c.wide, level(x, z) + c.high)); }
    world.traffic = new Traffic(cars.streets, cars.kinds, CARS, BUSES, level);
  }
  const place: Place = {
    world, traffic: world.traffic, start: m.starts[0]!, starts: m.starts,
    intro: 'Round the New Haven Green, down College Street to Congress Avenue, round two blocks of the medical school, and up York Street to Elm Street.',
    list: { title: 'Along the way', items: ['Chapel Street, downhill from College to Church', 'Church Street, with a crossing halfway', 'Elm Street, back up the hill', 'College Street, with two crossings halfway', 'College Street on the other side of Chapel, past the theaters and down to Congress Avenue', 'Cedar Street, York Street and South Frontage Road, round the medical school and under two buildings', 'Gilbert Street, Howard Avenue and Congress Avenue, round the next block and under a footbridge', 'York Street, under a parking garage and up to Elm Street, then back along Elm Street to College Street', 'Temple Street and the three churches, across the middle', 'The paths of the Green'] },
    haze: [130, 420],
    map: await mapFile,
    tour: tour(m),
    college: collegeTour(m), medical: medicalTour(m), anlyan: anlyanTour(m), york: yorkTour(m),
    turns: turns(m),
    build(kit, look = { leafy: false, fronts: false }) {
      const wear = look.marks && new Wear(ride, world, m.tile, look.marks, cars?.streets);
      if (wear) place.detail = (d) => wear.set(d);
      const model = new StreetModel(m.step, world, ride.grid, m.starts[0]!.heading - Math.PI / 2, m.trees, kit, look, wear);
      place.stream = new Streamer(m.tiles, m.tile, { download: (f) => get(base + f), unpack, add: (t, level) => model.add(t, level) });
      const fixtures = new FixtureModel(m.fixtures);
      const drawn = cars && new CarModel(cars, world.traffic!, level);
      place.tick = (seconds, mix, camera) => { fixtures.at(seconds); wear?.update(camera.position.x, camera.position.z, TUNING.wear.budget); drawn?.update(camera, mix); };
      model.group.add(fixtures.group);
      if (drawn) model.group.add(drawn.group);
      return model.group;
    },
  };
  return place;
}
