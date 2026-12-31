import { buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert, paintedTexture } from 'cutout';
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
function cookies(w, pos, n = 3) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(roundedBox(1.0, 0.08, 0.7, 0.03), lambert('#a8683a')); top.position.y = 0.86; g.add(top);
  for (const [x, z] of [[-0.42, -0.28], [0.42, -0.28], [-0.42, 0.28], [0.42, 0.28]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.86, 8), lambert('#7a4a28')); l.position.set(x, 0.43, z); g.add(l); }
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.04, 28), lambert('#ffffff')); plate.position.y = 0.92; g.add(plate);
  const cs = [];
  for (let i = 0; i < n; i++) { const c = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.045, 20), lambert('#c98a45')); c.add(b);
    for (let k = 0; k < 5; k++) { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), lambert('#3a2214')); const a = k * 1.3 + i; ch.position.set(Math.cos(a) * 0.07 * (k % 2 ? 1 : 0.5), 0.025, Math.sin(a) * 0.07 * (k % 2 ? 1 : 0.5)); c.add(ch); }
    c.position.set([-0.17, 0.17, 0][i], 0.97 + (i === 2 ? 0.05 : 0), [0.06, 0.06, -0.12][i]); c.rotation.x = 0.35; g.add(c); cs.push(c); }
  g.userData.cookies = cs; g.position.set(...pos); w.scene.add(g); return g;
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

