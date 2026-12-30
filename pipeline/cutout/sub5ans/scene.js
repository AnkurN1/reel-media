import { buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, paintedTexture, PALETTE, soundRings, animateFx, wordAt, World } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
const INK = PALETTE.ink, RED = '#c81e1e';
const W0 = (i) => WORDS[i].start;
const at = (i) => (s) => wordAt(WORDS, s, i);
const lam = (c, e = 0) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e });
function room() { const w = new World(); buildRoom(w, { poolAt: [2.4, -0.6] }); w.scene.add(new THREE.HemisphereLight('#fff4ea', '#8a5a50', 1.0)); return w; }
function desert(opts = {}) { const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 2.6]], ...opts }); fitSun(d.sun, [0, 0], 12); return w; }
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
// ---- answer reel
const ab = (i) => W0(i);                                   // absolute word time
const WIN = [
  { user: '@ib.illumination', place: '1ST', x: 0, h: 0.7, gold: '#f0c040', look: { id: 'w1', body: '#c0392b', pattern: ['collar', 'buttons'], hair: 'curls', turn: 0.3 } },
  { user: '@hejdhhd32', place: '2ND', x: -1.15, h: 0.45, gold: '#c9d0da', look: { id: 'w2', body: '#2f8fd0', pattern: ['stripes'], hair: 'part', turn: -0.3 } },
  { user: '@amelia.rangel16', place: '3RD', x: 1.15, h: 0.25, gold: '#c8804a', look: { id: 'w3', body: '#6a3fb5', pattern: ['vest'], hat: 'cap', hatColor: PALETTE.hatRed, turn: 0.3 } },
];
function podium(w) {
  for (const p of WIN) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.05, p.h, 0.8), lam(p.gold, 0.18)); b.position.set(p.x, p.h / 2, 0); w.scene.add(b);
    const tex = paintedTexture('num' + p.place, 256, 128, (c) => { c.clearRect(0, 0, 256, 128); c.fillStyle = INK; c.font = '900 84px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.place, 128, 68); }, { repeat: false });
    const n = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); n.position.set(p.x, p.h / 2, 0.41); w.scene.add(n);
  }
}
function winner(w, i, pose = 'cheer') { const p = WIN[i]; const c = card(w, p.look, [p.x, p.h, 0.05], pose, 'happy'); return c; }
function nameSign(w, i, y) { const p = WIN[i]; return sign(w, [[p.user, INK, p.user.length > 14 ? 50 : p.user.length > 11 ? 60 : 72], [p.place + ' PLACE', RED, 66]], [p.x, y ?? p.h + 2.35, 0], [1.35, 0.55], '#fff6e0'); }
function gapBoard(key, n, gaps, title, foot, each) {
  const tex = paintedTexture(key, 1024, 640, (c) => {
    c.fillStyle = '#fff6e0'; c.fillRect(0, 0, 1024, 640); c.lineWidth = 22; c.strokeStyle = INK; c.strokeRect(11, 11, 1002, 618);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.font = '900 92px Montserrat'; c.fillText(title, 512, 105);
    const x0 = 80, x1 = 944, step = (x1 - x0) / (n - 1), r = n > 6 ? 32 : 56, y = 270;
    for (let i = 0; i < gaps; i++) { const xm = x0 + (i + 0.5) * step; c.strokeStyle = '#2f9f5a'; c.lineWidth = 12; c.beginPath(); c.moveTo(xm - step / 2 + r * 0.6, y + r + 16); c.quadraticCurveTo(xm, y + r + 70, xm + step / 2 - r * 0.6, y + r + 16); c.stroke();
      c.fillStyle = '#2f9f5a'; c.font = `900 ${n > 6 ? 40 : 62}px Montserrat`; c.fillText(each ? '1s' : String(i + 1), xm, y + r + 100); }
    for (let i = 0; i < n; i++) { const x = x0 + i * step; c.fillStyle = '#f0b030'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; c.font = `900 ${n > 6 ? 36 : 60}px Montserrat`; c.fillText(String(i + 1), x, y + 3); }
    c.fillStyle = RED; c.font = '900 76px Montserrat'; c.fillText(foot, 512, 545);
  }, { repeat: false });
  return new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.19), new THREE.MeshBasicMaterial({ map: tex }));
}
const addBoard = (w, b) => { b.position.set(0, 2.62, -0.25); w.scene.add(b); return b; };
const boardFrame = (h) => [h, [0.98, 3.25, -0.25], [-0.98, 3.25, -0.25]];
const podFrame = (cards, x, y) => [...cards, [x - 0.72, y, 0], [x + 0.72, y, 0]];
function one(i) { return (s) => { const w = desert(); podium(w); const c = winner(w, i); nameSign(w, i); const p = WIN[i];
  const F = podFrame([c, [p.x, p.h + 0.05, 0.4]], p.x, p.h + 2.65);
  move(w, frameShot(F, { size: 'full', yaw: 0.16, fov: 58 }), frameShot(F, { size: 'full', yaw: -0.1, fov: 50 }), 0.45, 0.9); return w; }; }

