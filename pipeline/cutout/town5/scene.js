import { buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert, paintedTexture } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
const INK = PALETTE.ink, RED = '#c81e1e', GOLD = '#ffe14a', ICE = '#bfe8ff';
const at = (i) => (s) => wordAt(WORDS, s, i);
function room() { const w = new World({ grade: 'interior' }); buildRoom(w, { poolAt: [-1.6, -0.6] }); w.scene.add(new THREE.HemisphereLight('#fff4ea', '#8a5a50', 1.0)); return w; }
function town(opts = {}) { const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 3.4]], ...opts }); fitSun(d.sun, [0, 0], 12); return w; }
function sign(w, lines, pos, size = [1.5, 0.68], bg = '#fff6e0') { const p = makePoster({ lines, w: size[0], h: size[1], post: false, bg }); p.position.set(...pos); w.scene.add(p); return p; }
function move(w, A, B, tm = 0.7, dur = 1.1) { w.cameraFn = keyedCamera([{ t: 0, ...A }, { t: Math.max(0.45, tm), ...A, ease: 'linear' }, { t: Math.max(0.45, tm) + dur, ...B }], { drift: [0.03, 0, -0.05], wobble: 0.14 }); }
const pop = (p, t0) => (x) => { const k = Math.min(1, Math.max(0, (x - t0) / 0.25)); p.visible = x >= t0; p.scale.setScalar(Math.max(0.01, k) * (1 + 0.25 * Math.sin(k * Math.PI))); };
const hideAt = (p, t1) => (x) => { if (x >= t1) p.visible = false; };
const PIP = { id: 'pip', body: '#2f6fe0', pattern: ['collar', 'buttons'], hair: 'tuft', turn: 0.3 };
const PAL = { id: 'pal', body: PALETTE.outfitOrange, pattern: ['vest'], hat: 'cap', hatColor: PALETTE.hatRed, turn: 0.4 };
const MUM = { id: 'mum', body: '#e85d9a', pattern: ['belt'], hair: 'curls', turn: 0.35 };
const BAKER = { id: 'baker', body: '#f4f1ea', pattern: ['buttons'], hat: 'cap', hatColor: '#ffffff', turn: 0.35 };
const DRIVER = { id: 'driver', body: '#2e7d4f', pattern: ['tie'], tie: INK, hat: 'cap', hatColor: '#2b4fa0', turn: 0.35 };
const MAYOR = { id: 'mayor', body: '#2b2d42', pattern: ['pinstripe', 'tie', 'collar'], tie: RED, hair: 'part', turn: 0.3 };
const GRAN = { id: 'gran', body: '#7a5aa8', pattern: ['stripes'], hair: 'curls', turn: 0.35 };
const T1 = { id: 't1', body: PALETTE.outfitTeal, pattern: ['tie', 'buttons'], tie: INK, hair: 'tuft', turn: 0.4 };
const T2 = { id: 't2', body: '#d0453a', pattern: ['vest'], hair: 'curls', turn: 0.4 };
const card = (w, cfg, pos, pose = 'stand', expr = 'neutral', name) => w.addCard(new Card(cfg, { pose, expr, name: name || cfg.id })).at(...pos);
const kid = (w, pos, pose = 'stand', expr = 'neutral') => { const c = card(w, PIP, pos, pose, expr); c.group.scale.setScalar(0.82); return c; };
const exportFilm = (SHOTS) => film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
function freeze(w, cards, t0, at3 = [0, 2.2, 0]) { for (const c of cards) c.swaps([{ t: t0, pose: 'stunned', expr: 'stunned' }]);
  w.scene.add(soundRings({ at: at3, t0, t1: t0 + 0.6, every: 0.3, r0: 0.4, r1: 1.8, life: 0.6, color: ICE })); }
function cake() { const g = new THREE.Group(); const C = ['#ffb3c8', '#fff3e6', '#ff8fb0']; const R = [1.0, 0.75, 0.5]; let y = 0;
  R.forEach((r, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.55, 28), lambert(C[i], { emissive: C[i], emissiveIntensity: 0.35 })); m.position.y = y + 0.275; g.add(m);
    const ic = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 8, 28), lambert('#ffffff')); ic.rotation.x = Math.PI / 2; ic.position.y = y + 0.55; g.add(ic); y += 0.55; });
  for (let k = 0; k < 5; k++) { const a = k * 1.256; const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 8), lambert(['#2f6fe0', '#ffe14a', '#2e9e5b'][k % 3])); cd.position.set(Math.cos(a) * 0.3, y + 0.15, Math.sin(a) * 0.3); g.add(cd);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), lambert('#ffb238', { emissive: '#ffb238', emissiveIntensity: 0.8 })); fl.position.set(Math.cos(a) * 0.3, y + 0.35, Math.sin(a) * 0.3); g.add(fl); }
  return g; }
