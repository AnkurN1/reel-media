import { buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
const INK = PALETTE.ink, RED = '#c81e1e', GOLD = '#ffe14a';
const at = (i) => (s) => wordAt(WORDS, s, i);
function room() { const w = new World({ grade: 'interior' }); buildRoom(w, { poolAt: [-1.6, -0.6] }); w.scene.add(new THREE.HemisphereLight('#fff4ea', '#8a5a50', 1.0)); return w; }
function desert(opts = {}) { const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 3.4]], ...opts }); fitSun(d.sun, [0, 0], 12); return w; }
function sign(w, lines, pos, size = [1.5, 0.68], bg = '#fff6e0') { const p = makePoster({ lines, w: size[0], h: size[1], post: false, bg }); p.position.set(...pos); w.scene.add(p); return p; }
function move(w, A, B, tm = 0.7, dur = 1.1) { w.cameraFn = keyedCamera([{ t: 0, ...A }, { t: Math.max(0.45, tm), ...A, ease: 'linear' }, { t: Math.max(0.45, tm) + dur, ...B }], { drift: [0.03, 0, -0.05], wobble: 0.14 }); }
const pop = (p, t0) => (x) => { const k = Math.min(1, Math.max(0, (x - t0) / 0.25)); p.visible = x >= t0; p.scale.setScalar(Math.max(0.01, k) * (1 + 0.25 * Math.sin(k * Math.PI))); };
const HERO = { id: 'hero', body: '#2f6fe0', pattern: ['collar', 'buttons'], hair: 'tuft', turn: 0.3 };
const PAL = { id: 'pal', body: PALETTE.outfitOrange, pattern: ['vest'], hat: 'cap', hatColor: PALETTE.hatRed, turn: 0.4 };
const ROMAN = { id: 'roman', body: '#f4efe2', pattern: ['belt'], hair: 'curls', turn: 0.35 };
const CAESAR = { id: 'caesar', body: '#f4efe2', pattern: ['belt', 'collar'], hair: 'part', turn: 0.3 };
const JL = { id: 'janusL', body: '#e8dcc0', pattern: ['belt'], hair: 'curls', turn: -0.75 };
const JR = { id: 'janusR', body: '#e8dcc0', pattern: ['belt'], hair: 'curls', turn: 0.75 };
const card = (w, cfg, pos, pose = 'stand', expr = 'neutral', name) => w.addCard(new Card(cfg, { pose, expr, name: name || cfg.id })).at(...pos);
const exportFilm = (SHOTS) => film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
function temple(w, pos, s = 1) { const g = new THREE.Group(); const m = lambert('#efe6d2');
  for (const x of [-1.5, -0.5, 0.5, 1.5]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 2.6, 14), m); c.position.set(x, 1.45, 0); g.add(c); }
  const base = new THREE.Mesh(roundedBox(3.8, 0.3, 1.3, 0.04), m); base.position.y = 0.15; g.add(base);
  const top = new THREE.Mesh(roundedBox(3.8, 0.3, 1.3, 0.04), m); top.position.y = 2.9; g.add(top);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 1.0, 3.9, 3, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 6), lambert('#c8553a')); roof.scale.set(1, 0.55, 0.62); roof.position.y = 3.35; g.add(roof);
  g.scale.setScalar(s); g.position.set(...pos); w.scene.add(g); return g; }
function arch(w, pos) { const g = new THREE.Group(); const m = lambert('#d9c9a3');
  for (const x of [-0.75, 0.75]) { const c = new THREE.Mesh(roundedBox(0.3, 2.4, 0.4, 0.04), m); c.position.set(x, 1.2, 0); g.add(c); }
  const l = new THREE.Mesh(roundedBox(1.9, 0.35, 0.45, 0.04), m); l.position.y = 2.55; g.add(l);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), lambert('#ffe9a8', { emissive: '#ffe9a8', emissiveIntensity: 0.6 })); door.position.set(0, 1.2, -0.05); g.add(door);
  g.position.set(...pos); w.scene.add(g); return g; }
function fireworks(w, t0, t1) { for (const [x, y, c, d] of [[-1.0, 3.9, '#ff5ab0', 0], [1.1, 4.2, '#ffe14a', 0.35], [0.1, 4.6, '#5ad1ff', 0.7]])
  w.scene.add(soundRings({ at: [x, y, -1.5], t0: t0 + d, t1, every: 1.1, r0: 0.1, r1: 1.2, life: 0.8, color: c })); }

