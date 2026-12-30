// Building fronts. Windows, shop glass and roof lines are worked out from where a point is on its wall, counted in bays
// along and floors up (scripts/build-tiles.mjs). They are general styles and our guess: no real front, shop or sign.
//
// The windows need no picture. Every pattern is averaged over the pixel exactly, so far windows fade to an even tone
// and do not flicker. Where a public record says what a wall is made of, a photo of brick or stone goes under them.

import * as THREE from 'three';
import { addSky } from './haze';

/** The same order as STYLES in pipeline/fronts.py. */
export const STYLES = ['plain', 'old shops', 'old tall', 'modern', 'tower', 'college', 'public', 'house'] as const;

/** The same order as MATERIALS in pipeline/fronts.py, and as the layers of walls.webp after the first. Metres across one photo. */
export const MATERIALS = { none: 1, brick: 1.05, stone: 3, granite: 2 } as const;

/** Where the window sits in its bay (from, to) and its floor (from, to), as fractions. */
const WINDOW: Record<(typeof STYLES)[number], [number, number, number, number]> = {
  plain: [0, 0, 0, 0], 'old shops': [0.3, 0.7, 0.2, 0.78], 'old tall': [0.27, 0.73, 0.22, 0.76], modern: [0.05, 0.95, 0.32, 0.8],
  tower: [0.1, 0.9, 0.14, 0.94], college: [0.22, 0.78, 0.24, 0.79], public: [0.32, 0.68, 0.16, 0.84], house: [0.33, 0.67, 0.26, 0.74],
};

const PARS = /* glsl */ `
uniform sampler2DArray wallPhotos;
const float ACROSS[4] = float[4](${Object.values(MATERIALS).map((v) => v.toFixed(2)).join(', ')});
flat varying vec3 vFront; varying vec2 vWall;
const vec4 WINDOW[8] = vec4[8](${STYLES.map((s) => `vec4(${WINDOW[s].map((v) => v.toFixed(3)).join(', ')})`).join(', ')});
// How much of a pixel w wide is covered by a stripe from a to b that repeats every 1
float stripeSum(float t, float a, float b) { return floor(t) * (b - a) + clamp(fract(t) - a, 0.0, b - a); }
float stripe(float t, float a, float b, float w) { return clamp((stripeSum(t + 0.5 * w, a, b) - stripeSum(t - 0.5 * w, a, b)) / w, 0.0, 1.0); }
float line(float t, float a, float b, float w) { return clamp((min(t + 0.5 * w, b) - max(t - 0.5 * w, a)) / w, 0.0, 1.0); }
`;

