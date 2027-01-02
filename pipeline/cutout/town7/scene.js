import { buildDesert, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
const INK = PALETTE.ink, RED = '#c81e1e', GOLD = '#ffe14a', GRN = '#2fd14a';
const at = (i) => (s) => wordAt(WORDS, s, i);
function town(opts = {}) { const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 3.4]], ...opts }); fitSun(d.sun, [0, 0], 12); return w; }
function sign(w, lines, pos, size = [1.5, 0.68], bg = '#fff6e0') { const p = makePoster({ lines, w: size[0], h: size[1], post: false, bg }); p.position.set(...pos); w.scene.add(p); return p; }
function move(w, A, B, tm = 0.7, dur = 1.1) { w.cameraFn = keyedCamera([{ t: 0, ...A }, { t: Math.max(0.45, tm), ...A, ease: 'linear' }, { t: Math.max(0.45, tm) + dur, ...B }], { drift: [0.03, 0, -0.05], wobble: 0.14 }); }
const pop = (p, t0) => (x) => { const k = Math.min(1, Math.max(0, (x - t0) / 0.25)); p.visible = x >= t0; p.scale.setScalar(Math.max(0.01, k) * (1 + 0.25 * Math.sin(k * Math.PI))); };
const hideAt = (p, t1) => (x) => { if (x >= t1) p.visible = false; };
const ramp = (t0, k = 1, d = 0.4) => (t) => k * Math.min(1, Math.max(0, (t - t0) / d));
const flat = (k) => () => k;
const PIP = { id: 'pip', body: '#2f6fe0', pattern: ['collar', 'buttons'], hair: 'tuft', turn: 0.3 };
const LILY = { id: 'lily', body: '#e85d9a', pattern: ['belt'], hair: 'curls', turn: 0.35 };
const BAKER = { id: 'baker', body: '#f4f1ea', pattern: ['buttons'], hat: 'cap', hatColor: '#ffffff', turn: 0.35 };
const MAYOR = { id: 'mayor', body: '#2b2d42', pattern: ['pinstripe', 'tie', 'collar'], tie: RED, hair: 'part', turn: 0.3 };
const GRAN = { id: 'gran', body: '#7a5aa8', pattern: ['stripes'], hair: 'curls', turn: 0.35 };
const T1 = { id: 't1', body: PALETTE.outfitTeal, pattern: ['tie', 'buttons'], tie: INK, hair: 'tuft', turn: 0.4 };
const T2 = { id: 't2', body: '#d0453a', pattern: ['vest'], hair: 'curls', turn: 0.4 };
const card = (w, cfg, pos, pose = 'stand', expr = 'neutral', name) => w.addCard(new Card(cfg, { pose, expr, name: name || cfg.id })).at(...pos);
const kid = (w, pos, pose = 'stand', expr = 'neutral', cfg = PIP) => { const c = card(w, cfg, pos, pose, expr); c.group.scale.setScalar(0.82); return c; };
const exportFilm = (SHOTS) => film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
const FULL = (list, o = {}) => frameShot(list, { size: 'full', fov: 66, ...o });
// green jealous hair: a bush of spheres behind the head top; level(t) 0..1 (or more = bigger)
function hair(c, level, big = 1) {
  const g = new THREE.Group(); const M = lambert(GRN), M2 = lambert('#1fa83a'); const pts = [[0, 0.12, 0.15], [-0.2, 0.05, 0.12], [0.2, 0.05, 0.12], [-0.1, 0.22, 0.11], [0.12, 0.24, 0.11], [-0.3, -0.06, 0.1], [0.3, -0.06, 0.1], [0, 0.34, 0.1]];
  pts.forEach(([x, y, r], i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), i % 3 ? M : M2); m.position.set(x, y, -0.04 - (i % 2) * 0.02); g.add(m); });
  g.position.set(0, 1.62, 0); c.group.add(g);
  c.w && 0; g.userData.level = level; g.userData.big = big; g.visible = false; HAIRS.push(g); return g;
}
let HAIRS = [];
function hairUpdate(w) { const list = HAIRS; HAIRS = []; w.onUpdate((t) => { for (const g of list) { const k = g.userData.level(t); g.visible = k > 0.01; const sc = Math.max(0.01, k) * (1 + 0.04 * Math.sin(t * 7)); g.scale.set(sc, sc * (k > 1.2 ? 1.25 : 1), sc); } }); }
function tree(w, pos, s = 1) { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.6, 10), lambert('#7a4a28')); tr.position.y = 0.8; g.add(tr);
  for (const [y, r] of [[1.7, 0.75], [2.3, 0.55]]) { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), lambert('#2e8a4a')); c.position.y = y; g.add(c); } g.scale.setScalar(s); g.position.set(...pos); w.scene.add(g); return g; }
