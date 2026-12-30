// Faint tyre marks at top speed on nitro, and at no other time. A fixed number of marks is reused, oldest first.

import * as THREE from 'three';
import type { Chair } from '../sim/chair';
import { TUNING } from '../config/tuning';

const COUNT = 320;
const FAST = TUNING.speed.nitro * TUNING.nitro.marksFrom;

export class SkidMarks {
  readonly mesh: THREE.InstancedMesh;
  private next = 0;
  private lx = 0; private lz = 0;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor() {
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x1b1b1d, transparent: true, opacity: 0.28, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), COUNT);
    this.m.makeScale(0, 0, 0);
    for (let i = 0; i < COUNT; i++) this.mesh.setMatrixAt(i, this.m);
    this.mesh.frustumCulled = false;
  }

  update(chair: Chair) {
    const d = Math.hypot(chair.x - this.lx, chair.z - this.lz);
    if (d < 0.18) return;
    if (chair.nitro && d < 1 && Math.hypot(chair.vx, chair.vz) >= FAST) {
      const way = Math.atan2(chair.x - this.lx, -(chair.z - this.lz));
      const cos = Math.cos(chair.heading), sin = Math.sin(chair.heading);
      this.q.setFromAxisAngle(this.up, -way);
      this.s.set(1, 1, d * 1.05);
      for (const r of [-0.275, 0.275]) {
        this.p.set((chair.x + this.lx) / 2 + cos * r, chair.ground + 0.007, (chair.z + this.lz) / 2 + sin * r);
        this.mesh.setMatrixAt(this.next, this.m.compose(this.p, this.q, this.s));
        this.next = (this.next + 1) % COUNT;
      }
      this.mesh.instanceMatrix.needsUpdate = true;
    }
    this.lx = chair.x; this.lz = chair.z;
  }
}
