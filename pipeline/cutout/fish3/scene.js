import { buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
const INK = PALETTE.ink, RED = '#c81e1e', GOLD = '#ffe14a';
const at = (i) => (s) => wordAt(WORDS, s, i);
function room() { const w = new World({ grade: 'interior' }); buildRoom(w, { poolAt: [-1.6, -0.6] }); w.scene.add(new THREE.HemisphereLight('#fff4ea', '#8a5a50', 1.0)); return w; }
function desert(opts = {}) { const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 2.8]], ...opts }); fitSun(d.sun, [0, 0], 12); return w; }
function sign(w, lines, pos, size = [1.5, 0.68], bg = '#fff6e0') { const p = makePoster({ lines, w: size[0], h: size[1], post: false, bg }); p.position.set(...pos); w.scene.add(p); return p; }
function move(w, A, B, tm = 0.7, dur = 1.1) { w.cameraFn = keyedCamera([{ t: 0, ...A }, { t: Math.max(0.45, tm), ...A, ease: 'linear' }, { t: Math.max(0.45, tm) + dur, ...B }], { drift: [0.03, 0, -0.05], wobble: 0.14 }); }
const HERO = { id: 'hero', body: '#2f6fe0', pattern: ['collar', 'buttons'], hair: 'tuft', turn: 0.3 };
const PAL = { id: 'pal', body: PALETTE.outfitOrange, pattern: ['vest'], hat: 'cap', hatColor: PALETTE.hatRed, turn: 0.4 };
const card = (w, cfg, pos, pose = 'stand', expr = 'neutral') => w.addCard(new Card(cfg, { pose, expr, name: cfg.id })).at(...pos);
const exportFilm = (SHOTS) => film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
const pop = (p, t0) => (x) => { const k = Math.min(1, Math.max(0, (x - t0) / 0.25)); p.visible = x >= t0; const e = 1 + 0.25 * Math.sin(k * Math.PI); p.scale.setScalar(Math.max(0.01, k) * e); };
function fish(w, pos, color = '#f08a2a', s = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), lambert(color)); body.scale.set(1.5, 0.75, 0.45); g.add(body);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.22, 3), lambert(color)); tail.rotation.z = -Math.PI / 2; tail.position.x = -0.36; tail.scale.z = 0.3; g.add(tail);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 3), lambert(color)); fin.position.set(0, 0.16, 0); fin.scale.z = 0.3; g.add(fin);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), lambert('#ffffff')); eye.position.set(0.17, 0.04, 0.08); g.add(eye);
  const pu = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), lambert('#1d1f26')); pu.position.set(0.19, 0.04, 0.105); g.add(pu);
  g.scale.setScalar(s); g.position.set(...pos); w.scene.add(g); return g;
}
const FC = ['#f08a2a', '#3a9be0', '#e0c23a'];
function bucket(w, pos) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.45, 20, 1, true), lambert('#8a97a8', { side: THREE.DoubleSide })); b.position.set(pos[0], 0.225, pos[2]); w.scene.add(b); return b; }
const bob = (f, y0, i) => (x) => { f.position.y = y0 + 0.05 * Math.sin(x * 5 + i * 2); f.rotation.z = 0.15 * Math.sin(x * 3 + i); };
function podium(w) {
  const g = new THREE.Group(); const H = { 1: 0.9, 2: 0.62, 3: 0.42 }; const X = { 1: 0, 2: -0.85, 3: 0.85 }; const C = { 1: '#f2c230', 2: '#c9d2dc', 3: '#d08a4a' };
  for (const n of [1, 2, 3]) {
    const b = new THREE.Mesh(roundedBox(0.8, H[n], 0.7, 0.05), lambert(C[n])); b.position.set(X[n], H[n] / 2, 0); g.add(b);
    const num = makePoster({ lines: [[String(n), INK, 220]], w: 0.42, h: 0.38, post: false, bg: '#fff6e0', key: 'pod' + n }); num.position.set(X[n], H[n] / 2, 0.36); g.add(num);
    const q = makePoster({ lines: [['?', RED, 260]], w: 0.42, h: 0.48, post: false, bg: '#fff6e0', key: 'podq' }); q.position.set(X[n], H[n] + 0.55, 0); g.add(q); g.userData['q' + n] = q;
  }
  return g;
}
const SHOTS = onWords(WORDS, [
  { word: 0, build(s) { const w = desert(); const h = card(w, HERO, [-0.5, 0, 0.3], 'shrug', 'surprised');
    FC.forEach((c, i) => { const f = fish(w, [0.45 + i * 0.35, 1.0 + i * 0.25, 0.1], c, 0.9); w.onUpdate(bob(f, 1.0 + i * 0.25, i)); });
    const a = sign(w, [['CAN YOU SOLVE', INK, 80], ['THIS IN 10 SEC?', RED, 74]], [0.25, 2.7, -0.2], [1.35, 0.64], GOLD);
    w.onUpdate(pop(a, 0.05)); h.swaps([{ t: at(5)(s), expr: 'smug', pose: 'point' }]);
    move(w, frameShot([h, [1.3, 3.0, 0], [-1.0, 2.9, 0]], { size: 'full', yaw: 0.16, fov: 70 }), frameShot([h, [1.3, 3.0, 0], [-1.0, 2.9, 0]], { size: 'full', yaw: -0.06, fov: 60 }), 0.4, 0.9); return w; } },
  { word: 7, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [-0.45, 0, 0.3], 'wave', 'happy'); const p = card(w, PAL, [0.45, 0, 0.2], 'thumb', 'happy');
    const a = sign(w, [['2 FATHERS', INK, 100]], [0, 3.0, -0.4], [1.4, 0.5]); const b = sign(w, [['+ 2 SONS', RED, 100]], [0, 2.42, -0.4], [1.4, 0.5], GOLD);
    w.onUpdate(pop(a, at(8)(s) - 0.1)); w.onUpdate(pop(b, at(10)(s))); const f = sign(w, [['GONE FISHING', INK, 60]], [0, 1.9, -0.6], [1.1, 0.34]); w.onUpdate(pop(f, at(12)(s)));
    move(w, frameShot([h, p, [0, 3.3, -0.4]], { size: 'full', yaw: -0.12, fov: 72 }), frameShot([h, p, [0, 3.3, -0.4]], { size: 'full', yaw: 0.1, fov: 64 }), 0.3, 1.2); return w; } },
  { word: 14, build(s) { const w = desert(); const h = card(w, HERO, [-0.6, 0, 0.3], 'point', 'happy'); bucket(w, [0.55, 0, 0.1]);
    const a = sign(w, [['EXACTLY 3 FISH', INK, 84]], [0.3, 2.95, -0.4], [1.4, 0.44]);
    FC.forEach((c, i) => { const f = fish(w, [0.1 + i * 0.5, 1.5 + (i % 2) * 0.25, 0.1], c, 0.7); w.onUpdate(pop(f, at(17)(s) + i * 0.2)); w.onUpdate(((ff, k) => (x) => { if (x > at(17)(s) + k * 0.2 + 0.25) ff.position.y = 1.6 + 0.05 * Math.sin(x * 5 + k); })(f, i)); });
    const b = sign(w, [['EACH GETS', INK, 74], ['1 WHOLE FISH', RED, 80]], [0.3, 2.3, -0.4], [1.4, 0.62], GOLD); w.onUpdate(pop(b, at(20)(s)));
    h.swaps([{ t: at(20)(s), pose: 'raise', expr: 'smug' }]);
    move(w, frameShot([h, [1.2, 3.1, -0.4], [-1.1, 2.9, 0], [1.0, 0.5, 0]], { size: 'full', yaw: -0.15, fov: 70 }), frameShot([h, [1.2, 3.1, -0.4], [-1.1, 2.9, 0], [1.0, 0.5, 0]], { size: 'full', yaw: 0.12, fov: 62 }), 0.8, 1.6); return w; } },
  { word: 27, build(s) { const w = room(); const h = card(w, HERO, [-0.45, 0, 0.3], 'shrug', 'surprised');
    const a = sign(w, [['NO SHARING', INK, 86], ['NO CUTTING', RED, 86]], [0.4, 2.75, -0.4], [1.3, 0.64]); w.onUpdate(pop(a, 0.05));
    const b = sign(w, [['HOW?!', RED, 150]], [0.4, 1.95, -0.4], [1.1, 0.56], GOLD); w.onUpdate(pop(b, at(34)(s)));
    w.scene.add(soundRings({ at: [0.4, 1.95, -0.3], t0: at(34)(s), t1: at(34)(s) + 1.2, every: 0.6, r0: 0.6, r1: 1.5, life: 0.6, color: '#ffffff' }));
    h.swaps([{ t: at(34)(s), pose: 'hips', expr: 'smug' }]);
    move(w, frameShot([h, [1.15, 3.1, -0.4], [-0.9, 2.9, 0]], { size: 'full', angle: 'low', yaw: 0.2, fov: 68 }), frameShot([h, [1.15, 3.1, -0.4], [-0.9, 2.9, 0]], { size: 'full', angle: 'low', yaw: -0.05, fov: 60 }), 0.5, 1.4); return w; } },
  { word: 35, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [-0.4, 0, 0.3], 'stand', 'neutral'); const t = at(38)(s);
    const a = sign(w, [['SOMEONE', INK, 90], ['WENT HUNGRY?', INK, 74]], [0.55, 2.75, -0.4], [1.25, 0.62], GOLD); const b = sign(w, [['THINK', INK, 100], ['AGAIN!', RED, 110]], [0.55, 2.05, -0.4], [1.2, 0.64]);
    w.onUpdate(pop(a, t - 0.1)); w.onUpdate(pop(b, at(42)(s))); h.swaps([{ t, pose: 'shrug', expr: 'surprised' }, { t: at(42)(s), pose: 'point', expr: 'smug' }]);
    move(w, frameShot([h, [1.2, 3.1, -0.4], [-0.9, 2.9, 0]], { size: 'full', yaw: -0.2, fov: 68 }), frameShot([h, [1.2, 3.1, -0.4], [-0.9, 2.9, 0]], { size: 'full', yaw: 0.05, fov: 60 }), 0.4, 1.0); return w; } },
  { word: 44, build(s) { const w = desert(); const h = card(w, HERO, [0, 0, 0.3], 'hips', 'smug'); sign(w, [['PAUSE', INK, 130], ['WORK IT OUT', RED, 68]], [0, 2.45, -0.6], [1.5, 0.75]);
    h.swaps([{ t: 1.0, expr: 'blink' }, { t: 1.15, expr: 'smug', pose: 'lean' }]);
    move(w, frameShot([h], { size: 'medium', yaw: -0.25 }), frameShot([h], { size: 'close', yaw: 0.1 }), 0.5, 1.4); return w; } },
  { word: 49, build(s) { const w = desert(); const h = card(w, HERO, [-0.4, 0, 0.3], 'point', 'happy'); const p = card(w, PAL, [0.4, 0, 0.2], 'wave', 'happy');
    sign(w, [['COMMENT', INK, 90], ['YOUR ANSWER', RED, 74]], [0, 3.0, -0.3], [1.6, 0.7]); const f = sign(w, [['FIRST 3 CORRECT', INK, 64], ['FEATURED AT 9 PM', RED, 64]], [0, 2.22, -0.3], [1.6, 0.68], GOLD);
    const t = at(54)(s); w.onUpdate(pop(f, t)); p.swaps([{ t, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.3, 0]], { size: 'full', yaw: 0.12, fov: 74 }), frameShot([h, p, [0, 3.2, 0]], { size: 'full', yaw: -0.1, fov: 66 }), 0.6, 1.6); return w; } },
  { word: 66, build(s) { const w = desert({ sunset: true }); const g = podium(w); g.position.set(0.3, 0, -0.4); w.scene.add(g);
    const h = card(w, HERO, [-1.12, 0, 0.5], 'point', 'surprised'); h.swaps([{ t: at(72)(s), pose: 'shrug', expr: 'smug' }]);
    w.onUpdate((x) => { for (const n of [1, 2, 3]) { const q = g.userData['q' + n]; q.position.y = { 1: 0.9, 2: 0.62, 3: 0.42 }[n] + 0.55 + 0.05 * Math.sin(x * 4 + n); } });
    move(w, frameShot([h, [1.5, 2.0, -0.4], [-1.5, 2.0, -0.4], [1.5, 0.2, -0.4]], { size: 'full', yaw: 0.1, fov: 72 }), frameShot([h, [1.5, 2.0, -0.4], [-1.5, 2.0, -0.4], [1.5, 0.2, -0.4]], { size: 'full', yaw: -0.08, fov: 66 }), 0.6, 1.6); return w; } },
  { word: 78, build(s) { const w = desert(); const h = card(w, HERO, [-0.38, 0, 0.3], 'wave', 'happy'); const p = card(w, PAL, [0.4, 0, 0.2], 'thumb', 'smug');
    sign(w, [['FOLLOW', INK, 110], ['ANSWER AT 9 PM', RED, 66]], [0, 2.95, -0.3], [1.5, 0.7], GOLD); p.swaps([{ t: 0.8, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.3, 0]], { size: 'full', yaw: -0.12, fov: 72 }), frameShot([h, p, [0, 3.2, 0]], { size: 'full', yaw: 0.1, fov: 64 }), 0.5, 1.2); return w; } },
]);
export default exportFilm(SHOTS);
