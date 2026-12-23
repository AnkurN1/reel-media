// VISUAL_FX #1: emissive + bloom. A festive string of bulbs (MeshBasic colours > 1, toneMapped off) so the existing
// bloom pass (threshold 1.0) makes them glow; a slow chase twinkle, deterministic per frame.
import * as THREE from "three";
import { NOINK } from "../ink";

const COLS = ["#ff4a4a", "#ffd34a", "#4ad1ff", "#7dff6a", "#ff8af0"];
export class Festoon {
  group = new THREE.Group(); private bulbs: { m: THREE.Mesh; c: THREE.Color; i: number }[] = [];
  constructor(a: THREE.Vector3, b: THREE.Vector3, n = 14, sag = 0.35, r = 0.035) {
    const geo = new THREE.SphereGeometry(r, 10, 8);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(a.clone().lerp(b, u).add(new THREE.Vector3(0, -sag * 4 * u * (1 - u), 0))); }
    const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#2c2733" }));
    this.group.add(wire);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, p = a.clone().lerp(b, u).add(new THREE.Vector3(0, -sag * 4 * u * (1 - u) - r * 1.4, 0));
      const c = new THREE.Color(COLS[i % COLS.length]);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c.clone(), toneMapped: false, fog: false }));
      m.position.copy(p); m.layers.set(NOINK); this.group.add(m); this.bulbs.push({ m, c, i });
    }
  }
  update(t: number, boost = 1) {
    for (const b of this.bulbs) {
      const k = (2.2 + 1.2 * Math.max(0, Math.sin(t * 3 - b.i * 0.9))) * boost;
      (b.m.material as THREE.MeshBasicMaterial).color.copy(b.c).multiplyScalar(k);
    }
  }
}
