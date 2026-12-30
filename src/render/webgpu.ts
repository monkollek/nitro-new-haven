// The same street drawn with three.js's WebGPU renderer, only to compare the two: add ?renderer=webgpu to the address.
// The normal game never downloads this file. The rocket flame and the haze are simpler here than in WebGL.

import * as THREE from 'three';
import { cameraPosition, color, mix, positionWorld, smoothstep, texture, uniform, vec2, vec3, vertexColor } from 'three/tsl';
import { MeshBasicNodeMaterial, MeshLambertNodeMaterial, WebGPURenderer } from 'three/webgpu';
import type { Kit } from './kit';
import { SKY_LOW, SKY_TOP } from './haze';
import type { Other } from './scene';
import { groundMaterial } from './textures';

const kit: Kit = {
  ground(kind, turn) {
    const old = groundMaterial(kind).map!, m = new MeshLambertNodeMaterial({ flatShading: true }), k = old.repeat.x, c = Math.cos(turn), s = Math.sin(turn);
    const p = positionWorld.xz;
    m.colorNode = texture(old, vec2(p.dot(vec2(c * k, s * k)), p.dot(vec2(-s * k, c * k))));
    return m as unknown as THREE.Material;
  },
  solid() {
    const m = new MeshLambertNodeMaterial({ side: THREE.DoubleSide });
    m.colorNode = vertexColor().rgb.pow(vec3(2.2));
    return m as unknown as THREE.Material;
  },
};

export async function webgpu(canvas: HTMLCanvasElement): Promise<Other & { name: string }> {
  const renderer = new WebGPURenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  await renderer.init();
  const real = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend === true;
  return {
    renderer, kit, name: real ? 'WebGPU' : 'WebGPU renderer, fallen back to WebGL 2',
    adopt(scene) {
      // This renderer cannot run hand-written GLSL, so the sky and the flame get stand-ins
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh, old = mesh.material as THREE.ShaderMaterial | undefined;
        if (!old || !old.isShaderMaterial) return;
        const m = new MeshBasicNodeMaterial({ side: old.side, depthWrite: false, fog: false });
        if (old.side === THREE.BackSide) m.colorNode = mix(color(SKY_LOW), color(SKY_TOP), smoothstep(0.02, 0.55, positionWorld.sub(cameraPosition).normalize().y));
        else { m.colorNode = uniform(new THREE.Color(0x9fd4ff)); m.transparent = true; m.opacity = 0.5; m.blending = THREE.AdditiveBlending; }
        mesh.material = m as unknown as THREE.Material;
      });
    },
  };
}
