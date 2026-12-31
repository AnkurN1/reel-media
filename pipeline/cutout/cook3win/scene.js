import { buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, wordAt, World, roundedBox, lambert, paintedTexture } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
import AV from './avatars.js'; // profile crops from the owner's screenshot - gitignored, never commit
const INK = PALETTE.ink, RED = '#c81e1e', GOLD = '#ffe14a';
const at = (i) => (s) => wordAt(WORDS, s, i);
function room() { const w = new World({ grade: 'interior' }); buildRoom(w, { poolAt: [-1.6, -0.6] }); w.scene.add(new THREE.HemisphereLight('#fff4ea', '#8a5a50', 1.0)); return w; }
function desert(opts = {}) { const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 2.8]], ...opts }); fitSun(d.sun, [0, 0], 12); return w; }
function sign(w, lines, pos, size = [1.5, 0.68], bg = '#fff6e0') { const p = makePoster({ lines, w: size[0], h: size[1], post: false, bg }); p.position.set(...pos); w.scene.add(p); return p; }
function move(w, A, B, tm = 0.7, dur = 1.1) { w.cameraFn = keyedCamera([{ t: 0, ...A }, { t: Math.max(0.45, tm), ...A, ease: 'linear' }, { t: Math.max(0.45, tm) + dur, ...B }], { drift: [0.03, 0, -0.05], wobble: 0.14 }); }
const HERO = { id: 'hero', body: '#2f6fe0', pattern: ['collar', 'buttons'], hair: 'tuft', turn: 0.3 };
const PAL = { id: 'pal', body: PALETTE.outfitOrange, pattern: ['vest'], hat: 'cap', hatColor: PALETTE.hatRed, turn: 0.4 };
const card = (w, cfg, pos, pose = 'stand', expr = 'neutral') => w.addCard(new Card(cfg, { pose, expr, name: cfg.id })).at(...pos);
const pop = (p, t0) => (x) => { const k = Math.min(1, Math.max(0, (x - t0) / 0.25)); p.visible = x >= t0; const e = 1 + 0.25 * Math.sin(k * Math.PI); p.scale.setScalar(Math.max(0.01, k) * e); };
function cookies(w, pos, n = 3) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(roundedBox(1.0, 0.08, 0.7, 0.03), lambert('#a8683a')); top.position.y = 0.86; g.add(top);
  for (const [x, z] of [[-0.42, -0.28], [0.42, -0.28], [-0.42, 0.28], [0.42, 0.28]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.86, 8), lambert('#7a4a28')); l.position.set(x, 0.43, z); g.add(l); }
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.04, 28), lambert('#ffffff')); plate.position.y = 0.92; g.add(plate);
  for (let i = 0; i < n; i++) { const c = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.045, 20), lambert('#c98a45')); c.add(b);
    for (let k = 0; k < 5; k++) { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), lambert('#3a2214')); const a = k * 1.3 + i; ch.position.set(Math.cos(a) * 0.07 * (k % 2 ? 1 : 0.5), 0.025, Math.sin(a) * 0.07 * (k % 2 ? 1 : 0.5)); c.add(ch); }
    c.position.set([-0.17, 0.17, 0][i], 0.97 + (i === 2 ? 0.05 : 0), [0.06, 0.06, -0.12][i]); c.rotation.x = 0.35; g.add(c); }
  g.position.set(...pos); w.scene.add(g); return g;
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
const WIN = [
  { user: '@connoralina483', av: 'connoralina483', ans: '60minutes', place: '1ST', x: 0, h: 0.7, gold: '#f0c040', look: { id: 'w1', body: '#c0392b', pattern: ['collar', 'buttons'], hair: 'curls', turn: 0.3 } },
  { user: '@gfrancesca_tomasi', letter: 'G', ans: '1 hour', place: '2ND', x: -1.15, h: 0.45, gold: '#c9d0da', look: { id: 'w2', body: '#2f8fd0', pattern: ['stripes'], hair: 'part', turn: -0.3 } },
  { user: '@mazi_3210', av: 'mazi_3210', ans: '1 hour', place: '3RD', x: 1.15, h: 0.25, gold: '#c8804a', look: { id: 'w3', body: '#6a3fb5', pattern: ['vest'], hat: 'cap', hatColor: PALETTE.hatRed, turn: 0.3 } },
];
function podium(w) {
  for (const p of WIN) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.05, p.h, 0.8), lam(p.gold, 0.18)); b.position.set(p.x, p.h / 2, 0); w.scene.add(b);
    const tex = paintedTexture('num' + p.place, 256, 128, (c) => { c.clearRect(0, 0, 256, 128); c.fillStyle = INK; c.font = '900 84px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.place, 128, 68); }, { repeat: false });
    const n = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); n.position.set(p.x, p.h / 2, 0.41); w.scene.add(n);
  }
}
function lam(c, e = 0) { return new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e }); }
function medal(p) { // round badge: profile crop (or a letter) in a gold ring
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.CircleGeometry(0.27, 40), new THREE.MeshBasicMaterial({ color: p.gold })); g.add(ring);
  let mat;
  if (p.av) { const raw = Uint8Array.from(atob(AV[p.av]), (ch) => ch.charCodeAt(0)); const t = new THREE.DataTexture(raw, 128, 128, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; mat = new THREE.MeshBasicMaterial({ map: t, transparent: true }); }
  else { const t = paintedTexture('let' + p.letter, 256, 256, (c) => { c.fillStyle = '#2f8fd0'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '900 150px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.letter, 128, 138); }, { repeat: false }); mat = new THREE.MeshBasicMaterial({ map: t, transparent: true }); }
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.23, 40), mat); face.position.z = 0.01; g.add(face);
  return g;
}
function winner(w, i, pose = 'cheer') { const p = WIN[i]; return card(w, p.look, [p.x, p.h, 0.05], pose, 'happy'); }
function nameSign(w, i) { const p = WIN[i]; const y = p.h + 2.35;
  const s = sign(w, [[p.user, INK, p.user.length > 16 ? 44 : p.user.length > 12 ? 52 : 66], ['"' + p.ans + '"', '#2f9f5a', 52], [p.place + ' PLACE', RED, 62]], [p.x + 0.12, y, 0], [1.5, 0.72], '#fff6e0');
  const m = medal(p); m.position.set(p.x - 0.78, y + 0.08, 0.03); w.scene.add(m); return s; }
const podFrame = (cards, x, y) => [...cards, [x - 0.95, y, 0], [x + 0.9, y, 0]];
function one(i) { return (s) => { const w = desert(); podium(w); const c = winner(w, i); nameSign(w, i); const p = WIN[i];
  const F = podFrame([c, [p.x, p.h + 0.05, 0.4]], p.x, p.h + 2.75);
  move(w, frameShot(F, { size: 'full', yaw: 0.14, fov: 58 }), frameShot(F, { size: 'full', yaw: -0.1, fov: 52 }), 0.45, 0.9); return w; }; }
const SHOTS = onWords(WORDS, [
  { word: 0, build(s) { const w = desert(); const h = card(w, HERO, [-0.45, 0, 0.3], 'wave', 'happy'); cookies(w, [0.75, 0, 0.1]);
    const a = sign(w, [['WINNERS!', RED, 110], ['COOKIE PUZZLE', INK, 62]], [0.55, 2.55, -0.2], [1.3, 0.66], GOLD); w.onUpdate(pop(a, 0.05));
    h.swaps([{ t: at(5)(s), pose: 'cheer', expr: 'happy' }]);
    const F = [h, [1.25, 2.95, 0], [-0.9, 2.9, 0]];
    move(w, frameShot(F, { size: 'full', yaw: 0.16, fov: 70 }), frameShot(F, { size: 'full', yaw: -0.06, fov: 60 }), 0.5, 1.2); return w; } },
  { word: 7, build(s) { const w = desert(); const h = card(w, HERO, [-0.45, 0, 0.4], 'point', 'happy'); const b = gapBoard(); b.scale.setScalar(1.05); b.position.set(0, 2.85, -0.25); w.scene.add(b);
    h.swaps([{ t: at(13)(s), pose: 'thumb', expr: 'smug' }]);
    const F = [h, [1.0, 3.5, -0.25], [-1.0, 3.5, -0.25]];
    move(w, frameShot(F, { size: 'full', yaw: 0.1, fov: 70 }), frameShot(F, { size: 'full', yaw: -0.08, fov: 64 }), 0.6, 2.5); return w; } },
  { word: 18, build(s) { const w = desert(); podium(w); const h = card(w, HERO, [0, 0.7, 0.05], 'point', 'happy'); sign(w, [['TODAY\u2019S', INK, 100], ['TOP 3', RED, 130]], [0, 3.0, 0], [1.4, 0.75], GOLD);
    const F = [h, [-1.3, 0.3, 0.4], [1.3, 0.3, 0.4], [0, 3.35, 0]];
    move(w, frameShot(F, { size: 'wide', yaw: -0.14, fov: 62 }), frameShot(F, { size: 'wide', yaw: 0.06, fov: 56 }), 0.45, 0.8); return w; } },
  { word: 22, build: one(2) },
  { word: 27, build: one(1) },
  { word: 32, build: one(0) },
  { word: 39, build(s) { const w = desert(); podium(w); const cs = [0, 1, 2].map((i) => winner(w, i));
    sign(w, [['AND MANY MORE', INK, 82], ['GOT IT RIGHT!', RED, 88]], [0, 3.35, 0], [1.9, 0.8], GOLD); cs[1].swaps([{ t: 1, pose: 'wave' }]);
    const F = [...cs, [-1.4, 0.3, 0.4], [1.4, 0.3, 0.4], [0, 3.75, 0]];
    move(w, frameShot(F, { size: 'wide', yaw: 0.12, fov: 70 }), frameShot(F, { size: 'wide', yaw: -0.1, fov: 62 }), 0.45, 1.3); return w; } },
  { word: 49, build(s) { const w = desert(); const h = card(w, HERO, [-0.6, 0, 0.3], 'point', 'happy'); const p = card(w, PAL, [0.65, 0, 0.15], 'wave', 'happy');
    sign(w, [['NEW PUZZLE', INK, 90], ['TODAY 8 AM', RED, 80]], [0, 3.0, -0.3], [1.6, 0.7]); const f = sign(w, [['COMMENT FIRST', INK, 74], ['GET FEATURED', RED, 74]], [0, 2.22, -0.3], [1.6, 0.68], GOLD);
    const t = at(54)(s); w.onUpdate(pop(f, t)); p.swaps([{ t, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.3, 0]], { size: 'full', yaw: 0.12, fov: 74 }), frameShot([h, p, [0, 3.2, 0]], { size: 'full', yaw: -0.1, fov: 66 }), 0.45, 1.4); return w; } },
  { word: 62, build(s) { const w = room(); const h = card(w, HERO, [0, 0, 0.3], 'thumb', 'happy'); sign(w, [['FOLLOW', RED, 130], ['SO YOU DON\u2019T MISS IT', INK, 54]], [0, 2.4, -0.6], [1.6, 0.75], GOLD);
    move(w, frameShot([h], { size: 'medium', yaw: 0.2 }), frameShot([h], { size: 'close', yaw: -0.08 }), 0.45, 0.8); return w; } },
]);
const CAP = { 3: '@mazi_3210', 4: '@gfrancesca_tomasi', 5: '@connoralina483' };
SHOTS.forEach((s, i) => { if (CAP[i]) s.caption = CAP[i]; });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, caption: s.caption, build: () => s.build(s) })) });
