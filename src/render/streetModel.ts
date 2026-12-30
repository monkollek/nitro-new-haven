// Draws the street, tile by tile as they arrive. A near tile has up to five kinds of ground and one mesh for
// everything upright. A far tile is one mesh. Trees from every tile share a few instanced meshes.

import * as THREE from 'three';
import type { StreetWorld } from '../sim/streetWorld';
import { FAR, NEAR, type Level } from '../world/streamer';
import type { Look } from '../world/place';
import type { Tile, TileMesh } from '../world/tile';
import type { Kit } from './kit';
import { frontMaterial } from './fronts';
import { Trees, type Tree } from './trees';
import type { Wear } from './wear';
import { wallPhotos } from './textures';

function geometry(m: TileMesh): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  const shorts = new THREE.InterleavedBuffer(new Int16Array(m.vertices.buffer), m.stride / 2);
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(shorts, 3, 0));
  if (m.stride >= 16) {
    const bytes = new THREE.InterleavedBuffer(m.vertices, m.stride);
    g.setAttribute('color', new THREE.InterleavedBufferAttribute(bytes, 3, 8, true));
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(m.vertices.buffer), m.stride), 3, 12, true));
  }
  if (m.stride === 20) { // walls with windows: where each corner is on its wall. See scripts/build-tiles.mjs
    const bytes = new THREE.InterleavedBuffer(m.vertices, m.stride);
    for (const [name, from, at] of [['along', shorts, 3], ['up', shorts, 8], ['style', bytes, 11], ['seed', bytes, 15], ['floors', bytes, 18]] as const) g.setAttribute(name, new THREE.InterleavedBufferAttribute(from, 1, at));
  }
  g.setIndex(new THREE.BufferAttribute(m.index, 1));
  return g;
}

/** Plain ground a little lower down, out to the haze, so the street does not float in the sky. */
function beyond(world: StreetWorld, [x0, z0, cell, cols, rows]: [number, number, number, number, number], color: number): THREE.Mesh {
  const line = (a: number, n: number) => { const v = [a - 500]; for (let i = 0; i < n; i += 4) v.push(a + i * cell); v.push(a + (n - 1) * cell, a + (n - 1) * cell + 500); return v; };
  const xs = line(x0, cols), zs = line(z0, rows), p: number[] = [], index: number[] = [];
  // The lowest ground within one coarse step, so this plain ground can never poke up through a dip in the street
  const lowest = (x: number, z: number) => { let h = Infinity; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) h = Math.min(h, world.terrainAt(x + i * cell, z + j * cell)); return h; };
  for (const z of zs) for (const x of xs) p.push(x, lowest(x, z) - 0.4, z);
  for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < xs.length; i++) { const a = j * xs.length + i, b = a + xs.length; index.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(index); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color }));
}

export class StreetModel {
  readonly group = new THREE.Group();
  private materials: Record<string, THREE.Material>;
  private trees: Trees;
  private lists: [Map<Tile, Tree[]>, Map<Tile, Tree[]>] = [new Map(), new Map()];

  constructor(private step: number, world: StreetWorld, grid: [number, number, number, number, number], turn: number, mostTrees: number, kit: Kit, { leafy, fronts }: Look, private wear?: Wear) {
    const solid = kit.solid();
    const paint = (color: number) => new THREE.MeshLambertMaterial({ color, flatShading: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    this.materials = { solid, far: solid, front: fronts ? frontMaterial(wallPhotos()) : solid, paint: paint(0xeceae2), yellow: paint(0xd9a92e), green: paint(0x4f9a63), blue: paint(0x2a62a8) };
    for (const k of ['asphalt', 'concrete', 'grass', 'ramp'] as const) this.materials[k] = wear && k !== 'grass' ? wear.surface(k) : kit.ground(k, turn);
    if (wear) { this.materials.far = kit.solid(); for (const k of ['solid', 'far', 'paint', 'yellow', 'grass']) wear.dress(k, this.materials[k]!); this.group.add(wear.group); }
    this.trees = new Trees(mostTrees, leafy);
    // One speck of every material, so all of them are ready before the ride. Hidden after that: see GameScene.warmUp.
    const specks = new THREE.Group();
    specks.name = 'specks';
    for (const [name, m] of Object.entries(this.materials)) {
      if (name === 'far' && m === solid) continue;
      const stride = name === 'front' ? 20 : name === 'solid' || name === 'far' ? 16 : 8, mesh = new THREE.Mesh(geometry({ name, count: 3, stride, vertices: new Uint8Array(3 * stride), index: new Uint16Array([0, 1, 2]) }), m);
      mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = name === 'solid' || name === 'front';
      specks.add(mesh);
    }
    this.group.add(beyond(world, grid, wear ? 0x7a7a78 : 0x9a9c94), this.trees.group, specks);
    this.group.matrixAutoUpdate = false;
  }

  add(tile: Tile, level: Level) {
    const meshes = tile.meshes.map((m) => {
      const mesh = new THREE.Mesh(geometry(m), this.materials[m.name]);
      mesh.scale.setScalar(this.step); mesh.position.set(tile.x, 0, tile.z);
      mesh.updateMatrix(); mesh.matrixAutoUpdate = false;
      mesh.receiveShadow = level === NEAR; mesh.castShadow = m.name === 'solid' || (m.name === 'front' && level === NEAR);
      this.group.add(mesh);
      return mesh;
    });
    const list = this.lists[level], refill = () => this.trees.fill(this.lists[NEAR].values(), this.lists[FAR].values());
    const show = (on: boolean) => {
      for (const m of meshes) m.visible = on;
      if (tile.trees.length && list.has(tile) !== on) { if (on) list.set(tile, tile.trees); else list.delete(tile); refill(); }
    };
    show(true);
    if (level === NEAR) this.wear?.add(tile.x, tile.z);
    return {
      show,
      remove: () => { show(false); if (level === NEAR) this.wear?.drop(tile.x, tile.z); for (const m of meshes) { this.group.remove(m); m.geometry.dispose(); } }, // frees the graphics memory
    };
  }
}