const GOLD = '#ffe14a';
const pop = (p, t0) => (x) => { const k = Math.min(1, Math.max(0, (x - t0) / 0.25)); p.visible = x >= t0; const e = 1 + 0.25 * Math.sin(k * Math.PI); p.scale.setScalar(Math.max(0.01, k) * e); };
const SHOTS = onWords(WORDS, [
  { word: 0, build(s) { const w = desert(); const h = card(w, HERO, [-0.45, 0, 0.3], 'wave', 'happy');
    const a = sign(w, [['THE ANSWER', INK, 90], ['DID YOU GET IT?', RED, 60]], [0.55, 2.55, -0.2], [1.25, 0.62], GOLD); w.onUpdate(pop(a, 0.05));
    const F = [h, [1.2, 2.9, 0], [-0.9, 2.9, 0]];
    move(w, frameShot(F, { size: 'full', yaw: 0.16, fov: 70 }), frameShot(F, { size: 'full', yaw: -0.06, fov: 60 }), 0.5, 1.2); return w; } },
  { word: 8, build(s) { const w = room(); const h = card(w, HERO, [-0.5, 0, 0.3], 'point', 'neutral');
    sign(w, [['25 \u2212 5', INK, 150]], [0.45, 2.75, -0.55], [1.3, 0.55]);
    const b = sign(w, [['HOW MANY', INK, 80], ['TIMES?', RED, 110]], [0.45, 2.05, -0.5], [1.3, 0.66], GOLD);
    w.onUpdate(pop(b, at(9)(s))); h.swaps([{ t: at(13)(s), pose: 'raise', expr: 'surprised' }]);
    const F = [h, [1.1, 3.1, -0.5], [-1.0, 2.9, 0]];
    move(w, frameShot(F, { size: 'full', yaw: -0.15, fov: 70 }), frameShot(F, { size: 'full', yaw: 0.12, fov: 62 }), 0.6, 1.8); return w; } },
  { word: 17, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [-0.4, 0, 0.3], 'shrug', 'surprised');
    const a = sign(w, [['6?', INK, 170]], [0.2, 2.65, -0.2], [0.7, 0.5], '#fff6e0'); const b = sign(w, [['5?', INK, 170]], [0.95, 2.65, -0.2], [0.7, 0.5], '#fff6e0');
    const c = sign(w, [['NOPE!', RED, 130], ["THAT'S THE TRAP", INK, 60]], [0.55, 1.95, -0.15], [1.3, 0.66], GOLD);
    w.onUpdate(pop(a, at(21)(s) - 0.1)); w.onUpdate(pop(b, at(26)(s) - 0.1)); w.onUpdate(pop(c, at(27)(s)));
    h.swaps([{ t: at(27)(s), pose: 'point', expr: 'smug' }]);
    const F = [h, [1.4, 2.95, 0], [-0.9, 2.9, 0]];
    move(w, frameShot(F, { size: 'full', angle: 'low', yaw: 0.2, fov: 68 }), frameShot(F, { size: 'full', angle: 'low', yaw: -0.05, fov: 60 }), 0.5, 1.6); return w; } },
  { word: 30, build(s) { const w = room(); const h = card(w, HERO, [0, 0, 0.3], 'hips', 'smug'); const t = at(33)(s);
    const a = sign(w, [['THE ANSWER IS', INK, 80], ['...', RED, 100]], [0, 2.4, -0.6], [1.6, 0.75]); const b = sign(w, [['ONCE!', RED, 170], ['JUST 1 TIME', INK, 70]], [0, 2.45, -0.55], [1.5, 0.95], GOLD);
    w.onUpdate((x) => { a.visible = x < t; }); w.onUpdate(pop(b, t)); h.swaps([{ t, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h], { size: 'medium', yaw: -0.25 }), frameShot([h], { size: 'medium', yaw: 0.14 }), 0.45, 0.8); return w; } },
  { word: 34, build(s) { const w = desert(); const h = card(w, HERO, [-0.5, 0, 0.3], 'point', 'happy');
    const a = sign(w, [['25 \u2212 5 = 20', INK, 110], ['1 TIME \u2714', '#2f9f5a', 90]], [0.45, 2.75, -0.2], [1.5, 0.66], '#fff6e0');
    const b = sign(w, [['NEXT IT\u2019S', INK, 70], ['20 \u2212 5', RED, 120]], [0.45, 1.95, -0.15], [1.5, 0.66], GOLD);
    const c = sign(w, [['NOT 25!', RED, 120]], [0.45, 1.25, -0.1], [1.2, 0.45], '#fff6e0');
    w.onUpdate(pop(a, at(36)(s))); w.onUpdate(pop(b, at(43)(s))); w.onUpdate(pop(c, at(50)(s)));
    h.swaps([{ t: at(43)(s), pose: 'raise', expr: 'surprised' }, { t: at(50)(s), pose: 'thumb', expr: 'smug' }]);
    const F = [h, [1.3, 3.15, 0], [-0.95, 2.9, 0], [1.3, 1.0, 0]];
    move(w, frameShot(F, { size: 'full', yaw: 0.12, fov: 70 }), frameShot(F, { size: 'full', yaw: -0.1, fov: 62 }), 0.6, 3.5); return w; } },
  { word: 52, build(s) { const w = desert(); podium(w); const h = card(w, HERO, [0, 0.7, 0.05], 'point', 'happy'); sign(w, [['TODAY\u2019S', INK, 100], ['TOP 3', RED, 130]], [0, 3.0, 0], [1.4, 0.75], GOLD);
    const F = [h, [-1.75, 0.3, 0.4], [1.75, 0.3, 0.4], [0, 3.35, 0]];
    move(w, frameShot(F, { size: 'wide', yaw: -0.14, fov: 62 }), frameShot(F, { size: 'wide', yaw: 0.06, fov: 56 }), 0.45, 0.8); return w; } },
  { word: 56, build: one(2) },
  { word: 60, build: one(1) },
  { word: 70, build: one(0) },
  { word: 76, build(s) { const w = desert(); podium(w); const cs = [0, 1, 2].map((i) => winner(w, i));
    sign(w, [['AND MANY MORE', INK, 82], ['GOT IT RIGHT!', RED, 88]], [0, 3.35, 0], [1.9, 0.8], GOLD); cs[1].swaps([{ t: 1, pose: 'wave' }]);
    const F = [...cs, [-1.75, 0.3, 0.4], [1.75, 0.3, 0.4], [0, 3.8, 0]];
    move(w, frameShot(F, { size: 'wide', yaw: 0.12, fov: 70 }), frameShot(F, { size: 'wide', yaw: -0.1, fov: 62 }), 0.45, 1.3); return w; } },
  { word: 86, build(s) { const w = desert(); const h = card(w, HERO, [-0.6, 0, 0.3], 'point', 'happy'); const p = card(w, PAL, [0.65, 0, 0.15], 'wave', 'happy');
    sign(w, [['NEW PUZZLE', INK, 90], ['TOMORROW 8 AM', RED, 74]], [0, 3.0, -0.3], [1.6, 0.7]); const f = sign(w, [['COMMENT FIRST', INK, 74], ['GET FEATURED', RED, 74]], [0, 2.22, -0.3], [1.6, 0.68], GOLD);
    const t = at(91)(s); w.onUpdate(pop(f, t)); p.swaps([{ t, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.3, 0]], { size: 'full', yaw: 0.12, fov: 74 }), frameShot([h, p, [0, 3.2, 0]], { size: 'full', yaw: -0.1, fov: 66 }), 0.45, 1.4); return w; } },
  { word: 99, build(s) { const w = room(); const h = card(w, HERO, [0, 0, 0.3], 'thumb', 'happy'); sign(w, [['FOLLOW', RED, 130], ['SO YOU DON\u2019T MISS IT', INK, 54]], [0, 2.4, -0.6], [1.6, 0.75], GOLD);
    move(w, frameShot([h], { size: 'medium', yaw: 0.2 }), frameShot([h], { size: 'close', yaw: -0.08 }), 0.45, 0.8); return w; } },
]);
const CAP = { 6: '@amelia.rangel16', 7: '@hejdhhd32', 8: '@ib.illumination' };
SHOTS.forEach((s, i) => { if (CAP[i]) s.caption = CAP[i]; });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, caption: s.caption, build: () => s.build(s) })) });
