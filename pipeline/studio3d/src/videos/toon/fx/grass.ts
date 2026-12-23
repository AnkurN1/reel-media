// VISUAL_FX #2: alpha masking. Procedural grass-blade / leaf cards cut out with alphaTest (no blending, no sorting),
// planted as crossed pairs in seeded tufts with a deterministic wind sway.
import * as THREE from "three";
import { ctex, rng } from "../paint";
import { NOINK } from "../ink";

const bladeTex = (key: string, cols: string[]) => ctex("fxBlades" + key, 256, 256, (g) => {
  const r = rng(11);
  g.clearRect(0, 0, 256, 256);
  for (let k = 0; k < 26; k++) {
    const x = 20 + r() * 216, h = 120 + r() * 130, lean = (r() - 0.5) * 70, w = 7 + r() * 8;
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.beginPath(); g.moveTo(x - w, 256); g.quadraticCurveTo(x + lean * 0.3, 256 - h * 0.6, x + lean, 256 - h); g.quadraticCurveTo(x + lean * 0.3 + w * 0.4, 256 - h * 0.55, x + w, 256); g.fill();
  }
  g.strokeStyle = "rgba(30,40,20,0.35)"; g.lineWidth = 2;
});
export class Tufts {
  group = new THREE.Group(); private items: { m: THREE.Object3D; ph: number }[] = [];
  constructor(seed: number, spots: [number, number, number][], cols = ["#5fae4a", "#4a9a3d", "#77c457", "#3f8a37"]) {
    const r = rng(seed);
    const mat = new THREE.MeshLambertMaterial({ map: bladeTex(cols.join(""), cols), alphaTest: 0.5, side: THREE.DoubleSide, transparent: false });
    for (const [x, z, h] of spots) {
      const g = new THREE.Group();
      for (let k = 0; k < 2; k++) {
        const geo = new THREE.PlaneGeometry(h * 1.3, h); geo.translate(0, h / 2, 0);
        const m = new THREE.Mesh(geo, mat); m.rotation.y = k * Math.PI / 2 + r() * 0.6; g.add(m);
      }
      g.position.set(x, 0, z); g.layers.set(NOINK); g.children.forEach((c) => c.layers.set(NOINK));
      this.group.add(g); this.items.push({ m: g, ph: r() * 6 });
    }
  }
  update(t: number) { for (const it of this.items) it.m.rotation.z = 0.06 * Math.sin(t * 1.6 + it.ph); }
}