const DRAW = /* glsl */ `
{
  int code = int(vFront.x + 0.5), look = code & 7, made = code >> 4; bool shop = (code & 8) != 0;
  int pane3 = made > 3 ? made - 3 : 0; if (pane3 > 0) made = 0; // 1 glass, 2 slats, 3 a door, 4 coloured glass: the landmarks have real openings (scripts/landmarks.mjs)
  vec3 ray = normalize(vHazeRay), away = normalize(vNormal * mat3(viewMatrix)); if (dot(ray, away) > 0.0) away = -away;
  float top = vFront.z; vec2 t = vWall, w = max(fwidth(vWall), 1e-4);
  vec3 wall = diffuseColor.rgb, trim = wall * 1.16, frame = wall; float glass = 0.0, edge = 0.0, bar = 0.0;
  bool old = look == 1 || look == 2 || look == 5 || look == 6;
  vec4 box = WINDOW[look];
  if (made > 0) {
    // The photo says how much lighter or darker than the wall's own colour each spot is. It is laid out in metres
    vec3 spot = cameraPosition + vHazeRay;
    vec3 photo = 2.0 * texture(wallPhotos, vec3(vec2(dot(spot.xz, normalize(vec2(-away.z, away.x))), -spot.y) / ACROSS[made], float(made - 1)), 0.8).rgb; // 0.8: a little softer, or brick shimmers from across the road
    wall *= photo;
    if (made == 1) {
      wall = mix(wall, vec3(dot(wall, vec3(0.3, 0.6, 0.1))) * vec3(1.06, 1.0, 0.92), smoothstep(1.25, 1.7, photo.g)); // the mortar is not brick red
      trim = mix(diffuseColor.rgb, vec3(0.62, 0.57, 0.48), 0.75); // pale stone round the windows
    }
    frame = trim * 0.75;
  }
  if (t.y > 0.0 && t.y < top) {
    if (shop && t.y < 1.0) {
      // Shop glass over a low sill, posts between the bays, and an empty board above
      glass = stripe(t.x, 0.05, 0.95, w.x) * line(t.y, 0.13, 0.74, w.y);
      bar = glass * (1.0 - stripe(t.x, 0.08, 0.92, w.x) * line(t.y, 0.15, 0.60, w.y) - stripe(t.x, 0.08, 0.92, w.x) * line(t.y, 0.625, 0.72, w.y));
      wall *= 1.0 - 0.28 * line(t.y, 0.79, 0.95, w.y);
    } else {
      float across = stripe(t.x, box.x, box.y, w.x), up = stripe(t.y, box.z, box.w, w.y);
      glass = across * up;
      if (look == 5) glass *= 1.0 - stripe(t.x, 0.435, 0.565, w.x); // pairs
      // Frames: a bar down the middle and one across, or uprights only on the newer ones
      float upright = look == 3 ? stripe(t.x * 3.0, 0.0, 0.05, w.x * 3.0) : look == 4 ? stripe(t.x, 0.48, 0.52, w.x) : look == 5 ? 0.0 : stripe(t.x, 0.485, 0.515, w.x);
      float middle = look == 3 || look == 4 ? 0.0 : stripe(t.y, 0.5 * (box.z + box.w) - 0.011, 0.5 * (box.z + box.w) + 0.011, w.y);
      bar = glass * max(upright, middle);
      // A pale sill under the window, and the shadow of the wall on the top of the glass
      float beside = look == 0 || look == 4 ? 0.0 : stripe(t.x, box.x - 0.03, box.y + 0.03, w.x), sill = beside * stripe(t.y, box.z - 0.045, box.z, w.y);
      float lintel = look == 1 || look == 2 || look == 5 || look == 7 ? beside * stripe(t.y, box.w, box.w + 0.06, w.y) : 0.0;
      if (made == 0) wall *= (1.0 + 0.16 * sill) * (1.0 + 0.12 * lintel); else wall = mix(wall, trim, max(sill, lintel));
      edge = across * stripe(t.y, box.w - 0.07, box.w, w.y);
    }
  }
  if (pane3 > 0) {
    // Counted in panes: a bar round each one. Slats are dark gaps, and a door has glass only at the top
    float open = stripe(t.x, 0.045, 0.955, w.x) * stripe(t.y, 0.045, 0.955, w.y);
    if (pane3 == 1) { glass = 1.0; bar = 1.0 - open; }
    if (pane3 == 4) { glass = 1.0; bar = 1.0 - open; frame = diffuseColor.rgb * 0.3; }
    if (pane3 == 2) wall *= 1.0 - 0.72 * stripe(t.y, 0.0, 0.5, w.y);
    if (pane3 == 3) { glass = line(t.y, 3.6, 9.0, w.y); bar = glass * (1.0 - open); wall *= (1.0 - 0.22 * open) * (1.0 - 0.4 * line(t.x, 1.97, 2.03, w.x)); }
    top = 99.0;
  }
  // Roof line, the line over the ground floor, and the strong bottom of an old tall building
  if (old && made > 0) wall = mix(wall, trim, line(t.y, top + 0.036, top + 1.0, w.y));
  if (old) wall *= (1.0 + 0.1 * line(t.y, top + 0.036, top + 1.0, w.y)) * (1.0 - 0.3 * line(t.y, top, top + 0.036, w.y));
  if (old && top > 1.5) wall *= 1.0 - 0.16 * line(t.y, 0.965, 1.0, w.y);
  if (look == 2) wall *= 1.0 - 0.1 * line(t.y, 0.0, 2.0, w.y) + 0.06 * line(t.y, top - 1.0, top, w.y);
  // Some windows are lighter than others. Far away they are all the same
  vec2 cell = pane3 > 0 ? vec2(0.0) : floor(t); float vary = fract(sin(dot(cell, vec2(12.99, 78.23)) + vFront.y * 0.37) * 43758.5);
  vary = mix(0.45, vary, clamp(1.5 - 3.0 * max(w.x, w.y), 0.0, 1.0));
  vec3 pane = mix(vec3(0.045, 0.06, 0.072), vec3(0.15, 0.18, 0.2), vary * vary) * (1.0 - 0.55 * edge);
  if (pane3 == 4) pane = diffuseColor.rgb * (0.5 + 0.6 * vary);
  diffuseColor.rgb = mix(mix(wall, pane, glass), made > 0 || pane3 > 0 ? frame : wall * 0.62 + 0.12, bar);
  // Glass mirrors the sky, more so at a slant. Low down it would mirror trees and buildings, so it is darker there
  vec3 back = reflect(ray, away); back = normalize(vec3(back.x, max(back.y, 0.03), back.z));
  float shine = 0.1 + 0.12 * vary + 0.4 * pow(1.0 - abs(dot(ray, away)), 3.0);
  if (vFront.y > 127.5) shine *= 0.3; // under an overhang there is no sky to mirror
  totalEmissiveRadiance += (glass - bar) * shine * mix(0.35, 1.0, smoothstep(0.03, 0.4, back.y)) * (1.0 - 0.6 * edge) * skyTowards(back);
}
`;

/** Stands in for the photos when comparing: every wall just has its own colour. */
const noPhotos = new THREE.DataArrayTexture(new Uint8Array(12).fill(128), 1, 1, 3); noPhotos.needsUpdate = true;

/** Walls with windows. Without this, the same walls are drawn with the plain material. */
export function frontMaterial(photos?: THREE.Texture): THREE.Material {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    addSky(s); s.uniforms.wallPhotos = { value: photos ?? noPhotos };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float along, up, style, seed, floors;\nflat varying vec3 vFront; varying vec2 vWall;')
      .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = pow(vColor.rgb, vec3(2.2)); vFront = vec3(style, seed, floors); vWall = vec2(along, up) / 128.0;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `${PARS}\nvoid main() {`).replace('#include <color_fragment>', `#include <color_fragment>\n${DRAW}`);
  };
  m.customProgramCacheKey = () => 'fronts';
  return m;
}
