// VISUAL_FX #9: flow-map particle system. CPU particles advected by a seeded, divergence-free (curl) noise field,
// drawn as additive soft sprites (THREE.Points). Deterministic per frame: each particle is re-integrated from its
// spawn time, so frames can be rendered out of order.
import * as THREE from "three";
import { ctex } from "../paint";
import { NOINK } from "../ink";

const soft = () => ctex("fxSoftDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.65)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
const hash = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

export type FlowOpts = {
  seed: number; n: number; box: [number, number, number, number, number, number]; // x0,x1,y0,y1,z0,z1 spawn volume
  life: number; speed: number; drift: [number, number, number]; size: number; color: string; glow: number;
};
export class Flow {
  pts: THREE.Points; private pos: Float32Array; private col: Float32Array; private base = new THREE.Color();
  constructor(public o: FlowOpts) {
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(o.n * 3); this.col = new Float32Array(o.n * 3);
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(this.col, 3));
    const m = new THREE.PointsMaterial({ size: o.size, map: soft(), vertexColors: true, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false, toneMapped: false });
    this.pts = new THREE.Points(g, m); this.pts.frustumCulled = false; this.pts.layers.set(NOINK); this.pts.renderOrder = 6;
    this.base.set(o.color);
  }
  /** curl of the potential P = (sin(ky), sin(kz), sin(kx)) (+ time phase): divergence-free swirl */
  private vel(x: number, y: number, z: number, t: number, out: number[]) {
    const s = this.o.seed, k = 0.9;
    out[0] = -k * Math.cos(k * z + 0.7 * t + 2 * s);
    out[1] = -k * Math.cos(k * x + 0.9 * t + 3 * s);
    out[2] = -k * Math.cos(k * y + 1.3 * t + s);
  }
  update(t: number, alpha = 1) {
    const o = this.o, v = [0, 0, 0], [x0, x1, y0, y1, z0, z1] = o.box, dt = 1 / 10;
    for (let i = 0; i < o.n; i++) {
      const ph = hash(i, o.seed) * o.life, age = ((t + ph) % o.life + o.life) % o.life, born = t - age;
      let x = x0 + (x1 - x0) * hash(i, o.seed + 1), y = y0 + (y1 - y0) * hash(i, o.seed + 2), z = z0 + (z1 - z0) * hash(i, o.seed + 3);
      const steps = Math.floor(age / dt);
      for (let k = 0; k < steps; k++) {
        this.vel(x, y, z, born + k * dt, v);
        x += (v[0] * o.speed + o.drift[0]) * dt; y += (v[1] * o.speed + o.drift[1]) * dt; z += (v[2] * o.speed + o.drift[2]) * dt;
      }
      const rem = age - steps * dt; this.vel(x, y, z, t, v);
      x += (v[0] * o.speed + o.drift[0]) * rem; y += (v[1] * o.speed + o.drift[1]) * rem; z += (v[2] * o.speed + o.drift[2]) * rem;
      this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
      const u = age / o.life, fade = Math.min(1, u / 0.15, (1 - u) / 0.25) * alpha;
      const tw = 0.7 + 0.3 * Math.sin(t * 6 + i * 1.7);
      const g = o.glow * fade * tw;
      this.col[i * 3] = this.base.r * g; this.col[i * 3 + 1] = this.base.g * g; this.col[i * 3 + 2] = this.base.b * g;
    }
    (this.pts.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.pts.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
    this.pts.visible = alpha > 0.001;
  }
}
