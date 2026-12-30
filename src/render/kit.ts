// The street's materials. They sit apart so the same street can be drawn by either renderer: this kit is for WebGL,
// and src/render/webgpu.ts has one for WebGPU.

import * as THREE from 'three';
import type { SurfaceKind } from '../sim/world';
import { addSky } from './haze';
import { baseColour, groundMaterial } from './textures';

export interface Kit {
  /** Tile corners carry no texture coordinates. Ground textures are laid out by position instead, in metres. */
  ground(kind: SurfaceKind, turn: number): THREE.Material;
  /** Buildings, kerbs, fences and far ground: colours are in the corners, as screen colours. */
  solid(): THREE.Material;
}

const PATCH = { asphalt: 1.6, grass: 1.5 };

export const webglKit: Kit = {
  ground(kind, turn) {
    const m = groundMaterial(kind).clone();
    m.map = m.map!.clone(); m.map.rotation = turn; // paving runs along the street, not along the map
    m.flatShading = true;
    // A second, blurred look at the same photo, much larger, so the eye does not find the repeat
    const patches = !(m.map instanceof THREE.CanvasTexture) && (kind === 'asphalt' || kind === 'grass');
    m.onBeforeCompile = (s) => {
      addSky(s);
      s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', 'vMapUv = (mapTransform * vec3((modelMatrix * vec4(position, 1.0)).xz, 1.0)).xy;');
      if (patches) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb *= clamp(1.0 + ${PATCH[kind as keyof typeof PATCH].toFixed(1)} * (textureLod(map, vMapUv * 0.093, 4.5).g / ${baseColour(kind).g.toFixed(5)} - 1.0), 0.8, 1.2);`);
    };
    m.customProgramCacheKey = () => `laid-by-position-${patches ? kind : ''}`;
    return m;
  },
  solid() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    // Light is worked out in linear colours
    m.onBeforeCompile = (s) => { addSky(s); s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = pow(vColor.rgb, vec3(2.2));'); };
    m.customProgramCacheKey = () => 'solid-colours';
    return m;
  },
};
