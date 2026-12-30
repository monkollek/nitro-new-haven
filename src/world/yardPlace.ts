// The test yard as a place to ride.

import { buildYard } from '../render/yardModel';
import type { Place } from './place';
import { START, STATIONS, yard } from './testYard';

const starts = [
  { name: 'On the road, with plenty of room', x: -24, z: 8, heading: Math.PI / 2 },
  { name: 'On the road, right beside the kerb', x: -30, z: 4.55, heading: Math.PI / 2 },
  { name: 'On the narrow sidewalk', ...START },
];

export const yardPlace: Place = {
  world: yard, start: starts[0]!, starts,
  intro: 'The test yard. Not a real place: somewhere to try the chair.',
  list: { title: 'Numbers painted on the ground', items: STATIONS.map((s) => s.name) },
  haze: [70, 210],
  build: buildYard,
};