function pan() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.06, 20), lambert('#2a2a30')); g.add(b);
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.06), lambert('#5a3a20')); h.position.x = 0.38; g.add(h);
  const egg = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8).scale(1, 0.35, 1), lambert('#ffd23a')); egg.position.y = 0.35; g.add(egg); g.userData.egg = egg; return g; }
function bus() { const g = new THREE.Group(); const b = new THREE.Mesh(roundedBox(4.2, 1.8, 1.6, 0.18), lambert('#f2c230')); b.position.y = 1.2; g.add(b);
  for (let i = 0; i < 4; i++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.55), lambert('#bfe3ff')); wn.position.set(-1.4 + i * 0.95, 1.5, 0.81); g.add(wn); }
  for (const x of [-1.3, 1.3]) for (const z of [-0.8, 0.8]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 16), lambert('#1a1a1a')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.32, z); g.add(wh); }
  return g; }
function bread(w, pos) { const g = new THREE.Group(); const t = new THREE.Mesh(roundedBox(1.2, 0.08, 0.6, 0.03), lambert('#a8683a')); t.position.y = 0.86; g.add(t);
  for (const x of [-0.42, 0.42]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.86, 8), lambert('#7a4a28')); l.position.set(x, 0.43, 0); g.add(l); }
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10).scale(1.4, 0.8, 0.9), lambert('#d99a4e')); b.position.set(-0.35 + i * 0.35, 1.0, 0); g.add(b); }
  g.position.set(...pos); w.scene.add(g); return g; }
function bannerNY(w, pos) { return sign(w, [['HAPPY', INK, 90], ['NEW YEAR!', RED, 100]], pos, [1.6, 0.68], GOLD); }
function fireworks(w, t0, t1) { for (const [x, y, c, d] of [[-1.2, 4.6, '#ff5ab0', 0], [1.3, 5.0, '#ffe14a', 0.4], [0.1, 5.4, '#5ad1ff', 0.8], [-0.6, 4.2, '#7dff8a', 1.2]])
  w.scene.add(soundRings({ at: [x, y, -2], t0: t0 + d, t1, every: 1.4, r0: 0.1, r1: 1.4, life: 0.9, color: c })); }

