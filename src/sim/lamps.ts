// When the traffic lights change. Used by the lamps you see and by the cars.

// The timing is made up. Each junction starts at a different moment.
const ROUND = 56, GO = 22, SLOW = 4;
/** 0 red, 1 yellow, 2 green. */
export function lampAt(seconds: number, group: number, junction: number): 0 | 1 | 2 {
  const t = (seconds + junction * 9 + (group ? ROUND / 2 : 0)) % ROUND;
  return t < GO ? 2 : t < GO + SLOW ? 1 : 0;
}