function stump(w, pos) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.28, 12), lambert('#6b5a4a')); m.position.set(pos[0], 0.14, pos[2]); w.scene.add(m); return m; }
function grey(w, level) { const m = new THREE.MeshBasicMaterial({ color: '#7d8088', transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), m); o.renderOrder = 10; o.frustumCulled = false; w.scene.add(o);
  const f = new THREE.Vector3(); w.onUpdate((t) => { m.opacity = 0.45 * level(t); o.visible = m.opacity > 0.01; w.camera.getWorldDirection(f); o.position.copy(w.camera.position).addScaledVector(f, 0.3); o.quaternion.copy(w.camera.quaternion); }); }
function bike(w, pos) { const g = new THREE.Group(); const M = lambert('#e0352b'), K = lambert(INK);
  for (const x of [-0.42, 0.42]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 24), K); wh.position.set(x, 0.3, 0); g.add(wh); }
  const f1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8), M); f1.rotation.z = Math.PI / 2; f1.position.set(0, 0.55, 0); g.add(f1);
  const f2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), M); f2.position.set(-0.3, 0.55, 0); f2.rotation.z = 0.5; g.add(f2);
  const f3 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), M); f3.position.set(0.32, 0.6, 0); f3.rotation.z = -0.3; g.add(f3);
  const seat = new THREE.Mesh(roundedBox(0.22, 0.05, 0.1, 0.02), K); seat.position.set(-0.36, 0.8, 0); g.add(seat);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8), K); bar.rotation.x = Math.PI / 2; bar.position.set(0.4, 0.86, 0); g.add(bar);
  g.position.set(...pos); w.scene.add(g); return g; }
function shop(w, pos, s, label, col = '#f2b84a') { const g = new THREE.Group(); const b = new THREE.Mesh(roundedBox(1.0, 1.0, 0.8, 0.04), lambert(col)); b.position.y = 0.5; g.add(b);
  const r = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.5, 4), lambert('#c0392b')); r.rotation.y = Math.PI / 4; r.position.y = 1.25; g.add(r);
  const d = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.5), lambert('#6b4226')); d.position.set(0, 0.25, 0.41); g.add(d);
  const p = makePoster({ lines: [[label, INK, 90]], w: 0.8, h: 0.22, post: false, bg: '#fff6e0', key: 'shop' + label }); p.position.set(0, 0.78, 0.42); g.add(p);
  g.scale.setScalar(s); g.position.set(...pos); w.scene.add(g); return g; }
function topHat(c, h = 0.35, col = INK) { const g = new THREE.Group(); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 20), lambert(col)); g.add(br);
  const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, h, 20), lambert(col)); cr.position.y = h / 2; g.add(cr);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.06, 20), lambert(RED)); band.position.y = 0.05; g.add(band);
  g.position.set(0, 1.64, 0.02); c.group.add(g); return g; }
function present(w, pos, col, s = 1) { const g = new THREE.Group(); const b = new THREE.Mesh(roundedBox(0.34, 0.3, 0.3, 0.02), lambert(col)); b.position.y = 0.15; g.add(b);
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.31, 0.06), lambert(GOLD)); r1.position.y = 0.15; g.add(r1); const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.31, 0.32), lambert(GOLD)); r2.position.y = 0.15; g.add(r2);
  const bw = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 6, 12), lambert(GOLD)); bw.position.y = 0.33; g.add(bw); g.scale.setScalar(s); g.position.set(...pos); w.scene.add(g); return g; }