const SHOTS = onWords(WORDS, [
  // 0 rule on frame 1: say 5 more minutes -> everyone freezes
  { word: 0, build(s) { const w = town(); const p = kid(w, [0.0, 0, 0.6], 'point', 'smug'); const a = card(w, T1, [-0.85, 0, 0.1], 'walk', 'happy'); const b = card(w, T2, [0.85, 0, 0.0], 'wave', 'happy');
    const r = sign(w, [['"5 MORE MINUTES"', RED, 70], ['= EVERYONE FREEZES', INK, 58]], [0, 2.95, -0.4], [1.75, 0.66], GOLD); w.onUpdate(pop(r, 0.0));
    const t0 = at(10)(s); w.onUpdate((t) => { if (t < t0) a.group.position.x = -0.85 + t * 0.15; }); freeze(w, [a, b], t0, [0, 1.6, 0]);
    const f = sign(w, [['FROZEN!', '#2b6fb0', 100]], [0, 2.25, -0.35], [1.1, 0.42], ICE); w.onUpdate(pop(f, t0 + 0.1));
    move(w, frameShot([p, a, b, [0, 3.3, -0.4]], { size: 'full', yaw: 0.15, fov: 66 }), frameShot([p, a, b, [0, 3.3, -0.4]], { size: 'full', yaw: -0.08, fov: 58 }), 0.6, 1.8); return w; } },
  // 1 except you
  { word: 14, build(s) { const w = town(); const p = kid(w, [0, 0, 0.3], 'thumb', 'smug'); const a = card(w, T1, [-0.8, 0, -0.4], 'stunned', 'stunned'); const b = card(w, T2, [0.8, 0, -0.5], 'stunned', 'stunned');
    const e = sign(w, [['EXCEPT YOU!', RED, 96]], [0, 2.3, -0.6], [1.3, 0.45], GOLD); w.onUpdate(pop(e, 0.1));
    move(w, frameShot([p, [0, 2.6, -0.6]], { size: 'medium', angle: 'low', yaw: -0.2 }), frameShot([p, [0, 2.6, -0.6]], { size: 'medium', angle: 'low', yaw: 0.05 }), 0.3, 0.6); return w; } },
  // 2 Mum: Pip, wake up!
  { word: 16, build(s) { const w = room(); const m = card(w, MUM, [0.45, 0, 0.2], 'raise', 'shout'); const p = kid(w, [-0.45, 0, 0.35], 'lean', 'blink');
    const a = sign(w, [['WAKE UP!', RED, 110]], [0.4, 2.55, -0.5], [1.2, 0.45], GOLD); w.onUpdate(pop(a, 0.1));
    move(w, frameShot([m, p, [0.4, 2.85, -0.5]], { size: 'full', yaw: 0.2, fov: 64 }), frameShot([m, p, [0.4, 2.85, -0.5]], { size: 'full', yaw: 0.0, fov: 58 }), 0.3, 0.6); return w; } },
  // 3 Pip: five more minutes
  { word: 19, build(s) { const w = room(); const p = kid(w, [0, 0, 0.3], 'lean', 'smug');
    const a = sign(w, [['5 MORE', INK, 100], ['MINUTES...', RED, 90]], [0, 2.15, -0.5], [1.2, 0.62], GOLD); w.onUpdate(pop(a, at(19)(s)));
    p.swaps([{ t: at(22)(s), expr: 'blink' }]);
    move(w, frameShot([p], { size: 'close', yaw: 0.2 }), frameShot([p], { size: 'close', yaw: -0.05 }), 0.3, 0.6); return w; } },
  // 4 Mum frozen, pan in the air
  { word: 24, build(s) { const w = room(); const m = card(w, MUM, [0.1, 0, 0.2], 'raise', 'surprised'); const pn = pan(); pn.position.set(0.1, 2.1, 0.35); w.scene.add(pn);
    const t0 = at(25)(s); freeze(w, [m], t0, [0, 1.8, 0.2]);
    w.onUpdate((t) => { pn.userData.egg.position.y = t < t0 ? 0.35 + 0.25 * Math.sin(t * 4) : 0.42; });
    const f = sign(w, [['FROZEN!', '#2b6fb0', 100]], [0.2, 2.75, -0.5], [1.1, 0.42], ICE); w.onUpdate(pop(f, t0 + 0.1));
    const p = kid(w, [0.95, 0, 0.5], 'point', 'happy');
    move(w, frameShot([m, p, [0.2, 3.0, -0.5]], { size: 'full', yaw: -0.15, fov: 64 }), frameShot([m, p, [0.2, 3.0, -0.5]], { size: 'full', yaw: 0.1, fov: 58 }), 0.4, 1.2); return w; } },
  // 5 baker, bread late
  { word: 32, build(s) { const w = town(); const b = card(w, BAKER, [-0.45, 0, 0.3], 'shrug', 'neutral'); bread(w, [0.55, 0, 0.1]); const c = card(w, T2, [1.3, 0, -0.3], 'point', 'angry');
    const a = sign(w, [['BREAD', INK, 100], ['LATE!', RED, 110]], [0.1, 2.75, -0.4], [1.1, 0.64], GOLD); w.onUpdate(pop(a, at(38)(s)));
    b.swaps([{ t: at(36)(s), pose: 'hips', expr: 'smug' }]);
    move(w, frameShot([b, c, [0.1, 3.1, -0.4]], { size: 'full', yaw: 0.15, fov: 66 }), frameShot([b, c, [0.1, 3.1, -0.4]], { size: 'full', yaw: -0.08, fov: 60 }), 0.4, 1.0); return w; } },
  // 6 bus driver every morning
  { word: 41, build(s) { const w = town(); const bs = bus(); bs.position.set(0.6, 0, -1.4); w.scene.add(bs); const d = card(w, DRIVER, [-0.6, 0, 0.4], 'wave', 'smug');
    const a = sign(w, [['EVERY', INK, 90], ['MORNING!', RED, 96]], [-0.45, 2.6, -0.2], [1.1, 0.62], GOLD); w.onUpdate(pop(a, at(46)(s)));
    move(w, frameShot([d, [2.7, 2.2, -1.4], [-1.2, 3.0, -0.2]], { size: 'full', yaw: -0.2, fov: 68 }), frameShot([d, [2.7, 2.2, -1.4], [-1.2, 3.0, -0.2]], { size: 'full', yaw: 0.05, fov: 62 }), 0.4, 1.0); return w; } },
  // 7 nobody on time
  { word: 49, build(s) { const w = town({ sunset: true }); const a = card(w, T1, [-0.4, 0, 0.3], 'shrug', 'surprised'); const b = card(w, BAKER, [0.42, 0, 0.15], 'shrug', 'neutral');
    const n = sign(w, [['NEVER', RED, 100], ['ON TIME', INK, 96]], [0, 2.75, -0.4], [1.2, 0.64], GOLD); w.onUpdate(pop(n, at(53)(s)));
    move(w, frameShot([a, b, [0, 3.1, -0.4]], { size: 'full', angle: 'high', yaw: 0.1, fov: 64 }), frameShot([a, b, [0, 3.1, -0.4]], { size: 'full', yaw: -0.1, fov: 60 }), 0.4, 0.9); return w; } },
  // 8 grown-ups made it against the rules
  { word: 57, build(s) { const w = town(); const m = card(w, MAYOR, [-0.4, 0, 0.3], 'point', 'angry'); const g = card(w, GRAN, [0.45, 0, 0.15], 'hips', 'angry');
    const r = sign(w, [['NO "5 MORE', INK, 80], ['MINUTES"!', RED, 96]], [0, 2.8, -0.4], [1.4, 0.68], '#fff6e0'); w.onUpdate(pop(r, at(61)(s)));
    move(w, frameShot([m, g, [0, 3.15, -0.4]], { size: 'full', angle: 'low', yaw: -0.15, fov: 64 }), frameShot([m, g, [0, 3.15, -0.4]], { size: 'full', angle: 'low', yaw: 0.1, fov: 60 }), 0.4, 1.0); return w; } },
  // 9 and me? forty times a day
  { word: 64, build(s) { const w = town(); const p = kid(w, [0, 0, 0.3], 'shrug', 'smug');
    const a = sign(w, [['40 TIMES', RED, 100], ['A DAY', INK, 90]], [0, 2.2, -0.5], [1.1, 0.62], GOLD); w.onUpdate(pop(a, at(69)(s)));
    p.swaps([{ t: at(69)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([p, [0, 2.55, -0.5]], { size: 'medium', yaw: 0.2 }), frameShot([p, [0, 2.55, -0.5]], { size: 'medium', yaw: -0.1 }), 0.3, 1.0); return w; } },
  // 10 New Year's Eve, the giant cake begins to fall
  { word: 73, build(s) { const w = town({ night: true }); const c = cake(); c.position.set(0.2, 1.6, -0.8); w.scene.add(c); const st = new THREE.Mesh(roundedBox(0.5, 1.6, 0.5, 0.05), lambert('#8a5a32')); st.position.set(0.2, 0.8, -0.8); w.scene.add(st);
    sign(w, [['NEW YEAR\'S', INK, 80], ['EVE!', RED, 110]], [-0.95, 2.65, 0.2], [0.95, 0.62], GOLD); const t0 = at(81)(s); w.onUpdate((t) => { const k = Math.max(0, t - t0); c.rotation.z = Math.min(0.5, k * 0.6); c.position.x = 0.2 - k * 0.15; st.rotation.z = Math.min(0.3, k * 0.4); });
    const a = card(w, T1, [-1.0, 0, 0.5], 'cheer', 'happy'); a.swaps([{ t: t0 + 0.3, pose: 'stunned', expr: 'surprised' }]);
    move(w, frameShot([a, [1.3, 4.6, -0.3], [-0.9, 4.6, -0.3], [1.3, 0, -0.8]], { size: 'full', angle: 'low', yaw: 0.12, fov: 70 }), frameShot([a, [1.3, 4.6, -0.3], [-0.9, 4.6, -0.3], [1.3, 0, -0.8]], { size: 'full', angle: 'low', yaw: -0.08, fov: 64 }), 0.5, 1.3); return w; } },
  // 11 right on top of the mayor
  { word: 84, build(s) { const w = town({ night: true }); const m = card(w, MAYOR, [0, 0, 0.3], 'stunned', 'surprised'); const c = cake(); w.scene.add(c);
    w.onUpdate((t) => { c.scale.setScalar(0.7); c.position.set(0.15, 2.85 - t * 0.35, -0.2); c.rotation.z = 0.4; });
    move(w, frameShot([m, [0, 4.0, 0]], { size: 'full', angle: 'low', yaw: 0.2, fov: 68 }), frameShot([m, [0, 4.0, 0]], { size: 'full', angle: 'low', yaw: 0.0, fov: 62 }), 0.3, 0.8); return w; } },
  // 12 everyone screamed, I yawned
  { word: 90, build(s) { const w = town({ night: true }); const a = card(w, T1, [-0.85, 0, 0.0], 'raise', 'shout'); const b = card(w, T2, [0.85, 0, -0.05], 'raise', 'shout'); const g = card(w, GRAN, [0.3, 0, -0.5], 'stunned', 'shout'); const p = kid(w, [-0.15, 0, 0.6], 'lean', 'smug');
    p.swaps([{ t: at(93)(s) - 0.1, expr: 'blink', pose: 'stand' }]);
    move(w, frameShot([a, b, g, p], { size: 'full', yaw: -0.12, fov: 64 }), frameShot([a, b, g, p], { size: 'full', yaw: 0.1, fov: 58 }), 0.3, 1.0); return w; } },
  // 13 Pip: five more minutes!
  { word: 94, build(s) { const w = town({ night: true }); const p = kid(w, [0, 0, 0.3], 'raise', 'shout');
    const a = sign(w, [['5 MORE', INK, 100], ['MINUTES!', RED, 100]], [0, 2.15, -0.5], [1.2, 0.62], GOLD); w.onUpdate(pop(a, 0.05));
    w.scene.add(soundRings({ at: [0, 1.3, 0.3], t0: 0.1, t1: 1.0, every: 0.3, r0: 0.4, r1: 1.6, life: 0.6, color: ICE }));
    move(w, frameShot([p], { size: 'close', angle: 'low', yaw: -0.2 }), frameShot([p], { size: 'close', angle: 'low', yaw: 0.05 }), 0.3, 0.6); return w; } },
  // 14 the cake stopped in the air
  { word: 99, build(s) { const w = town({ night: true }); const m = card(w, MAYOR, [0, 0, 0.3], 'stunned', 'stunned'); const c = cake(); c.position.set(0, 2.25, 0.0); c.rotation.z = 0.4; w.scene.add(c);
    const a = card(w, T1, [-0.95, 0, -0.2], 'raise', 'shout'); const b = card(w, T2, [0.95, 0, -0.25], 'raise', 'shout');
    const t0 = at(101)(s); freeze(w, [a, b], t0, [0, 2.6, 0]); w.onUpdate((t) => { c.position.y = t < t0 ? 2.25 + (t0 - t) * 0.6 : 2.25; });
    const f = sign(w, [['FROZEN!', '#2b6fb0', 100]], [0, 3.9, -0.4], [1.1, 0.42], ICE); w.onUpdate(pop(f, t0 + 0.1));
    move(w, frameShot([m, a, b, [0, 4.2, -0.4]], { size: 'full', yaw: 0.15, fov: 68 }), frameShot([m, a, b, [0, 4.2, -0.4]], { size: 'full', yaw: -0.08, fov: 62 }), 0.4, 1.0); return w; } },
  // 15 pulled the mayor out, first slice
  { word: 105, build(s) { const w = town({ night: true }); const c = cake(); c.position.set(0.9, 2.3, -0.4); c.rotation.z = 0.4; w.scene.add(c);
    const p = kid(w, [-0.2, 0, 0.4], 'push', 'happy'); const m = card(w, MAYOR, [-0.85, 0, 0.3], 'stunned', 'stunned');
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 12, 1, false, 0, 0.9), lambert('#ffb3c8')); sl.position.set(-0.55, 1.05, 0.5); sl.visible = false; w.scene.add(sl);
    const t1 = at(111)(s); p.swaps([{ t: t1, pose: 'hold', expr: 'happy' }]); w.onUpdate((t) => { sl.visible = t >= t1; });
    const a = sign(w, [['FIRST', INK, 100], ['SLICE!', RED, 110]], [-0.3, 2.45, -0.4], [1.1, 0.64], GOLD); w.onUpdate(pop(a, at(113)(s)));
    move(w, frameShot([p, m, [1.6, 3.2, -0.4]], { size: 'full', yaw: -0.15, fov: 66 }), frameShot([p, m, [1.6, 3.2, -0.4]], { size: 'full', yaw: 0.1, fov: 60 }), 0.4, 1.0); return w; } },
  // 16 midnight, the whole town cheered
  { word: 115, build(s) { const w = town({ night: true }); fireworks(w, 0.1, 3);
    const L = [card(w, T1, [-1.0, 0, 0.0], 'cheer', 'happy'), card(w, MAYOR, [-0.35, 0, 0.1], 'cheer', 'happy'), kid(w, [0.25, 0, 0.4], 'cheer', 'happy'), card(w, T2, [0.9, 0, 0.0], 'cheer', 'happy')];
    const m = sign(w, [['MIDNIGHT!', RED, 100], ['HAPPY NEW YEAR!', INK, 60]], [0, 3.1, -0.9], [1.4, 0.64], GOLD); w.onUpdate(pop(m, at(116)(s)));
    move(w, frameShot([...L, [0, 4.3, -1.2]], { size: 'full', angle: 'low', yaw: 0.12, fov: 70 }), frameShot([...L, [0, 4.3, -1.2]], { size: 'full', angle: 'low', yaw: -0.08, fov: 64 }), 0.4, 1.4); return w; } },
  // 17 somebody's grandma said it too
  { word: 121, build(s) { const w = town({ night: true }); const g = card(w, GRAN, [0, 0, 0.3], 'lean', 'smug');
    const a = sign(w, [['"5 MORE', INK, 96], ['MINUTES..."', RED, 90]], [0, 2.5, -0.5], [1.3, 0.62], GOLD); w.onUpdate(pop(a, at(124)(s)));
    g.swaps([{ t: at(125)(s), expr: 'blink' }]);
    move(w, frameShot([g, [0, 2.9, -0.5]], { size: 'medium', yaw: 0.2 }), frameShot([g, [0, 2.9, -0.5]], { size: 'close', yaw: 0.0 }), 0.3, 0.9); return w; } },
  // 18 we are still waiting
  { word: 127, build(s) { const w = town({ night: true }); const L = [card(w, T1, [-0.9, 0, -0.2], 'cheer', 'stunned'), card(w, MAYOR, [0.9, 0, -0.3], 'cheer', 'stunned')]; const p = kid(w, [0, 0, 0.4], 'hips', 'neutral');
    const a = sign(w, [['STILL', INK, 100], ['WAITING...', RED, 90]], [0, 2.7, -0.6], [1.2, 0.64], ICE); w.onUpdate(pop(a, at(129)(s)));
    move(w, frameShot([p, ...L, [0, 3.0, -0.6]], { size: 'full', angle: 'high', yaw: -0.1, fov: 64 }), frameShot([p, ...L, [0, 3.0, -0.6]], { size: 'full', yaw: 0.08, fov: 58 }), 0.3, 0.8); return w; } },
  // 19 CTA
  { word: 131, build(s) { const w = town(); const p = kid(w, [-0.38, 0, 0.3], 'point', 'happy'); const q = card(w, PAL, [0.42, 0, 0.2], 'wave', 'happy');
    sign(w, [['5 FROZEN MINUTES:', INK, 62], ['WHAT WOULD YOU DO?', RED, 62]], [0, 2.85, -0.4], [1.7, 0.66], GOLD);
    const f = sign(w, [['FOLLOW FOR', INK, 70], ['THE NEXT TOWN', RED, 70]], [0, 2.15, -0.35], [1.5, 0.62]); w.onUpdate(pop(f, at(143)(s)));
    q.swaps([{ t: at(139)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([p, q, [0, 3.2, -0.4]], { size: 'full', yaw: -0.12, fov: 70 }), frameShot([p, q, [0, 3.2, -0.4]], { size: 'full', yaw: 0.1, fov: 62 }), 0.5, 1.4); return w; } },
]);
export default exportFilm(SHOTS);
