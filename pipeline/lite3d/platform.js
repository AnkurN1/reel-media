// platform.js: a steel gas platform on four legs in the open sea (our own design). Same shape of answer as island(): { group, lens, lamp }.
import { THREE, V } from 'lite/engine.js';

export function island(stage) {
  const all = new THREE.Group(),
    add = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; all.add(o); return o; },
    paint = (color, more = {}) => stage.weather(new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.35, ...more }), { size: 1.4, bump: 0.6, mix: 0.7 });
  const steel = paint('#6f6a62'), rust = paint('#7a4a2e', { roughness: 0.8 }), yellow = paint('#c9a23a'), white = paint('#d8d4ca'), red = paint('#a8302a');
  // four legs, wet and rusty near the sea
  for (const [x, z] of [[-11, -9], [11, -9], [-11, 9], [11, 9]]) {
    add(new THREE.CylinderGeometry(1.6, 1.9, 34, 24), steel, x, 5, z);
    add(new THREE.CylinderGeometry(1.95, 1.95, 7, 24), rust, x, -1, z);
  }
  // cross braces
  const brace = (a, b, r = 0.45) => { const d = b.clone().sub(a), m = add(new THREE.CylinderGeometry(r, r, d.length(), 10), steel); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  for (const y of [4, 13]) {
    brace(V(-11, y, -9), V(11, y + 7, -9)); brace(V(11, y, -9), V(-11, y + 7, -9));
    brace(V(-11, y, 9), V(11, y + 7, 9)); brace(V(-11, y, -9), V(-11, y + 7, 9)); brace(V(11, y, -9), V(11, y + 7, 9));
  }
  // decks and modules
  add(new THREE.BoxGeometry(30, 2.2, 24), yellow, 0, 22.5, 0);
  add(new THREE.BoxGeometry(28, 5, 20), white, 0, 26, 0);
  add(new THREE.BoxGeometry(14, 6, 10), steel, -5, 31.5, -3);
  add(new THREE.BoxGeometry(9, 4, 8), red, 8, 30.5, 4);
  // helideck on the side
  add(new THREE.CylinderGeometry(7, 7, 0.6, 32), white, 15, 30, -6);
  // derrick: a lattice tower
  const H0 = 29, H1 = 46;
  for (const [x, z] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) brace(V(-4 + x * 1.0, H0, 2 + z * 1.0), V(-4 + x * 0.35, H1, 2 + z * 0.35), 0.25);
  for (let y = H0 + 2; y < H1; y += 3) { const k = (y - H0) / (H1 - H0), w = 2.5 * (1 - 0.65 * k); brace(V(-4 - w, y, 2 - w), V(-4 + w, y + 2, 2 + w), 0.12); brace(V(-4 + w, y, 2 - w), V(-4 - w, y + 2, 2 + w), 0.12); }
  // crane boom
  brace(V(-12, 30, 8), V(-26, 42, 14), 0.5);
  // flare boom with a small flame-coloured tip
  brace(V(12, 27, 8), V(30, 36, 16), 0.6);
  const lens = add(new THREE.SphereGeometry(0.9, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.7, 0.35) }), -4, H1 + 0.6, 2);
  lens.castShadow = false;
  // little windows
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.9) });
  for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(1.2, 0.8, 0.1), glow, -11 + i * 2.8, 26.5, -10.06).castShadow = false;
  stage.scene.add(all);
  return { group: all, lens, lamp: V(-4, H1 + 0.6, 2) };
}
