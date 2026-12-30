// Renderer, light and sky.

import * as THREE from 'three';
import { ChairModel } from './chairModel';
import { ChaseCamera } from './chaseCamera';
import { DonutFx } from './donutFx';
import { SkidMarks } from './skidMarks';
import type { Look, Place } from '../world/place';
import { SKY_LOW, skyMaterial } from './haze';
import { webglKit, type Kit } from './kit';
import { LEVELS, Quality } from './quality';

/** The other renderer, for comparing them. See webgpu.ts. */
export interface Other { renderer: unknown; kit: Kit; adopt(scene: THREE.Scene): void }

export class GameScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly chair = new ChairModel();
  readonly chase = new ChaseCamera();
  readonly skids = new SkidMarks();
  readonly fx = new DonutFx();
  readonly quality = new Quality();
  private sun = new THREE.DirectionalLight(0xfff1d8, 2.5);

  constructor(canvas: HTMLCanvasElement, place: Place, look: Look, other?: Other) {
    this.renderer = (other?.renderer as THREE.WebGLRenderer | undefined) ?? new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.scene.background = new THREE.Color(SKY_LOW);
    this.scene.fog = new THREE.Fog(SKY_LOW, ...place.haze);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), skyMaterial());
    sky.onBeforeRender = (_r, _s, camera) => { sky.position.copy(camera.position); sky.updateMatrixWorld(); };
    sky.frustumCulled = false;
    this.scene.add(sky, new THREE.HemisphereLight(0xdcebf5, 0xa39a88, 1.75));

    // Live shadows cover only a small area that follows the chair
    const s = this.sun.shadow;
    this.sun.castShadow = true;
    s.mapSize.set(2048, 2048);
    s.camera.left = s.camera.bottom = -18; s.camera.right = s.camera.top = 18;
    s.camera.near = 1; s.camera.far = 90;
    s.bias = -0.0004; s.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target, place.build(other?.kit ?? webglKit, look), this.chair.group, this.skids.mesh, this.fx.marks, this.fx.smoke, this.chase.camera);
    other?.adopt(this.scene);
    this.resize();
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2) * LEVELS[this.quality.level]!);
    this.renderer.setSize(w, h, false);
    this.chase.camera.aspect = w / h;
    this.chase.camera.updateProjectionMatrix();
  }

  /** Tell it how long each frame took. It lowers the picture's resolution if the frame rate drops. */
  adapt(ms: number) { if (this.quality.add(ms)) this.resize(); }

  /** Build every material before the ride, and draw with all of them, so nothing stutters on first sight. */
  async warmUp() {
    this.chair.group.traverse((o) => { o.visible = true; });
    await this.renderer.compileAsync(this.scene, this.chase.camera);
    const p = this.chair.group.position;
    this.render(p.x, p.y, p.z);
    // Once more without the rocket's light. Every material needs a version for both, and shadows are one picture behind
    this.chair.nozzles.visible = false;
    for (let i = 0; i < 2; i++) this.render(p.x, p.y, p.z);
    const specks = this.scene.getObjectByName('specks');
    if (specks) specks.visible = false;
  }

  render(x: number, y: number, z: number, camera = this.chase.camera) {
    // Move the shadow area in whole texels, or its edges crawl
    const step = 36 / 2048 * 8;
    const sx = Math.round(x / step) * step, sz = Math.round(z / step) * step;
    this.sun.target.position.set(sx, y, sz);
    this.sun.position.set(sx - 22, y + 38, sz - 16);
    this.renderer.render(this.scene, camera);
  }
}