function gapBoard() {
  const tex = paintedTexture('gapb', 1024, 640, (c) => {
    c.fillStyle = '#fff6e0'; c.fillRect(0, 0, 1024, 640); c.lineWidth = 22; c.strokeStyle = INK; c.strokeRect(11, 11, 1002, 618);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.font = '900 84px Montserrat'; c.fillText('3 COOKIES', 512, 100);
    const xs = [190, 512, 834], y = 260, r = 70, lab = ['0 MIN', '30', '60'];
    for (let i = 0; i < 2; i++) { const xm = (xs[i] + xs[i + 1]) / 2; c.strokeStyle = '#2f9f5a'; c.lineWidth = 12; c.beginPath(); c.moveTo(xs[i] + 40, y + r + 14); c.quadraticCurveTo(xm, y + r + 80, xs[i + 1] - 40, y + r + 14); c.stroke();
      c.fillStyle = '#2f9f5a'; c.font = '900 52px Montserrat'; c.fillText('+30', xm, y + r + 105); }
    for (let i = 0; i < 3; i++) { c.fillStyle = '#c98a45'; c.beginPath(); c.arc(xs[i], y, r, 0, 7); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#3a2214'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(xs[i] + 35 * Math.cos(k * 1.3), y + 35 * Math.sin(k * 1.3), 9, 0, 7); c.fill(); }
      c.fillStyle = INK; c.font = '900 48px Montserrat'; c.fillText(lab[i], xs[i], y - r - 34); }
    c.fillStyle = RED; c.font = '900 72px Montserrat'; c.fillText('ONLY 2 GAPS = 60', 512, 560);
  }, { repeat: false });
  return new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.19), new THREE.MeshBasicMaterial({ map: tex }));
}
const SHOTS = onWords(WORDS, [
  { word: 0, build(s) { const w = desert(); const h = card(w, HERO, [-0.45, 0, 0.3], 'wave', 'happy'); cookies(w, [0.75, 0, 0.1]);
    const a = sign(w, [['THE ANSWER', INK, 90], ['DID YOU GET IT?', RED, 60]], [0.55, 2.55, -0.2], [1.25, 0.62], GOLD); w.onUpdate(pop(a, 0.05));
    const F = [h, [1.2, 2.9, 0], [-0.9, 2.9, 0]];
    move(w, frameShot(F, { size: 'full', yaw: 0.16, fov: 70 }), frameShot(F, { size: 'full', yaw: -0.06, fov: 60 }), 0.5, 1.2); return w; } },
  { word: 8, build(s) { const w = room(); const h = card(w, HERO, [-0.55, 0, 0.3], 'point', 'neutral'); cookies(w, [0.45, 0, 0.0]);
    sign(w, [['1 EVERY', INK, 80], ['30 MIN', RED, 120]], [0.45, 2.75, -0.55], [1.3, 0.62]);
    const b = sign(w, [['HOW LONG', INK, 80], ['FOR ALL 3?', RED, 84]], [0.45, 2.0, -0.5], [1.3, 0.62], GOLD);
    w.onUpdate(pop(b, at(16)(s))); h.swaps([{ t: at(16)(s), pose: 'raise', expr: 'surprised' }]);
    const F = [h, [1.1, 3.1, -0.5], [-1.0, 2.9, 0]];
    move(w, frameShot(F, { size: 'full', yaw: -0.15, fov: 70 }), frameShot(F, { size: 'full', yaw: 0.12, fov: 62 }), 0.6, 2.2); return w; } },
  { word: 23, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [-0.45, 0, 0.3], 'shrug', 'surprised');
    const a = sign(w, [['90 MIN?', INK, 140]], [0.55, 2.65, -0.2], [1.2, 0.5], '#fff6e0');
    const c = sign(w, [['NOPE!', RED, 130], ["THAT'S THE TRAP", INK, 60]], [0.55, 1.95, -0.15], [1.3, 0.66], GOLD);
    w.onUpdate(pop(a, at(26)(s) - 0.1)); w.onUpdate(pop(c, at(28)(s)));
    h.swaps([{ t: at(28)(s), pose: 'point', expr: 'smug' }]);
    const F = [h, [1.4, 2.95, 0], [-0.9, 2.9, 0]];
    move(w, frameShot(F, { size: 'full', angle: 'low', yaw: 0.2, fov: 68 }), frameShot(F, { size: 'full', angle: 'low', yaw: -0.05, fov: 60 }), 0.5, 1.6); return w; } },
  { word: 31, build(s) { const w = room(); const h = card(w, HERO, [0, 0, 0.3], 'hips', 'smug'); const t = at(34)(s);
    const a = sign(w, [['THE ANSWER IS', INK, 80], ['...', RED, 100]], [0, 2.4, -0.6], [1.6, 0.75]); const b = sign(w, [['60 MIN!', RED, 150], ['= 1 HOUR', INK, 80]], [0, 2.45, -0.55], [1.5, 0.95], GOLD);
    w.onUpdate((x) => { a.visible = x < t; }); w.onUpdate(pop(b, t)); h.swaps([{ t, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h], { size: 'medium', yaw: -0.25 }), frameShot([h], { size: 'medium', yaw: 0.14 }), 0.45, 0.8); return w; } },
  { word: 36, build(s) { const w = desert(); const h = card(w, HERO, [-0.45, 0, 0.4], 'point', 'happy'); const b = gapBoard(); b.scale.setScalar(1.05); b.position.set(0, 2.85, -0.25); w.scene.add(b);
    h.swaps([{ t: at(52)(s), pose: 'raise', expr: 'surprised' }, { t: at(56)(s), pose: 'thumb', expr: 'smug' }]);
    const F = [h, [1.0, 3.5, -0.25], [-1.0, 3.5, -0.25]];
    move(w, frameShot(F, { size: 'full', yaw: 0.1, fov: 70 }), frameShot(F, { size: 'full', yaw: -0.08, fov: 64 }), 0.6, 4.0); return w; } },
  { word: 58, build(s) { const w = desert({ sunset: true }); const g = podium(w); g.position.set(0.3, 0, -0.4); w.scene.add(g);
    const h = card(w, HERO, [-1.12, 0, 0.5], 'point', 'happy');
    const f = sign(w, [['WINNERS FEATURED', INK, 62], ['FROM TOMORROW', RED, 70]], [0.1, 2.75, -0.4], [1.9, 0.74], GOLD);
    const c = sign(w, [['COMMENT FAST!', RED, 80]], [0.1, 2.12, -0.4], [1.6, 0.46], '#fff6e0'); w.onUpdate(pop(c, at(64)(s)));
    h.swaps([{ t: at(64)(s), pose: 'cheer', expr: 'happy' }]);
    w.onUpdate((x) => { for (const n of [1, 2, 3]) { const q = g.userData['q' + n]; q.position.y = { 1: 0.9, 2: 0.62, 3: 0.42 }[n] + 0.55 + 0.05 * Math.sin(x * 4 + n); } });
    const F = [h, [1.2, 3.15, -0.4], [-1.0, 3.15, -0.4], [1.2, 0.2, -0.4]];
    move(w, frameShot(F, { size: 'full', yaw: 0.1, fov: 72 }), frameShot(F, { size: 'full', yaw: -0.08, fov: 66 }), 0.6, 1.6); return w; } },
  { word: 66, build(s) { const w = desert(); const h = card(w, HERO, [-0.6, 0, 0.3], 'point', 'happy'); const p = card(w, PAL, [0.65, 0, 0.15], 'wave', 'happy');
    sign(w, [['NEW PUZZLE', INK, 90], ['TOMORROW 8 AM', RED, 74]], [0, 3.0, -0.3], [1.6, 0.7]); const f = sign(w, [['FIRST 3 CORRECT', INK, 66], ['ON THE PODIUM', RED, 70]], [0, 2.22, -0.3], [1.6, 0.68], GOLD);
    const t = at(71)(s); w.onUpdate(pop(f, t)); p.swaps([{ t, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.3, 0]], { size: 'full', yaw: 0.12, fov: 74 }), frameShot([h, p, [0, 3.2, 0]], { size: 'full', yaw: -0.1, fov: 66 }), 0.45, 1.4); return w; } },
  { word: 80, build(s) { const w = room(); const h = card(w, HERO, [0, 0, 0.3], 'thumb', 'happy'); sign(w, [['FOLLOW', RED, 130], ['SO YOU DON\u2019T MISS IT', INK, 54]], [0, 2.4, -0.6], [1.6, 0.75], GOLD);
    move(w, frameShot([h], { size: 'medium', yaw: 0.2 }), frameShot([h], { size: 'close', yaw: -0.08 }), 0.45, 0.8); return w; } },
]);
export default exportFilm(SHOTS);
