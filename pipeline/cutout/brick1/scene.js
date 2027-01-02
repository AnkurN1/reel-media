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

const BR = '#b8532f';
function brick(w, pos, half = false, s = 1) {
  const g = new THREE.Group(); const L = half ? 0.26 : 0.52;
  const b = new THREE.Mesh(roundedBox(L, 0.22, 0.26, 0.025), lambert(BR)); g.add(b);
  for (const k of (half ? [0] : [-0.13, 0.13])) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 12), lambert('#8a3a20')); h.position.set(k, 0.115, 0); g.add(h); }
  g.scale.setScalar(s); g.position.set(...pos); w.scene.add(g); return g;
}
function kilo(w, pos, s = 1) {
  const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.24, 20), lambert('#3c4250')); g.add(b);
  const k = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 16), lambert('#3c4250')); k.position.y = 0.17; g.add(k);
  const l = makePoster({ lines: [['1 KG', '#ffffff', 150]], w: 0.26, h: 0.13, post: false, bg: '#3c4250', key: 'kg1' }); l.position.set(0, 0, 0.18); g.add(l);
  g.scale.setScalar(s); g.position.set(...pos); w.scene.add(g); return g;
}
// balance scale: left pan = whole brick; right pan = 1 kg + half brick
function scale(w, pos, tiltFn) {
  const g = new THREE.Group(); const M = lambert('#c9a23a');
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.08, 24), M); base.position.y = 0.04; g.add(base);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.3, 12), M); post.position.y = 0.69; g.add(post);
  const beam = new THREE.Group(); beam.position.y = 1.34; g.add(beam);
  const bar = new THREE.Mesh(roundedBox(1.9, 0.06, 0.06, 0.02), M); beam.add(bar);
  const pans = [];
  for (const x of [-0.9, 0.9]) {
    const hang = new THREE.Group(); hang.position.x = x; beam.add(hang);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 6), lambert('#6b5a2a')); str.position.y = -0.25; hang.add(str);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.05, 24), M); pan.position.y = -0.52; hang.add(pan);
    pans.push(hang);
  }
  g.scale.setScalar(0.62); g.position.set(...pos); w.scene.add(g);
  w.onUpdate((x) => { const a = tiltFn ? tiltFn(x) : 0; beam.rotation.z = a; for (const p of pans) p.rotation.z = -a; });
  return { g, pans };
}
function loadScale(w, sc) {
  const L = sc.pans[0], R = sc.pans[1];
  const b = new THREE.Group(); b.position.y = -0.38; L.add(b); const bb = brick({ scene: b }, [0, 0, 0], false, 1.1);
  const k = new THREE.Group(); k.position.set(-0.14, -0.37, 0); R.add(k); kilo({ scene: k }, [0, 0, 0], 0.9);
  const h = new THREE.Group(); h.position.set(0.2, -0.38, 0); R.add(h); brick({ scene: h }, [0, 0, 0], true, 1.1);
  return { b, k, h };
}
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
  { word: 0, build(s) { const w = desert(); const h = card(w, HERO, [-0.55, 0, 0.3], 'shrug', 'surprised');
    const b = brick(w, [0.6, 1.2, 0.1], false, 1.5); w.onUpdate((x) => { b.position.y = 1.2 + 0.07 * Math.sin(x * 3); b.rotation.y = 0.5 * Math.sin(x * 1.2); b.rotation.z = 0.08 * Math.sin(x * 2); });
    const a = sign(w, [['CAN YOU SOLVE', INK, 80], ['THIS IN 10 SEC?', RED, 74]], [0.2, 2.7, -0.2], [1.35, 0.64], GOLD);
    w.onUpdate(pop(a, 0.05)); h.swaps([{ t: at(5)(s), expr: 'smug', pose: 'point' }]);
    move(w, frameShot([h, [1.3, 3.0, 0], [-1.0, 2.9, 0]], { size: 'full', yaw: 0.16, fov: 70 }), frameShot([h, [1.3, 3.0, 0], [-1.0, 2.9, 0]], { size: 'full', yaw: -0.06, fov: 60 }), 0.4, 0.9); return w; } },
  { word: 7, build(s) { const w = desert({ sunset: true }); const sc = scale(w, [0, 0, 0], (x) => 0.02 * Math.sin(x * 2.2)); const l = loadScale(w, sc);
    l.b.visible = false; l.k.visible = false; l.h.visible = false;
    const tb = at(8)(s), tk = at(10)(s), th = at(13)(s); w.onUpdate((x) => { l.b.visible = x >= tb; l.k.visible = x >= tk; l.h.visible = x >= th; });
    const a = sign(w, [['1 BRICK =', INK, 100]], [0, 1.8, -0.4], [1.1, 0.32]); w.onUpdate(pop(a, tb));
    const c = sign(w, [['1 KG + ½ BRICK', RED, 90]], [0, 1.44, -0.4], [1.2, 0.32], GOLD); w.onUpdate(pop(c, th));
    move(w, frameShot([[-0.95, 0.5, 0], [0.95, 0.5, 0], [0, 2.05, -0.4], [0, 0, 0]], { size: 'full', yaw: -0.1, fov: 68 }), frameShot([[-0.95, 0.5, 0], [0.95, 0.5, 0], [0, 2.05, -0.4], [0, 0, 0]], { size: 'full', yaw: 0.1, fov: 64 }), 0.3, 1.2); return w; } },
  { word: 16, build(s) { const w = room(); const h = card(w, HERO, [-0.55, 0, 0.3], 'point', 'surprised'); const b = brick(w, [0.55, 0.9, 0.1], false, 1.4);
    w.onUpdate((x) => { b.rotation.y = 0.4 * Math.sin(x * 1.5); b.position.y = 0.9 + 0.05 * Math.sin(x * 3); });
    const a = sign(w, [['THE WHOLE BRICK', INK, 76], ['WEIGHS...', INK, 90]], [0.35, 2.75, -0.4], [1.4, 0.64]); w.onUpdate(pop(a, 0.05));
    const q = sign(w, [['? KG', RED, 150]], [0.5, 1.9, -0.4], [0.9, 0.5], GOLD); w.onUpdate(pop(q, at(21)(s)));
    w.scene.add(soundRings({ at: [0.5, 1.9, -0.3], t0: at(21)(s), t1: at(21)(s) + 1.2, every: 0.6, r0: 0.5, r1: 1.4, life: 0.6, color: '#ffffff' }));
    h.swaps([{ t: at(21)(s), pose: 'shrug', expr: 'smug' }]);
    move(w, frameShot([h, [1.2, 3.1, -0.4], [-1.0, 2.9, 0]], { size: 'full', angle: 'low', yaw: 0.2, fov: 68 }), frameShot([h, [1.2, 3.1, -0.4], [-1.0, 2.9, 0]], { size: 'full', angle: 'low', yaw: -0.05, fov: 60 }), 0.5, 1.4); return w; } },
  { word: 23, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [-0.45, 0, 0.3], 'stand', 'neutral'); const t = at(25)(s);
    const a = sign(w, [['THINKING', INK, 90], ['1.5 KG?', RED, 120]], [0.55, 2.75, -0.4], [1.25, 0.66], GOLD); const b = sign(w, [['READ IT', INK, 100], ['AGAIN!', RED, 110]], [0.55, 2.02, -0.4], [1.2, 0.64]);
    w.onUpdate(pop(a, t - 0.1)); w.onUpdate(pop(b, at(31)(s))); h.swaps([{ t, pose: 'shrug', expr: 'surprised' }, { t: at(31)(s), pose: 'point', expr: 'smug' }]);
    move(w, frameShot([h, [1.2, 3.1, -0.4], [-0.9, 2.9, 0]], { size: 'full', yaw: -0.2, fov: 68 }), frameShot([h, [1.2, 3.1, -0.4], [-0.9, 2.9, 0]], { size: 'full', yaw: 0.05, fov: 60 }), 0.4, 1.0); return w; } },
  { word: 34, build(s) { const w = desert(); const h = card(w, HERO, [0, 0, 0.3], 'hips', 'smug'); sign(w, [['PAUSE', INK, 130], ['WORK IT OUT', RED, 68]], [0, 2.45, -0.6], [1.5, 0.75]);
    h.swaps([{ t: 1.0, expr: 'blink' }, { t: 1.15, expr: 'smug', pose: 'lean' }]);
    move(w, frameShot([h], { size: 'medium', yaw: -0.25 }), frameShot([h], { size: 'close', yaw: 0.1 }), 0.5, 1.4); return w; } },
  { word: 39, build(s) { const w = desert(); const h = card(w, HERO, [-0.4, 0, 0.3], 'point', 'happy'); const p = card(w, PAL, [0.4, 0, 0.2], 'wave', 'happy');
    sign(w, [['COMMENT', INK, 90], ['YOUR ANSWER', RED, 74]], [0, 3.0, -0.3], [1.6, 0.7]); const f = sign(w, [['FIRST 3 CORRECT', INK, 64], ['FEATURED AT 9 PM', RED, 64]], [0, 2.22, -0.3], [1.6, 0.68], GOLD);
    const t = at(44)(s); w.onUpdate(pop(f, t)); p.swaps([{ t, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.3, 0]], { size: 'full', yaw: 0.12, fov: 74 }), frameShot([h, p, [0, 3.2, 0]], { size: 'full', yaw: -0.1, fov: 66 }), 0.6, 1.6); return w; } },
  { word: 56, build(s) { const w = desert({ sunset: true }); const g = podium(w); g.position.set(0.3, 0, -0.4); w.scene.add(g);
    const h = card(w, HERO, [-1.12, 0, 0.5], 'point', 'surprised'); h.swaps([{ t: at(62)(s), pose: 'shrug', expr: 'smug' }]);
    w.onUpdate((x) => { for (const n of [1, 2, 3]) { const q = g.userData['q' + n]; q.position.y = { 1: 0.9, 2: 0.62, 3: 0.42 }[n] + 0.55 + 0.05 * Math.sin(x * 4 + n); } });
    move(w, frameShot([h, [1.5, 2.0, -0.4], [-1.5, 2.0, -0.4], [1.5, 0.2, -0.4]], { size: 'full', yaw: 0.1, fov: 72 }), frameShot([h, [1.5, 2.0, -0.4], [-1.5, 2.0, -0.4], [1.5, 0.2, -0.4]], { size: 'full', yaw: -0.08, fov: 66 }), 0.6, 1.6); return w; } },
  { word: 68, build(s) { const w = desert(); const h = card(w, HERO, [-0.38, 0, 0.3], 'wave', 'happy'); const p = card(w, PAL, [0.4, 0, 0.2], 'thumb', 'smug');
    sign(w, [['FOLLOW', INK, 110], ['ANSWER AT 9 PM', RED, 66]], [0, 2.95, -0.3], [1.5, 0.7], GOLD); p.swaps([{ t: 0.8, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.3, 0]], { size: 'full', yaw: -0.12, fov: 72 }), frameShot([h, p, [0, 3.2, 0]], { size: 'full', yaw: 0.1, fov: 64 }), 0.5, 1.2); return w; } },
]);
export default exportFilm(SHOTS);
