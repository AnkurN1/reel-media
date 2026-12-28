import { buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, paintedTexture, PALETTE, soundRings, animateFx, wordAt, World } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
const INK = PALETTE.ink, RED = '#c81e1e';
const W0 = (i) => WORDS[i].start;
const at = (i) => (s) => wordAt(WORDS, s, i);
const lam = (c, e = 0) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e });
function room() { const w = new World(); buildRoom(w, { poolAt: [2.4, -0.6] }); w.scene.add(new THREE.HemisphereLight('#fff4ea', '#8a5a50', 1.0)); return w; }
function desert() { const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 2.6]] }); fitSun(d.sun, [0, 0], 12); return w; }
function sign(w, lines, pos, size = [1.5, 0.68], bg = '#fff6e0') { const p = makePoster({ lines, w: size[0], h: size[1], post: false, bg }); p.position.set(...pos); w.scene.add(p); return p; }
function move(w, A, B, tm = 0.7, dur = 1.1) { w.cameraFn = keyedCamera([{ t: 0, ...A }, { t: Math.max(0.45, tm), ...A, ease: 'linear' }, { t: Math.max(0.45, tm) + dur, ...B }], { drift: [0.03, 0, -0.05], wobble: 0.14 }); }
function feather() {
  const g = new THREE.Group();
  const v = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14).scale(0.42, 1.35, 0.12), lam('#35d6c4', 0.2)); v.position.y = 0.3;
  const q = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.66, 8), lam('#ffffff', 0.3)); q.position.set(0, 0.2, 0.03);
  g.add(v, q); return g;
}
const HERO = { id: 'hero', body: '#2f6fe0', pattern: ['collar', 'buttons'], hair: 'tuft', turn: 0.3 };
const PAL = { id: 'pal', body: PALETTE.outfitOrange, pattern: ['vest'], hat: 'cap', hatColor: PALETTE.hatRed, turn: 0.4 };
const SCI = { id: 'sci', body: PALETTE.outfitTeal, pattern: ['buttons', 'tie'], tie: PALETTE.ink, hair: 'curls', turn: 0.3 };
const card = (w, cfg, pos, pose = 'stand', expr = 'neutral') => w.addCard(new Card(cfg, { pose, expr, name: cfg.id })).at(...pos);
const exportFilm = (SHOTS) => film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
function brain(scale = 1) {
  const g = new THREE.Group(), m = lam('#ff8fb4', 0.22);
  for (const side of [-1, 1]) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), m); b.position.set(side * (0.2 + 0.12 * Math.abs(Math.sin(a * 2))), Math.sin(a) * 0.27, Math.cos(a) * 0.3); g.add(b); }
  g.scale.setScalar(scale); return g;
}
function robot() {
  const g = new THREE.Group(), body = lam('#c9d3e6', 0.12), dark = lam('#2a2f45'), eye = lam('#ffd23f', 1);
  const box = (w, h, d, m, x, y, z, p = g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; p.add(b); return b; };
  box(0.5, 0.12, 0.5, dark, 0, 0.06, 0); box(0.16, 0.6, 0.16, dark, 0, 0.42, 0); box(0.62, 0.5, 0.4, body, 0, 0.95, 0); box(0.46, 0.34, 0.34, body, 0, 1.4, 0);
  for (const x of [-0.11, 0.11]) box(0.09, 0.09, 0.04, eye, x, 1.43, 0.19);
  box(0.04, 0.2, 0.04, dark, 0, 1.65, 0); box(0.1, 0.1, 0.1, eye, 0, 1.78, 0);
  const arm = new THREE.Group(); arm.position.set(-0.32, 1.02, 0.1); g.add(arm);
  box(0.55, 0.11, 0.11, body, -0.27, 0, 0, arm);
  const f = feather(); f.position.set(-0.56, 0, 0); f.rotation.z = Math.PI / 2; arm.add(f);
  g.userData.arm = arm; return g;
}
const SHOTS = onWords(WORDS, [
  { word: 0, build(s) { const w = room(); const h = card(w, HERO, [0, 0, 0.2], 'lift', 'smug'); h.hold(feather(), { hand: 'lift', side: 'R', scale: 1.1 }); h.motion.rock = 0.04; h.motion.rockHz = 2.4;
    h.swaps([{ t: at(4)(s), expr: 'happy' }, { t: at(8)(s), expr: 'surprised' }]);
    sign(w, [["CAN'T TICKLE", INK, 74], ['YOURSELF?', RED, 90]], [0, 2.35, -0.7]);
    move(w, frameShot([h], { size: 'medium', yaw: 0.1 }), frameShot([h], { size: 'close', yaw: -0.15 }), at(4)(s) - 0.3, 1.2); return w; } },
  { word: 10, build(s) { const w = room(); const h = card(w, HERO, [-0.55, 0, 0.3], 'stand', 'neutral'); const p = card(w, PAL, [0.75, 0, 0.2], 'walk', 'smug'); p.hold(feather(), { hand: 'walk', side: 'L' });
    const t = at(17)(s); p.swaps([{ t: at(14)(s), pose: 'point', expr: 'happy' }]); h.swaps([{ t, pose: 'cheer', expr: 'shout' }]); h.motion.hop = { t0: t, every: 0.4, dur: 0.3, h: 0.22 };
    move(w, frameShot([h, p], { size: 'full', yaw: 0.2 }), frameShot([h, p], { size: 'full', yaw: -0.15, fov: 56 }), at(11)(s), 0.9); return w; } },
  { word: 19, build(s) { const w = room(); const h = card(w, HERO, [0, 0, 0.3], 'shrug', 'surprised'); sign(w, [['WHY??', RED, 130]], [0, 2.3, -0.5], [1.1, 0.55]);
    move(w, frameShot([h], { size: 'close', yaw: -0.3 }), frameShot([h], { size: 'close', yaw: 0.1, fov: 56 }), 0.45, 0.8); return w; } },
  { word: 24, build(s) { const w = desert(); const h = card(w, HERO, [-0.7, 0, 0.3], 'stand', 'neutral'); const b = brain(0.95); b.position.set(0.55, 1.6, 0); w.scene.add(b);
    w.onUpdate((t) => { b.rotation.y = Math.sin(t * 1.6) * 0.45; b.position.y = 1.6 + 0.06 * Math.sin(t * 3); });
    h.swaps([{ t: at(27)(s), pose: 'wave', expr: 'happy' }, { t: at(33)(s), pose: 'point', expr: 'smug' }]);
    const g = sign(w, [['BRAIN GUESSES', INK, 70], ['THE FEELING', RED, 80]], [0.1, 2.55, -0.2]); g.visible = false; w.onUpdate((t) => { g.visible = t > at(33)(s); });
    move(w, frameShot([h, [0.6, 2.3, 0]], { size: 'full', yaw: 0.2 }), frameShot([h, [0.5, 2.5, 0]], { size: 'full', yaw: -0.12, fov: 58 }), at(32)(s), 1.3); return w; } },
  { word: 39, build(s) { const w = desert(); const h = card(w, HERO, [-0.75, 0, 0.3], 'thumb', 'neutral'); const b = brain(1.1); b.position.set(0.55, 1.5, 0); w.scene.add(b);
    const t0 = at(47)(s); w.onUpdate((t) => { const k = Math.min(1, Math.max(0, (t - t0) / 0.8)); b.scale.setScalar(1.1 - 0.55 * k); });
    const g = sign(w, [['VOLUME', INK, 80], ['TURNED DOWN', RED, 74]], [0.1, 2.5, -0.2]); g.visible = false; w.onUpdate((t) => { g.visible = t > t0; });
    h.swaps([{ t: t0, pose: 'shrug', expr: 'smug' }]);
    move(w, frameShot([h, [0.6, 2.4, 0]], { size: 'full', yaw: -0.2 }), frameShot([h, [0.6, 2.4, 0]], { size: 'full', yaw: 0.14, fov: 58 }), at(44)(s), 1.3); return w; } },
  { word: 50, build(s) { const w = room(); const p = card(w, SCI, [-0.65, 0, 0.3], 'point', 'happy'); const r = robot(); r.position.set(0.75, 0, 0.1); r.rotation.y = -0.25; w.scene.add(r);
    w.onUpdate((t) => { r.userData.arm.rotation.z = 0.25 * Math.sin(t * 7); }); sign(w, [['TICKLE', INK, 90], ['ROBOT', RED, 100]], [0, 2.45, -0.6], [1.2, 0.72]);
    move(w, frameShot([p, [0.8, 1.6, 0]], { size: 'full', yaw: 0.25 }), frameShot([p, [0.8, 1.6, 0]], { size: 'full', yaw: -0.1, fov: 54 }), 0.45, 1.0); return w; } },
  { word: 56, build(s) { const w = room(); const h = card(w, HERO, [-0.5, 0, 0.3], 'point', 'neutral'); const r = robot(); r.position.set(0.85, 0, 0.25); w.scene.add(r);
    w.onUpdate((t) => { r.userData.arm.rotation.z = t > at(63)(s) ? 0.3 * Math.sin(t * 9) : 0; }); h.swaps([{ t: at(63)(s), expr: 'surprised' }]);
    sign(w, [['YOU MOVE IT', INK, 74], ['IT STROKES YOU', RED, 62]], [0.1, 2.4, -0.6]);
    move(w, frameShot([h, [0.8, 1.6, 0.2]], { size: 'full', yaw: -0.2 }), frameShot([h, [0.6, 1.4, 0.2]], { size: 'full', yaw: 0.12, fov: 52 }), at(61)(s), 1.2); return w; } },
  { word: 67, build(s) { const w = room(); const h = card(w, HERO, [-0.45, 0, 0.3], 'hips', 'smug'); const r = robot(); r.position.set(0.85, 0, 0.1); w.scene.add(r);
    w.onUpdate((t) => { r.userData.arm.rotation.z = 0.15 * Math.sin(t * 5); }); sign(w, [['DELAY: 0', INK, 110]], [-0.35, 2.35, -0.5], [1.2, 0.5]);
    move(w, frameShot([h], { size: 'medium', yaw: 0.3, x: 0.42 }), frameShot([h], { size: 'medium', yaw: 0.0, x: 0.45 }), 0.45, 0.8); return w; } },
  { word: 70, build(s) { const w = room(); const h = card(w, HERO, [-0.5, 0, 0.3], 'stand', 'neutral'); const r = robot(); r.position.set(0.85, 0, 0.25); w.scene.add(r);
    const t0 = at(74)(s), t1 = at(82)(s); w.onUpdate((t) => { r.userData.arm.rotation.z = 0.32 * Math.sin(t * (t > t1 ? 14 : 6)); });
    const a = sign(w, [['ADD A DELAY', INK, 80], ['0.2 sec', RED, 100]], [0, 2.4, -0.6]); const b = sign(w, [['TICKLIER!', RED, 130]], [-0.4, 2.36, -0.55], [1.15, 0.5], '#ffe14a');
    w.onUpdate((t) => { a.visible = t < t1; b.visible = t >= t1; });
    h.swaps([{ t: t0, expr: 'surprised' }, { t: t1, pose: 'cheer', expr: 'shout' }]); h.motion.hop = { t0: t1, every: 0.34, dur: 0.24, h: 0.14 };
    move(w, frameShot([h, [0.8, 1.6, 0.2]], { size: 'full', yaw: 0.2 }), frameShot([h], { size: 'medium', yaw: 0.22, x: 0.45 }), t1 - 0.3, 0.9); return w; } },
  { word: 86, build(s) { const w = desert(); const h = card(w, HERO, [-0.6, 0, 0.3], 'stunned', 'stunned'); const b = brain(0.9); b.position.set(0.65, 1.6, 0); w.scene.add(b);
    w.onUpdate((t) => { b.position.x = 0.65 + 0.06 * Math.sin(t * 30) * Math.max(0, 1 - t); b.rotation.z = 0.15 * Math.sin(t * 9); });
    sign(w, [['SURPRISE!', RED, 120]], [0.1, 2.45, -0.2], [1.5, 0.6], '#ffe14a'); h.swaps([{ t: at(90)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, [0.6, 2.4, 0]], { size: 'full', yaw: 0.18 }), frameShot([h, [0.6, 2.4, 0]], { size: 'full', yaw: -0.15, fov: 56 }), 0.6, 1.1); return w; } },
  { word: 93, build(s) { const w = desert(); const h = card(w, HERO, [-0.6, 0, 0.3], 'point', 'happy'); const p = card(w, PAL, [0.65, 0, 0.15], 'wave', 'happy');
    sign(w, [['WHERE ARE YOU', INK, 70], ['TICKLISH?', RED, 100]], [0, 2.5, -0.3]); p.hold(feather(), { hand: 'wave', side: 'R' });
    h.swaps([{ t: at(100)(s), pose: 'thumb', expr: 'smug' }]);
    move(w, frameShot([h, p, [0, 2.6, 0]], { size: 'full', yaw: 0.15, fov: 72 }), frameShot([h, p, [0, 2.4, 0]], { size: 'full', yaw: -0.1, fov: 62 }), 0.45, 1.4); return w; } },
]);
export default exportFilm(SHOTS);
