// VISUAL_FX #10: cheap volumetric light. Additive light-shaft cards (procedural streaky gradient + noise) fanned
// from a source point toward a target, with a slow deterministic shimmer. NOINK, depthWrite off, low opacity so
// faces keep their contrast.
import * as THREE from "three";
import { ctex, rng } from "../paint";
import { NOINK } from "../ink";

const shaftTex = () => ctex("fxShaft", 128, 512, (g) => {
  const r = rng(7);
  const im = g.createImageData(128, 512);
  const streak = Array.from({ length: 128 }, (_, x) => 0.55 + 0.45 * Math.sin(x * 0.21 + r() * 6) * Math.sin(x * 0.07 + 1.3));
  for (let y = 0; y < 512; y++) for (let x = 0; x < 128; x++) {
    const u = (x - 63.5) / 64, v = y / 511;
    const edge = Math.max(0, 1 - u * u) ** 1.5, len = Math.min(1, v / 0.08) * (1 - v) ** 1.2;
    const a = edge * len * streak[x];
    const i = (y * 128 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

export class GodRays {
  group = new THREE.Group(); private cards: { m: THREE.Mesh; ph: number; base: number }[] = [];
  constructor(src: THREE.Vector3, dst: THREE.Vector3, opts: { n?: number; width?: number; color?: string; opacity?: number; spread?: number } = {}) {
    const n = opts.n ?? 5, w = opts.width ?? 1.2, spread = opts.spread ?? 0.5;
    const dir = dst.clone().sub(src), len = dir.length(); dir.normalize();
    for (let i = 0; i < n; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: shaftTex(), color: new THREE.Color(opts.color ?? "#fff1c8"), transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false });
      const geo = new THREE.PlaneGeometry(w * (0.6 + 0.5 * ((i * 37) % 10) / 10), len); geo.translate(0, -len / 2, 0);
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(src).add(new THREE.Vector3((i - (n - 1) / 2) * spread, 0, ((i * 53) % 7) * 0.08));
      const end = dst.clone().add(new THREE.Vector3((i - (n - 1) / 2) * spread * 1.8, 0, 0));
      const d = end.clone().sub(m.position).normalize();
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
      m.rotateY(((i * 29) % 10) / 10 * Math.PI);
      m.layers.set(NOINK); m.renderOrder = 4; m.frustumCulled = false;
      this.group.add(m); this.cards.push({ m, ph: i * 1.9, base: (opts.opacity ?? 0.16) * (0.7 + 0.3 * ((i * 17) % 5) / 5) });
    }
  }
  update(t: number, alpha: number) {
    this.group.visible = alpha > 0.001;
    for (const c of this.cards) (c.m.material as THREE.MeshBasicMaterial).opacity = c.base * alpha * (0.75 + 0.25 * Math.sin(t * 0.9 + c.ph));
  }
}
