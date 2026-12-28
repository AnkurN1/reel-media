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
function clock(hour) {
  const g = new THREE.Group();
  const tex = paintedTexture('clockface', 512, 512, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 512, 512); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 56px Montserrat';
    for (let n = 1; n <= 12; n++) { const a = n * Math.PI / 6; c.fillText(String(n), 256 + 196 * Math.sin(a), 256 - 196 * Math.cos(a)); } }, { repeat: false });
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.72, 48), new THREE.MeshBasicMaterial({ map: tex })); g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.07, 12, 64), lam('#e0303a', 0.25)); g.add(rim);
  const hand = (len, w, a) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.03).translate(0, len / 2, 0), lam('#241726')); m.rotation.z = -a; m.position.z = 0.04; g.add(m); };
  hand(0.38, 0.08, (hour % 12) * Math.PI / 6); hand(0.55, 0.05, 0);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.3, 0.2), lam('#8a5a3a')); post.position.set(0, -1.9, -0.15); g.add(post);
  return g;
}
const CX = 0.58, CY = 2.45;
function place(w, hour) { const c = clock(hour); c.position.set(CX, CY, -0.2); w.scene.add(c); return c; }
const CUT = 2.95, T0 = 3.2;
const BASE = onWords(WORDS, [
  { word: 0, build(s) { const w = desert(); place(w, 6); const h = card(w, HERO, [-0.65, 0, 0.3], 'point', 'happy');
    sign(w, [["6 O'CLOCK", INK, 90], ['= 5 SECONDS', RED, 78]], [-0.76, 2.6, -0.1], [1.08, 0.54]); h.swaps([{ t: at(3)(s), expr: 'smug' }]);
    move(w, frameShot([h, [CX + 0.72, 2.9, 0], [-1.15, 2.9, 0]], { size: 'full', yaw: 0.14, fov: 70 }), frameShot([h, [CX + 0.72, 2.9, 0], [-1.15, 2.9, 0]], { size: 'full', yaw: -0.08, fov: 62 }), 0.6, 1.4); return w; } },
  { word: 9, build(s) { const w = desert(); place(w, 12); const h = card(w, HERO, [-0.65, 0, 0.3], 'shrug', 'surprised');
    sign(w, [["12 O'CLOCK", INK, 86], ['= ???', RED, 100]], [-0.76, 2.6, -0.1], [1.08, 0.54], '#ffe14a');
    move(w, frameShot([h, [CX + 0.72, 2.9, 0], [-1.15, 2.9, 0]], { size: 'full', yaw: -0.15, fov: 70 }), frameShot([h, [CX + 0.72, 2.9, 0], [-1.15, 2.9, 0]], { size: 'full', yaw: 0.1, fov: 60 }), 0.5, 1.0); return w; } },
  { word: 19, build(s) { const w = room(); const h = card(w, HERO, [-0.3, 0, 0.3], 'stand', 'neutral'); const t = at(30)(s);
    const a = sign(w, [['EVENLY SPACED', INK, 76], ['DONG · DONG · DONG', RED, 50]], [0, 2.4, -0.6], [1.7, 0.7]); const b = sign(w, [['TEN?', INK, 130], ['THINK AGAIN!', RED, 76]], [0, 2.4, -0.55], [1.6, 0.8], '#ffe14a');
    w.onUpdate((x) => { a.visible = x < t; b.visible = x >= t; }); h.swaps([{ t, pose: 'raise', expr: 'shout' }, { t: at(31)(s), pose: 'point', expr: 'smug' }]);
    move(w, frameShot([h], { size: 'full', yaw: 0.2 }), frameShot([h], { size: 'medium', yaw: -0.15 }), t - 0.3, 0.9); return w; } },
  { word: 33, build(s) { const w = room(); const h = card(w, HERO, [0, 0, 0.3], 'hips', 'smug'); sign(w, [['PAUSE', INK, 130], ['WORK IT OUT', RED, 68]], [0, 2.4, -0.6], [1.5, 0.75]);
    move(w, frameShot([h], { size: 'medium', yaw: -0.25 }), frameShot([h], { size: 'close', yaw: 0.1 }), 0.45, 0.8); return w; } },
  { word: 38, build(s) { const w = desert(); const h = card(w, HERO, [-0.6, 0, 0.3], 'point', 'happy'); const p = card(w, PAL, [0.65, 0, 0.15], 'wave', 'happy');
    sign(w, [['COMMENT', INK, 90], ['YOUR ANSWER', RED, 74]], [0, 3.0, -0.3], [1.6, 0.7]); const f = sign(w, [['FIRST 3 CORRECT', INK, 64], ['GET FEATURED', RED, 74]], [0, 2.22, -0.3], [1.6, 0.68], '#ffe14a');
    const t = at(41)(s); w.onUpdate((x) => { f.visible = x > t; }); p.swaps([{ t, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.3, 0]], { size: 'full', yaw: 0.12, fov: 74 }), frameShot([h, p, [0, 3.2, 0]], { size: 'full', yaw: -0.1, fov: 66 }), 0.45, 1.4); return w; } },
]);
const strikes = { from: CUT, to: BASE[0].to, caption: '', build(s) { const w = desert(); place(w, 6);
  const h = card(w, HERO, [-0.75, 0, 0.3], 'stand', 'surprised'); const nums = [], secs = [];
  for (let i = 0; i < 6; i++) { nums.push(sign(w, [['STRIKE ' + (i + 1), INK, 96]], [-0.72, 2.8, -0.1], [1.15, 0.44])); secs.push(sign(w, [[i + ' SEC', RED, 100]], [-0.72, 2.3, -0.1], [0.95, 0.42], '#ffe14a')); }
  w.onUpdate((t) => { const k = Math.floor(t + s.from - T0 + 1e-3); nums.forEach((n, i) => { n.visible = i === Math.min(5, k); }); secs.forEach((n, i) => { n.visible = i === Math.min(5, k); }); });
  w.scene.add(soundRings({ at: [CX, CY, 0], t0: T0 - CUT, t1: T0 - CUT + 5.1, every: 1, r0: 0.8, r1: 2.4, life: 0.8, color: '#ffffff' }));
  h.swaps([{ t: 2, expr: 'neutral' }, { t: 5.2, expr: 'smug', pose: 'thumb' }]);
  move(w, frameShot([h, [CX + 0.72, 2.9, 0], [-1.15, 2.9, 0]], { size: 'full', yaw: 0, fov: 66 }), frameShot([h, [CX + 0.72, 2.9, 0], [-1.15, 2.9, 0]], { size: 'full', yaw: 0.14, fov: 60 }), 0.45, 5); return w; } };
export default exportFilm([{ ...BASE[0], to: CUT }, strikes, ...BASE.slice(1)]);