function dog(w, pos) { const g = new THREE.Group(); const O = '#b07a4a'; const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10).scale(1.5, 0.9, 0.9), lambert(O)); g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), lambert(O)); h.position.set(0.24, 0.12, 0.02); g.add(h);
  for (const z of [-0.07, 0.07]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6).scale(0.6, 1.4, 0.5), lambert('#6b4226')); e.position.set(0.22, 0.14, z); g.add(e); }
  const ey = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), lambert(INK)); ey.position.set(0.34, 0.16, 0.06); g.add(ey); const n = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), lambert(INK)); n.position.set(0.36, 0.1, 0.02); g.add(n);
  g.position.set(...pos); w.scene.add(g); return g; }
function fancyBed(w, pos) { const g = new THREE.Group(); const b = new THREE.Mesh(roundedBox(0.9, 0.18, 0.6, 0.08), lambert('#8a3ac8')); b.position.y = 0.09; g.add(b);
  const c = new THREE.Mesh(roundedBox(0.75, 0.1, 0.48, 0.05), lambert('#f7d1ff')); c.position.y = 0.2; g.add(c);
  const cr = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.12, 5), lambert(GOLD)); cr.position.set(0, 0.55, 0); g.add(cr); g.position.set(...pos); w.scene.add(g); return g; }
function birds(w, t0) { const K = lambert(INK); for (let i = 0; i < 4; i++) { const b = new THREE.Group(); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.04), K); m.position.x = s * 0.1; m.rotation.z = s * 0.4; b.add(m); }
  w.scene.add(b); w.onUpdate((t) => { const u = t - t0 - i * 0.2; b.visible = u > 0; b.position.set(-2 + u * 1.2 + (i % 2) * 0.5, 3.0 + i * 0.3 + 0.1 * Math.sin(u * 6), -1 - i * 0.3); b.children.forEach((m, k) => { m.rotation.z = (k ? 1 : -1) * 0.5 * Math.sin(t * 14 + i); }); }); } }

