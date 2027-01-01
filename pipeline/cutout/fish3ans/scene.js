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


const GRAMPS = { id: 'gramps', body: '#6b4fa0', pattern: ['vest'], hat: 'cap', hatColor: '#8a8f9c', turn: 0.3 };
const KID = { id: 'kid', body: '#2fa05a', pattern: ['collar'], hair: 'curls', turn: 0.3 };
function famBoard() {
  const tex = paintedTexture('famb', 1024, 700, (c) => {
    c.fillStyle = '#fff6e0'; c.fillRect(0, 0, 1024, 700); c.lineWidth = 22; c.strokeStyle = INK; c.strokeRect(11, 11, 1002, 678);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const xs = [190, 512, 834], y = 330, lab = ['GRANDPA', 'DAD', 'KID'], col = ['#6b4fa0', '#2f6fe0', '#2fa05a'];
    for (let i = 0; i < 3; i++) { c.fillStyle = col[i]; c.beginPath(); c.arc(xs[i], y, 78, 0, 7); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#fff'; c.font = '900 90px Montserrat'; c.fillText(String(i + 1), xs[i], y + 4); c.fillStyle = INK; c.font = '900 50px Montserrat'; c.fillText(lab[i], xs[i], y + 125); }
    c.lineWidth = 12; c.strokeStyle = '#d4751a'; c.beginPath(); c.moveTo(150, 215); c.lineTo(150, 175); c.lineTo(552, 175); c.lineTo(552, 215); c.stroke();
    c.fillStyle = '#d4751a'; c.font = '900 56px Montserrat'; c.fillText('2 FATHERS', 351, 120);
    c.strokeStyle = '#2f9f5a'; c.beginPath(); c.moveTo(472, 520); c.lineTo(472, 560); c.lineTo(874, 560); c.lineTo(874, 520); c.stroke();
    c.fillStyle = '#2f9f5a'; c.fillText('2 SONS', 673, 615);
  }, { repeat: false });
  return new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), new THREE.MeshBasicMaterial({ map: tex }));
}
const SHOTS = onWords(WORDS, [
  { word: 0, build(s) { const w = desert(); const h = card(w, HERO, [-0.5, 0, 0.3], 'wave', 'happy');
    FC.forEach((c, i) => { const f = fish(w, [0.45 + i * 0.35, 1.0 + i * 0.25, 0.1], c, 0.9); w.onUpdate(bob(f, 1.0 + i * 0.25, i)); });
    const a = sign(w, [['THE ANSWER', INK, 90], ['DID YOU GET IT?', RED, 60]], [0.3, 2.7, -0.2], [1.3, 0.62], GOLD); w.onUpdate(pop(a, 0.05));
    h.swaps([{ t: at(3)(s), pose: 'point', expr: 'smug' }]);
    const F = [h, [1.3, 3.0, 0], [-1.0, 2.9, 0]];
    move(w, frameShot(F, { size: 'full', yaw: 0.16, fov: 70 }), frameShot(F, { size: 'full', yaw: -0.06, fov: 60 }), 0.4, 1.4); return w; } },
  { word: 8, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [-0.45, 0, 0.3], 'point', 'happy'); const p = card(w, PAL, [0.45, 0, 0.2], 'thumb', 'happy');
    const a = sign(w, [['2 FATHERS', INK, 100]], [0, 3.0, -0.4], [1.4, 0.5]); const b = sign(w, [['+ 2 SONS', RED, 100]], [0, 2.42, -0.4], [1.4, 0.5], GOLD);
    w.onUpdate(pop(a, at(9)(s) - 0.1)); w.onUpdate(pop(b, at(11)(s))); const f = sign(w, [['3 FISH', INK, 90]], [0, 1.9, -0.6], [0.9, 0.36]); w.onUpdate(pop(f, at(18)(s)));
    move(w, frameShot([h, p, [0, 3.3, -0.4]], { size: 'full', yaw: -0.12, fov: 72 }), frameShot([h, p, [0, 3.3, -0.4]], { size: 'full', yaw: 0.1, fov: 64 }), 0.3, 2.4); return w; } },
  { word: 20, build(s) { const w = room(); const h = card(w, HERO, [-0.45, 0, 0.3], 'raise', 'neutral');
    const a = sign(w, [['EACH GETS', INK, 74], ['1 WHOLE FISH', RED, 80]], [0.4, 2.75, -0.4], [1.3, 0.64]); w.onUpdate(pop(a, 0.05));
    const b = sign(w, [['HOW?!', RED, 150]], [0.4, 1.95, -0.4], [1.1, 0.56], GOLD); w.onUpdate(pop(b, at(28)(s)));
    w.scene.add(soundRings({ at: [0.4, 1.95, -0.3], t0: at(28)(s), t1: at(28)(s) + 0.8, every: 0.6, r0: 0.6, r1: 1.5, life: 0.6, color: '#ffffff' }));
    h.swaps([{ t: at(26)(s), pose: 'shrug', expr: 'surprised' }]);
    const F = [h, [1.15, 3.1, -0.4], [-0.9, 2.9, 0]];
    move(w, frameShot(F, { size: 'full', angle: 'low', yaw: 0.2, fov: 68 }), frameShot(F, { size: 'full', angle: 'low', yaw: -0.05, fov: 60 }), 0.5, 2.0); return w; } },
  { word: 29, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [-0.45, 0, 0.3], 'shrug', 'surprised');
    const a = sign(w, [['4 PEOPLE?', INK, 120], ['SOMEONE HUNGRY?', INK, 54]], [0.55, 2.7, -0.2], [1.3, 0.62], '#fff6e0');
    const c = sign(w, [['NOPE!', RED, 130], ["THAT'S THE TRAP", INK, 60]], [0.55, 1.95, -0.15], [1.3, 0.66], GOLD);
    w.onUpdate(pop(a, at(33)(s) - 0.1)); w.onUpdate(pop(c, at(39)(s)));
    h.swaps([{ t: at(39)(s), pose: 'point', expr: 'smug' }]);
    const F = [h, [1.4, 2.95, 0], [-0.9, 2.9, 0]];
    move(w, frameShot(F, { size: 'full', angle: 'low', yaw: 0.2, fov: 68 }), frameShot(F, { size: 'full', angle: 'low', yaw: -0.05, fov: 60 }), 0.5, 2.6); return w; } },
  { word: 42, build(s) { const w = room(); const h = card(w, HERO, [0, 0, 0.3], 'hips', 'smug'); const t = at(46)(s);
    const a = sign(w, [['THE ANSWER IS', INK, 80], ['...', RED, 100]], [0, 2.4, -0.6], [1.6, 0.75]); const b = sign(w, [['ONLY', INK, 90], ['3 PEOPLE!', RED, 130]], [0, 2.45, -0.55], [1.5, 0.95], GOLD);
    w.onUpdate((x) => { a.visible = x < t; }); w.onUpdate(pop(b, t)); h.swaps([{ t, pose: 'cheer', expr: 'happy' }]);
    w.scene.add(soundRings({ at: [0, 2.45, -0.45], t0: t, t1: t + 0.8, every: 0.5, r0: 0.7, r1: 1.6, life: 0.6, color: '#ffffff' }));
    move(w, frameShot([h], { size: 'medium', yaw: -0.25 }), frameShot([h], { size: 'medium', yaw: 0.14 }), 0.45, 0.9); return w; } },
  { word: 49, build(s) { const w = desert(); const g = card(w, GRAMPS, [-0.68, 0, 0.2], 'stand', 'happy'); const d = card(w, HERO, [0.0, 0, 0.3], 'stand', 'happy'); const k = card(w, KID, [0.62, 0, 0.35], 'stand', 'happy');
    k.group.scale.setScalar(0.72);
    const l1 = sign(w, [['GRANDPA', INK, 80]], [-0.68, 2.2, 0.0], [0.72, 0.28], GOLD); const l2 = sign(w, [['DAD', INK, 80]], [0.0, 2.2, 0.0], [0.5, 0.28], GOLD); const l3 = sign(w, [['KID', INK, 80]], [0.66, 1.62, 0.1], [0.5, 0.28], GOLD);
    w.onUpdate(pop(l1, at(50)(s))); w.onUpdate(pop(l2, at(52)(s))); w.onUpdate(pop(l3, at(55)(s)));
    g.swaps([{ t: at(50)(s), pose: 'wave' }]); d.swaps([{ t: at(52)(s), pose: 'wave' }]); k.swaps([{ t: at(55)(s), pose: 'cheer' }]);
    const F = [g, d, [1.0, 2.35, 0.3], [-1.05, 2.35, 0.2], [0.95, 0.1, 0.35]];
    move(w, frameShot(F, { size: 'full', yaw: 0.06, fov: 76 }), frameShot(F, { size: 'full', yaw: -0.04, fov: 70 }), 0.4, 1.6); return w; } },
  { word: 56, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [-0.5, 0, 0.45], 'point', 'happy'); const b = famBoard(); b.position.set(0.05, 2.85, -0.25); w.scene.add(b);
    FC.forEach((c, i) => { const f = fish(w, [0.3 + i * 0.4, 1.35, 0.1], c, 0.6); w.onUpdate(pop(f, at(73)(s) + i * 0.15)); });
    h.swaps([{ t: at(63)(s), pose: 'raise', expr: 'smug' }, { t: at(71)(s), pose: 'cheer', expr: 'happy' }]);
    const F = [h, [1.05, 3.55, -0.25], [-1.0, 3.55, -0.25]];
    move(w, frameShot(F, { size: 'full', yaw: 0.1, fov: 70 }), frameShot(F, { size: 'full', yaw: -0.08, fov: 64 }), 0.6, 4.6); return w; } },
  { word: 75, build(s) { const w = desert({ sunset: true }); const g = podium(w); g.position.set(0.3, 0, -0.4); w.scene.add(g);
    const h = card(w, HERO, [-1.12, 0, 0.5], 'point', 'happy');
    sign(w, [['WINNERS FEATURED', INK, 62], ['FROM TOMORROW', RED, 70]], [0.1, 2.75, -0.4], [1.9, 0.74], GOLD);
    const c = sign(w, [['COMMENT FAST!', RED, 80]], [0.1, 2.12, -0.4], [1.6, 0.46], '#fff6e0'); w.onUpdate(pop(c, at(81)(s)));
    h.swaps([{ t: at(81)(s), pose: 'cheer', expr: 'happy' }]);
    w.onUpdate((x) => { for (const n of [1, 2, 3]) { const q = g.userData['q' + n]; q.position.y = { 1: 0.9, 2: 0.62, 3: 0.42 }[n] + 0.55 + 0.05 * Math.sin(x * 4 + n); } });
    const F = [h, [1.2, 3.15, -0.4], [-1.0, 3.15, -0.4], [1.2, 0.2, -0.4]];
    move(w, frameShot(F, { size: 'full', yaw: 0.1, fov: 72 }), frameShot(F, { size: 'full', yaw: -0.08, fov: 66 }), 0.6, 1.6); return w; } },
  { word: 83, build(s) { const w = desert(); const h = card(w, HERO, [-0.6, 0, 0.3], 'point', 'happy'); const p = card(w, PAL, [0.65, 0, 0.15], 'wave', 'happy');
    sign(w, [['NEW PUZZLE', INK, 90], ['TOMORROW 8 AM', RED, 74]], [0, 3.0, -0.3], [1.6, 0.7]); const f = sign(w, [['FIRST 3 CORRECT', INK, 66], ['ON THE PODIUM', RED, 70]], [0, 2.22, -0.3], [1.6, 0.68], GOLD);
    const t = at(89)(s); w.onUpdate(pop(f, t)); p.swaps([{ t, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.3, 0]], { size: 'full', yaw: 0.12, fov: 74 }), frameShot([h, p, [0, 3.2, 0]], { size: 'full', yaw: -0.1, fov: 66 }), 0.45, 1.4); return w; } },
  { word: 97, build(s) { const w = room(); const h = card(w, HERO, [0, 0, 0.3], 'thumb', 'happy'); sign(w, [['FOLLOW', RED, 130], ['SO YOU DON\u2019T MISS IT', INK, 54]], [0, 2.4, -0.6], [1.6, 0.75], GOLD);
    move(w, frameShot([h], { size: 'medium', yaw: 0.2 }), frameShot([h], { size: 'close', yaw: -0.08 }), 0.45, 0.8); return w; } },
]);
export default exportFilm(SHOTS);