const SHOTS = onWords(WORDS, [
  // 0 hook: December means ten... 12th month?
  { word: 0, build(s) { const w = desert(); const h = card(w, HERO, [-0.45, 0, 0.35], 'shrug', 'surprised');
    const a = sign(w, [['DECEMBER', INK, 96], ['= TEN?!', RED, 120]], [0.35, 2.75, -0.3], [1.35, 0.72], GOLD); w.onUpdate(pop(a, 0.0));
    const b = sign(w, [['12TH', RED, 110], ['MONTH', INK, 70]], [0.6, 1.75, -0.2], [0.85, 0.62]); w.onUpdate(pop(b, at(8)(s)));
    h.swaps([{ t: at(3)(s), pose: 'point', expr: 'neutral' }]);
    move(w, frameShot([h, [1.1, 3.15, -0.3], [-0.9, 3.0, 0]], { size: 'full', yaw: 0.15, fov: 64 }), frameShot([h, [1.1, 3.15, -0.3], [-0.9, 3.0, 0]], { size: 'full', yaw: -0.06, fov: 56 }), 0.5, 1.4); return w; } },
  // 1 ancient Rome: year started in March
  { word: 10, build(s) { const w = desert({ sunset: true }); temple(w, [0.3, 0, -2.4], 1.0); const r = card(w, ROMAN, [-0.6, 0, 0.5], 'point', 'happy');
    const a = sign(w, [['ANCIENT', INK, 80], ['ROME', RED, 120]], [-0.6, 2.6, 0.1], [1.0, 0.64], GOLD); w.onUpdate(pop(a, at(11)(s)));
    const b = sign(w, [['NEW YEAR =', INK, 70], ['MARCH', RED, 110]], [0.7, 2.0, 0.0], [1.1, 0.62]); w.onUpdate(pop(b, at(17)(s)));
    move(w, frameShot([r, [2.2, 3.8, -2.4], [-1.6, 0, -2.4], [0.7, 2.4, 0]], { size: 'full', angle: 'low', yaw: 0.15, fov: 70 }), frameShot([r, [2.2, 3.8, -2.4], [-1.6, 0, -2.4], [0.7, 2.4, 0]], { size: 'full', angle: 'low', yaw: -0.08, fov: 64 }), 0.5, 1.6); return w; } },
  // 2 September 7, October 8, December 10
  { word: 18, build(s) { const w = room(); const h = card(w, HERO, [-0.5, 0, 0.35], 'point', 'surprised');
    const A = [[['SEPTEM', INK, 80], ['= 7', RED, 110]], [['OCTO', INK, 80], ['= 8', RED, 110]], [['DECEM', INK, 80], ['= 10', RED, 110]]];
    const T = [at(19)(s), at(23)(s), at(27)(s)];
    A.forEach((l, i) => { const p = sign(w, l, [0.55, 2.95 - i * 0.72, -0.1], [0.95, 0.64], i === 2 ? GOLD : '#fff6e0'); w.onUpdate(pop(p, T[i])); });
    h.swaps([{ t: T[2], pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, [1.1, 3.3, -0.1], [-1.0, 2.9, 0]], { size: 'full', yaw: -0.12, fov: 64 }), frameShot([h, [1.1, 3.3, -0.1], [-1.0, 2.9, 0]], { size: 'full', yaw: 0.1, fov: 58 }), 0.5, 1.6); return w; } },
  // 3 Julius Caesar's brand new calendar
  { word: 30, build(s) { const w = desert(); temple(w, [0.0, 0, -3.0], 1.1); const c = card(w, CAESAR, [-0.4, 0, 0.4], 'hips', 'smug');
    const n = sign(w, [['JULIUS', INK, 80], ['CAESAR', RED, 100]], [-0.4, 2.6, 0.0], [1.05, 0.64], GOLD); w.onUpdate(pop(n, at(31)(s)));
    const k = sign(w, [['NEW', RED, 90], ['CALENDAR', INK, 70]], [0.62, 1.85, 0.1], [0.95, 0.62]); w.onUpdate(pop(k, at(36)(s)));
    c.swaps([{ t: at(36)(s), pose: 'point', expr: 'happy' }]);
    move(w, frameShot([c, [1.2, 2.6, 0.1], [-1.0, 3.0, 0]], { size: 'full', angle: 'low', yaw: 0.2, fov: 64 }), frameShot([c, [1.2, 2.6, 0.1], [-1.0, 3.0, 0]], { size: 'full', angle: 'low', yaw: 0.0, fov: 58 }), 0.4, 1.2); return w; } },
  // 4 January 1st = start of the year
  { word: 38, build(s) { const w = desert({ night: true }); fireworks(w, at(43)(s) - 0.3, 3);
    const h = card(w, HERO, [-0.42, 0, 0.3], 'cheer', 'happy'); const p = card(w, PAL, [0.42, 0, 0.2], 'cheer', 'happy');
    const a = sign(w, [['JANUARY 1', RED, 100], ['= NEW YEAR!', INK, 76]], [0, 2.8, -0.4], [1.5, 0.68], GOLD); w.onUpdate(pop(a, at(39)(s)));
    move(w, frameShot([h, p, [0, 3.2, -0.4]], { size: 'full', angle: 'low', yaw: -0.12, fov: 66 }), frameShot([h, p, [0, 3.2, -0.4]], { size: 'full', angle: 'low', yaw: 0.1, fov: 60 }), 0.4, 1.4); return w; } },
  // 5 named after Janus, god of doorways and beginnings
  { word: 47, build(s) { const w = desert({ sunset: true }); arch(w, [0.45, 0, -0.6]); const r = card(w, ROMAN, [-0.65, 0, 0.4], 'point', 'happy');
    const a = sign(w, [['JANUS', RED, 120]], [0.45, 3.2, -0.6], [1.0, 0.42], GOLD); w.onUpdate(pop(a, at(51)(s)));
    const b = sign(w, [['GOD OF', INK, 70], ['DOORWAYS', RED, 80]], [-0.55, 2.45, 0.0], [1.0, 0.62]); w.onUpdate(pop(b, at(56)(s)));
    move(w, frameShot([r, [1.4, 3.5, -0.6], [-1.1, 3.0, 0]], { size: 'full', yaw: 0.15, fov: 68 }), frameShot([r, [1.4, 3.5, -0.6], [-1.1, 3.0, 0]], { size: 'full', yaw: -0.08, fov: 62 }), 0.4, 1.6); return w; } },
  // 6 two faces: back at the old year, ahead to the new
  { word: 59, build(s) { const w = desert({ sunset: true }); const L = card(w, JL, [-0.13, 0, 0.3], 'stand', 'neutral', 'jl'); const R = card(w, JR, [0.13, 0, 0.31], 'stand', 'neutral', 'jr');
    const a = sign(w, [['TWO FACES', RED, 96]], [0, 2.75, -0.5], [1.3, 0.42], GOLD); w.onUpdate(pop(a, at(61)(s)));
    const b = sign(w, [['← OLD YEAR', INK, 66]], [-0.8, 2.15, -0.4], [0.95, 0.36]); w.onUpdate(pop(b, at(65)(s)));
    const c = sign(w, [['NEW YEAR →', RED, 66]], [0.8, 2.15, -0.4], [0.95, 0.36], GOLD); w.onUpdate(pop(c, at(73)(s)));
    L.swaps([{ t: at(63)(s), expr: 'smug', pose: 'point' }]); R.swaps([{ t: at(71)(s), expr: 'happy', pose: 'point' }]);
    move(w, frameShot([L, R, [1.3, 3.0, -0.5], [-1.3, 3.0, -0.5]], { size: 'full', yaw: 0.1, fov: 64 }), frameShot([L, R, [1.3, 3.0, -0.5], [-1.3, 3.0, -0.5]], { size: 'full', yaw: -0.1, fov: 58 }), 0.5, 1.8); return w; } },
  // 7 You see: every New Year you do what Janus does
  { word: 78, build(s) { const w = desert({ night: true }); fireworks(w, 0.2, 3); const h = card(w, HERO, [0, 0, 0.3], 'shrug', 'smug');
    const a = sign(w, [['LOOK BACK...', INK, 70], ['LOOK AHEAD!', RED, 74]], [0, 2.45, -0.6], [1.4, 0.66], GOLD); w.onUpdate(pop(a, at(80)(s)));
    h.swaps([{ t: at(85)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, [0, 2.8, -0.6]], { size: 'medium', yaw: -0.2 }), frameShot([h, [0, 2.8, -0.6]], { size: 'medium', yaw: 0.1 }), 0.4, 1.4); return w; } },
  // 8 CTA
  { word: 89, build(s) { const w = desert(); const h = card(w, HERO, [-0.38, 0, 0.3], 'point', 'happy'); const p = card(w, PAL, [0.42, 0, 0.2], 'wave', 'happy');
    sign(w, [['DID YOU KNOW?', INK, 76], ['DECEMBER = 10', RED, 76]], [0, 2.85, -0.4], [1.6, 0.68], GOLD);
    const f = sign(w, [['FOLLOW', INK, 90], ['FOR MORE', RED, 80]], [0, 2.15, -0.35], [1.2, 0.6]); w.onUpdate(pop(f, at(103)(s)));
    p.swaps([{ t: at(97)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.2, -0.4]], { size: 'full', yaw: -0.12, fov: 70 }), frameShot([h, p, [0, 3.2, -0.4]], { size: 'full', yaw: 0.1, fov: 62 }), 0.5, 1.4); return w; } },
]);
export default exportFilm(SHOTS);