const SHOTS = onWords(WORDS, [
  // 0 rule
  { word: 0, build(s) { const w = town(); const p = kid(w, [0.0, 0, 0.6], 'point', 'smug'); const a = card(w, T1, [-0.85, 0, 0.1], 'hips', 'angry'); const b = card(w, GRAN, [0.85, 0, 0.0], 'stand', 'surprised');
    hair(a, flat(1)); hair(p, ramp(at(8)(s), 1, 0.5)); hairUpdate(w);
    const r = sign(w, [['JEALOUS?', RED, 100], ['= GREEN HAIR', INK, 76]], [0, 3.0, -0.4], [1.6, 0.66], GOLD); w.onUpdate(pop(r, 0.0)); b.swaps([{ t: at(10)(s), expr: 'stunned', pose: 'stunned' }]);
    move(w, FULL([p, a, b, [0, 3.35, -0.4]], { yaw: 0.15 }), FULL([p, a, b, [0, 3.35, -0.4]], { yaw: -0.08, fov: 58 }), 0.6, 1.4); return w; } },
  // 1 Lily's new bike
  { word: 12, build(s) { const w = town(); const l = kid(w, [-0.45, 0, 0.35], 'point', 'happy', LILY); bike(w, [0.45, 0, 0.1]); const p = kid(w, [1.3, 0, 0.4], 'stand', 'neutral');
    const r = sign(w, [['NEW BIKE!', RED, 100]], [0.2, 2.35, -0.5], [1.2, 0.44], GOLD); w.onUpdate(pop(r, at(15)(s)));
    move(w, FULL([l, p, [0.2, 2.6, -0.5]], { yaw: -0.12 }), FULL([l, p, [0.2, 2.6, -0.5]], { yaw: 0.08, fov: 58 }), 0.3, 0.8); return w; } },
  // 2 not really -> hair goes green
  { word: 18, build(s) { const w = town(); const p = kid(w, [0, 0, 0.3], 'cross', 'smug'); hair(p, ramp(at(23)(s), 1, 0.35)); hairUpdate(w); p.swaps([{ t: at(24)(s), pose: 'stunned', expr: 'surprised' }]);
    const r = sign(w, [['GREEN!', GRN, 130]], [0, 2.45, -0.6], [1.1, 0.5], '#fff6e0'); w.onUpdate(pop(r, at(25)(s)));
    w.scene.add(soundRings({ at: [0, 1.5, 0.2], t0: at(23)(s), t1: at(23)(s) + 0.9, every: 0.45, r0: 0.4, r1: 1.2, life: 0.5, color: GRN }));
    move(w, frameShot([p, [0, 2.75, -0.6]], { size: 'medium', yaw: -0.2 }), frameShot([p, [0, 2.75, -0.6]], { size: 'close', yaw: 0.05 }), 0.3, 1.0); return w; } },
  // 3 baker sees bigger bakery
  { word: 26, build(s) { const w = town(); const b = card(w, BAKER, [-0.55, 0, 0.5], 'point', 'neutral'); shop(w, [-0.6, 0, -1.0], 0.9, 'BAKERY'); shop(w, [0.9, 0, -1.6], 1.6, 'BAKERY 2', '#f7d36a');
    hair(b, ramp(at(32)(s), 1, 0.3)); hairUpdate(w); b.swaps([{ t: at(32)(s), pose: 'hips', expr: 'angry' }]);
    move(w, FULL([b, [1.7, 2.6, -1.6], [-1.2, 1.5, -1.0]], { yaw: 0.15, fov: 70 }), FULL([b, [1.7, 2.6, -1.6], [-1.2, 1.5, -1.0]], { yaw: -0.08, fov: 62 }), 0.4, 1.2); return w; } },
  // 4 mayor sees taller hat
  { word: 33, build(s) { const w = town(); const m = card(w, MAYOR, [-0.45, 0, 0.3], 'stand', 'neutral'); const a = card(w, T2, [0.5, 0, 0.1], 'hips', 'smug'); topHat(m, 0.3); topHat(a, 0.9, '#2b4fa0');
    hair(m, (t) => ramp(at(39)(s), 1.6, 0.4)(t)); hairUpdate(w); m.swaps([{ t: at(38)(s), pose: 'point', expr: 'surprised' }, { t: at(40)(s), pose: 'hips', expr: 'angry' }]);
    const r = sign(w, [['VERY GREEN', GRN, 90]], [0, 3.35, -0.6], [1.35, 0.42], '#fff6e0'); w.onUpdate(pop(r, at(40)(s)));
    move(w, FULL([m, a, [0, 3.55, -0.6], [0.5, 2.7, 0.1]], { yaw: -0.12 }), FULL([m, a, [0, 3.55, -0.6], [0.5, 2.7, 0.1]], { yaw: 0.08, fov: 60 }), 0.3, 1.0); return w; } },
  // 5 big hats
  { word: 41, build(s) { const w = town(); const cs = [card(w, T1, [-0.9, 0, 0.0], 'stand', 'smug'), card(w, GRAN, [0, 0, 0.25], 'wave', 'happy'), card(w, BAKER, [0.9, 0, 0.0], 'hips', 'smug')];
    topHat(cs[0], 0.7, '#2e7d4f'); topHat(cs[1], 1.0, '#7a5aa8'); topHat(cs[2], 0.8, '#d0453a');
    const r = sign(w, [['BIG HATS', INK, 100], ['ONLY!', RED, 100]], [0, 3.6, -0.8], [1.3, 0.62], GOLD); w.onUpdate(pop(r, at(45)(s)));
    move(w, FULL([...cs, [0, 3.95, -0.8], [0, 2.9, 0.25]], { yaw: 0.12, fov: 70 }), FULL([...cs, [0, 3.95, -0.8], [0, 2.9, 0.25]], { yaw: -0.1, fov: 64 }), 0.3, 1.2); return w; } },
  // 6 and me? no hat fits
  { word: 48, build(s) { const w = town(); const p = kid(w, [0, 0, 0.3], 'shrug', 'neutral'); hair(p, flat(1.5)); hairUpdate(w);
    const h = topHat(p, 0.3); const t0 = at(56)(s); w.onUpdate((t) => { if (t > t0) { const u = t - t0; h.position.set(0.5 * u, 2.05 + 1.2 * u - 2.6 * u * u, 0.1); h.rotation.z = -3 * u; } else h.position.set(0, 2.05, 0.1); h.visible = t < t0 + 1.2; });
    p.swaps([{ t: at(51)(s), expr: 'angry' }, { t: t0, expr: 'surprised' }]);
    const r = sign(w, [['NO HAT', INK, 100], ['FITS ME', RED, 96]], [0, 2.75, -0.7], [1.2, 0.62], GOLD); w.onUpdate(pop(r, at(57)(s)));
    move(w, frameShot([p, [0, 3.05, -0.7]], { size: 'medium', angle: 'low', yaw: -0.2 }), frameShot([p, [0, 3.05, -0.7]], { size: 'medium', angle: 'low', yaw: 0.05 }), 0.3, 1.0); return w; } },
  // 7 dog bed
  { word: 59, build(s) { const w = town(); const p = kid(w, [-0.55, 0, 0.35], 'point', 'neutral'); fancyBed(w, [0.5, 0, 0.1]); const d = dog(w, [0.5, 0.36, 0.1]); w.onUpdate((t) => { d.rotation.y = 0.2 * Math.sin(t * 2); });
    hair(p, (t) => 0.6 + ramp(at(67)(s), 0.8, 0.3)(t)); hairUpdate(w); p.swaps([{ t: at(67)(s), pose: 'hips', expr: 'angry' }]);
    const r = sign(w, [['GREEN', GRN, 110], ['AGAIN!', RED, 96]], [0.1, 2.45, -0.5], [1.15, 0.62], '#fff6e0'); w.onUpdate(pop(r, at(67)(s)));
    move(w, FULL([p, [1.0, 0.5, 0.1], [0.1, 2.8, -0.5]], { yaw: 0.15, fov: 64 }), FULL([p, [1.0, 0.5, 0.1], [0.1, 2.8, -0.5]], { yaw: -0.05, fov: 58 }), 0.3, 1.0); return w; } },
  // 8 park lost its trees
  { word: 69, build(s) { const w = town(); const a = card(w, T1, [-0.5, 0, 0.3], 'stunned', 'stunned'); const b = card(w, GRAN, [0.5, 0, 0.2], 'stunned', 'surprised');
    [[-1.4, -0.8], [1.3, -1.0], [-0.3, -1.8], [1.6, -2.4], [-1.7, -2.6]].forEach(([x, z]) => stump(w, [x, 0, z])); grey(w, ramp(at(74)(s), 1, 0.6));
    const r = sign(w, [['NO MORE', INK, 90], ['TREES!', RED, 110]], [0, 2.85, -0.7], [1.2, 0.62], GOLD); w.onUpdate(pop(r, at(74)(s)));
    move(w, FULL([a, b, [0, 3.2, -0.7], [1.6, 0.3, -2.4], [-1.7, 0.3, -2.6]], { yaw: -0.1, fov: 70 }), FULL([a, b, [0, 3.2, -0.7], [1.6, 0.3, -2.4], [-1.7, 0.3, -2.6]], { yaw: 0.1, fov: 62 }), 0.3, 1.4); return w; } },
  // 9 grey and sad
  { word: 78, build(s) { const w = town(); const cs = [card(w, BAKER, [-0.8, 0, 0.1], 'stand', 'neutral'), kid(w, [0, 0, 0.4], 'stand', 'neutral', LILY), card(w, T2, [0.8, 0, 0.1], 'stand', 'neutral')];
    [[-1.3, -1.0], [1.2, -1.3]].forEach(([x, z]) => stump(w, [x, 0, z])); grey(w, flat(0.8)); cs.forEach((c) => c.swaps([{ t: at(82)(s), expr: 'stunned' }]));
    move(w, FULL([...cs, [0, 2.6, 0]], { yaw: 0.1 }), FULL([...cs, [0, 2.6, 0]], { yaw: -0.08, fov: 58 }), 0.2, 1.0); return w; } },
  // 10 presents, all at once
  { word: 83, build(s) { const w = town(); const p = kid(w, [0, 0, 0.5], 'stand', 'neutral'); grey(w, flat(0.7));
    const P = [[-1.1, 0, 0.1, '#e0352b'], [1.1, 0, 0.0, '#2f6fe0'], [-0.6, 0, -0.6, '#8a3ac8'], [0.7, 0, -0.7, '#e89a2a'], [0, 0, -1.2, '#2e9a8a']].map(([x, y, z, c], i) => { const g = present(w, [x, y, z], c, 1.5); w.onUpdate(pop(g, at(89)(s) + i * 0.2)); return g; });
    hair(p, (t) => ramp(at(91)(s), 1.6, 1.4)(t)); hairUpdate(w); p.swaps([{ t: at(85)(s), pose: 'point', expr: 'surprised' }, { t: at(94)(s), pose: 'cheer', expr: 'angry' }]);
    const r = sign(w, [['ALL AT ONCE!', RED, 90]], [0, 2.9, -0.8], [1.4, 0.44], GOLD); w.onUpdate(pop(r, at(94)(s)));
    move(w, FULL([p, [1.4, 0.4, 0], [-1.4, 0.4, 0], [0, 3.1, -0.8]], { yaw: -0.12, fov: 70 }), FULL([p, [1.4, 0.4, 0], [-1.4, 0.4, 0], [0, 3.1, -0.8]], { yaw: 0.1, fov: 62 }), 0.3, 1.4); return w; } },
  // 11 hair grows tall and wide
  { word: 96, build(s) { const w = town(); const p = kid(w, [0, 0, 0.3], 'cheer', 'angry'); grey(w, flat(0.5)); hair(p, (t) => 1.6 + ramp(at(100)(s), 2.2, 1.6)(t)); hairUpdate(w);
    w.scene.add(soundRings({ at: [0, 2.2, 0.2], t0: at(98)(s), t1: at(104)(s), every: 0.5, r0: 0.6, r1: 2.0, life: 0.6, color: GRN }));
    move(w, FULL([p, [0, 4.2, 0], [1.3, 2.5, 0], [-1.3, 2.5, 0]], { yaw: 0.15, angle: 'low' }), FULL([p, [0, 4.4, 0], [1.4, 2.5, 0], [-1.4, 2.5, 0]], { yaw: -0.05, fov: 70, angle: 'low' }), 0.3, 1.2); return w; } },
  // 12 forest again
  { word: 104, build(s) { const w = town(); const p = kid(w, [0, 0, 0.6], 'cheer', 'happy'); hair(p, flat(1.8)); hairUpdate(w); const t0 = at(106)(s);
    [[-1.4, -0.7, 0.8], [1.4, -0.9, 0.9], [-0.5, -1.7, 1.0], [0.8, -2.2, 1.1], [-1.8, -2.6, 1.0], [1.9, -2.9, 1.2]].forEach(([x, z, sc], i) => { const g = tree(w, [x, 0, z], sc); w.onUpdate((t) => { const k = Math.min(1, Math.max(0, (t - t0 - i * 0.15) / 0.4)); g.visible = k > 0; g.scale.setScalar(Math.max(0.01, sc * k * (1 + 0.2 * Math.sin(k * Math.PI)))); }); });
    grey(w, (t) => 0.5 * (1 - ramp(t0, 1, 0.8)(t)));
    const r = sign(w, [['FOREST!', GRN, 120]], [0, 3.0, -0.6], [1.2, 0.46], '#fff6e0'); w.onUpdate(pop(r, at(110)(s)));
    move(w, FULL([p, [0, 3.3, -0.6], [1.6, 2.5, -0.9], [-1.6, 2.5, -0.7]], { yaw: -0.1, fov: 72 }), FULL([p, [0, 3.3, -0.6], [1.6, 2.5, -0.9], [-1.6, 2.5, -0.7]], { yaw: 0.1, fov: 64 }), 0.3, 1.6); return w; } },
  // 13 birds + mayor climbs a tree
  { word: 112, build(s) { const w = town(); tree(w, [0.5, 0, -0.4], 1.2); tree(w, [-1.4, 0, -1.2], 1.0); const m = card(w, MAYOR, [0.85, 0.95, 0.65], 'cheer', 'happy'); m.group.scale.setScalar(0.8); const l = kid(w, [-0.6, 0, 0.5], 'point', 'happy', LILY);
    birds(w, 0.1); m.group.visible = false; const t0 = at(117)(s); w.onUpdate((t) => { m.group.visible = t > t0; });
    move(w, FULL([l, m, [0.5, 3.4, -0.4], [-1.2, 2.8, -1.2]], { yaw: 0.12, fov: 70 }), FULL([l, m, [0.5, 3.4, -0.4], [-1.2, 2.8, -1.2]], { yaw: -0.08, fov: 62 }), 0.3, 1.4); return w; } },
  // 14 Lily: I wish I had hair like that
  { word: 122, build(s) { const w = town(); const l = kid(w, [-0.4, 0, 0.4], 'point', 'happy', LILY); const p = kid(w, [0.45, 0, 0.3], 'hips', 'smug'); hair(p, flat(1.6)); hairUpdate(w); tree(w, [1.5, 0, -1.2]); tree(w, [-1.5, 0, -1.4]);
    move(w, frameShot([l, p, [0.45, 2.3, 0.3]], { size: 'medium', yaw: -0.15 }), frameShot([l, p, [0.45, 2.3, 0.3]], { size: 'medium', yaw: 0.05 }), 0.3, 0.8); return w; } },
  // 15 hers turned green too
  { word: 129, build(s) { const w = town(); const l = kid(w, [-0.4, 0, 0.4], 'stand', 'happy', LILY); const p = kid(w, [0.45, 0, 0.3], 'shrug', 'smug'); hair(p, flat(1.6)); hair(l, ramp(at(131)(s), 1.3, 0.4)); hairUpdate(w); tree(w, [1.5, 0, -1.2]);
    l.swaps([{ t: at(132)(s), pose: 'stunned', expr: 'surprised' }]);
    const r = sign(w, [['GREEN', GRN, 110], ['TOO!', RED, 110]], [0, 2.95, -0.6], [1.1, 0.62], '#fff6e0'); w.onUpdate(pop(r, at(132)(s)));
    move(w, FULL([l, p, [0, 3.25, -0.6]], { yaw: 0.12 }), FULL([l, p, [0, 3.25, -0.6]], { yaw: -0.06, fov: 58 }), 0.3, 0.9); return w; } },
  // 16 CTA
  { word: 134, build(s) { const w = town(); const p = kid(w, [-0.4, 0, 0.4], 'point', 'happy'); const l = kid(w, [0.45, 0, 0.2], 'wave', 'happy', LILY); hair(p, flat(1.2)); hair(l, flat(1.0)); hairUpdate(w); tree(w, [1.6, 0, -1.4]); tree(w, [-1.6, 0, -1.6]);
    sign(w, [['WHAT MAKES', INK, 80], ['YOU GREEN?', GRN, 96]], [0, 3.05, -0.4], [1.5, 0.66], GOLD); const f = sign(w, [['FOLLOW FOR', INK, 64], ['THE NEXT TOWN', RED, 64]], [0, 2.35, -0.4], [1.4, 0.6]); w.onUpdate(pop(f, at(143)(s)));
    move(w, FULL([p, l, [0, 3.4, -0.4]], { yaw: 0.12, fov: 70 }), FULL([p, l, [0, 3.4, -0.4]], { yaw: -0.1, fov: 62 }), 0.5, 1.6); return w; } },
]);
export default exportFilm(SHOTS);
