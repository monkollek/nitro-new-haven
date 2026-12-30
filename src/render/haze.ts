// The sky, and haze in the sky's colours. Far buildings fade into the sky behind them and not into a flat colour, so
// tiles can come and go in the distance unseen. This changes three.js's own haze code, for every material.

import * as THREE from 'three';
import { SKY_GLSL } from './look';

export const SKY_TOP = 0x8fbcd6, SKY_LOW = 0xe9e6da;

const glsl = (hex: number) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(5)}, ${c.g.toFixed(5)}, ${c.b.toFixed(5)})`; };
const PLAIN_GLSL = `vec3 skyTowards(vec3 d) { return mix(${glsl(SKY_LOW)}, ${glsl(SKY_TOP)}, smoothstep(0.02, 0.55, d.y)); }`;

let photo: THREE.Texture | undefined;
/** Hands the sky photo to a material. Materials with their own shader changes must call this too. */
export function addSky(s: { uniforms: Record<string, THREE.IUniform> }) { if (photo) s.uniforms.skyPhoto = { value: photo }; }

THREE.ShaderChunk.fog_pars_vertex += '\n#ifdef USE_FOG\nvarying vec3 vHazeRay;\n#endif';
THREE.ShaderChunk.fog_vertex += '\n#ifdef USE_FOG\nvHazeRay = mvPosition.xyz * mat3(viewMatrix);\n#endif';
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
{
  float thick = smoothstep(fogNear, fogFar, vFogDepth);
  if (thick > 0.0) {
    vec3 haze = skyTowards(normalize(vHazeRay));
    #ifdef TONE_MAPPING
      haze = toneMapping(haze);
    #endif
    gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(haze, 1.0)).rgb, thick);
  }
}
#endif`;
const before = THREE.ShaderChunk.fog_pars_fragment;

/** Choose the sky. Call once, before anything is drawn. */
export function useSky(p: THREE.Texture | undefined) {
  photo = p;
  THREE.ShaderChunk.fog_pars_fragment = `${before}\n#ifdef USE_FOG\nvarying vec3 vHazeRay;\n${p ? SKY_GLSL : PLAIN_GLSL}\n#endif`;
  THREE.Material.prototype.onBeforeCompile = addSky;
}
useSky(undefined);

export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: photo ? { skyPhoto: { value: photo } } : {},
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 d;\n${photo ? SKY_GLSL : PLAIN_GLSL}\nvoid main(){ gl_FragColor = vec4(skyTowards(normalize(d)), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
  });
}
