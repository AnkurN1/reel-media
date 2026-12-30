import { buildCoastSite, buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert, paintedTexture, puffCloud } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
const INK = PALETTE.ink, RED = '#c81e1e', GOLD = '#ffe14a';
const at = (i) => (s) => wordAt(WORDS, s, i);
function room() { const w = new World({ grade: 'interior' }); buildRoom(w, { poolAt: [-1.6, -0.6] }); w.scene.add(new THREE.HemisphereLight('#fff4ea', '#8a5a50', 1.0)); return w; }
function desert(opts = {}) { const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 3.2]], ...opts }); fitSun(d.sun, [0, 0], 12); return w; }
function coast() { const w = new World(); const d = buildCoastSite(w, { clear: [[0, 0, 9]] }); fitSun(d.sun, [0, 0], 14); return w; }
function sign(w, lines, pos, size = [1.5, 0.68], bg = '#fff6e0') { const p = makePoster({ lines, w: size[0], h: size[1], post: false, bg }); p.position.set(...pos); w.scene.add(p); return p; }
function move(w, A, B, tm = 0.7, dur = 1.1) { w.cameraFn = keyedCamera([{ t: 0, ...A }, { t: Math.max(0.45, tm), ...A, ease: 'linear' }, { t: Math.max(0.45, tm) + dur, ...B }], { drift: [0.03, 0, -0.05], wobble: 0.14 }); }
const pop = (p, t0) => (x) => { const k = Math.min(1, Math.max(0, (x - t0) / 0.25)); p.visible = x >= t0; p.scale.setScalar(Math.max(0.01, k) * (1 + 0.25 * Math.sin(k * Math.PI))); };
const FOGG = { id: 'fogg', body: '#2b2d42', pattern: ['pinstripe', 'tie', 'collar'], tie: '#c81e1e', hair: 'part', turn: 0.3 };
const PASS = { id: 'pass', body: '#d0453a', pattern: ['vest', 'buttons'], hair: 'curls', turn: 0.35 };
const FIX = { id: 'fix', body: '#7a5a3a', pattern: ['collar', 'belt'], hat: 'cap', hatColor: '#4a4a52', turn: 0.3 };
const PAL1 = { id: 'pal1', body: PALETTE.outfitTeal, pattern: ['tie', 'buttons'], tie: INK, hair: 'tuft', turn: 0.4 };
const PAL2 = { id: 'pal2', body: '#5b3f8c', pattern: ['stripes'], hair: 'curls', turn: 0.4 };
const AOUDA = { id: 'aouda', body: '#e85d9a', pattern: ['belt'], hair: 'curls', turn: 0.3 };
const GUARD = { id: 'guard', body: PALETTE.outfitOrange, pattern: ['belt', 'vest'], hat: 'cap', hatColor: '#7a1f1f', turn: 0.35 };
const card = (w, cfg, pos, pose = 'stand', expr = 'neutral', name) => w.addCard(new Card(cfg, { pose, expr, name: name || cfg.id })).at(...pos);
const exportFilm = (SHOTS) => film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });

function elephant() {
  const g = new THREE.Group(); const m = lambert('#9aa0ab'); const dk = lambert('#7d838f');
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16).scale(1.35, 0.85, 0.8), m); body.position.y = 1.55; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), m); head.position.set(0, 1.85, 1.05); g.add(head);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), dk); ear.material.side = THREE.DoubleSide; ear.position.set(s * 0.55, 1.95, 0.9); ear.rotation.y = s * 0.9; g.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), lambert('#1a1a1a')); eye.position.set(s * 0.22, 2.0, 1.52); g.add(eye); }
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.75, 1.5), new THREE.Vector3(0, 1.2, 1.75), new THREE.Vector3(0, 0.6, 1.7), new THREE.Vector3(0, 0.45, 1.95)]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.13, 10), m); g.add(trunk); g.userData.trunk = trunk;
  for (const [x, z] of [[-0.8, 0.4], [0.8, 0.4], [-0.8, -0.4], [0.8, -0.4]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 1.0, 12), m); l.position.set(x * 0.9, 0.5, z); g.add(l); }
  const rug = new THREE.Mesh(roundedBox(1.3, 0.12, 1.1, 0.04), lambert('#c81e1e')); rug.position.set(0, 2.42, 0); g.add(rug);
  const trim = new THREE.Mesh(roundedBox(1.36, 0.05, 1.16, 0.02), lambert(GOLD)); trim.position.set(0, 2.36, 0); g.add(trim);
  g.rotation.y = 0.75;   // three-quarter view: face and side
  return g;
}
function clock(h, m) {
  const g = new THREE.Group();
  const tex = paintedTexture('clockface80', 512, 512, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 512, 512); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 56px Montserrat';
    for (let n = 1; n <= 12; n++) { const a = n * Math.PI / 6; c.fillText(String(n), 256 + 196 * Math.sin(a), 256 - 196 * Math.cos(a)); } }, { repeat: false });
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.62, 48), new THREE.MeshBasicMaterial({ map: tex })));
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.06, 12, 64), lambert('#b8862b')));
  const hand = (len, wd, a) => { const k = new THREE.Mesh(new THREE.BoxGeometry(wd, len, 0.03).translate(0, len / 2, 0), lambert('#241726')); k.rotation.z = -a; k.position.z = 0.04; g.add(k); };
  hand(0.32, 0.07, ((h % 12) + m / 60) * Math.PI / 6); hand(0.48, 0.045, m * Math.PI / 30);
  return g;
}
function ship() {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(roundedBox(7, 1.4, 1.9, 0.3), lambert('#1f2a44')); hull.position.y = 0.7; g.add(hull);
  const band = new THREE.Mesh(roundedBox(7.05, 0.25, 1.95, 0.1), lambert('#c81e1e')); band.position.y = 0.15; g.add(band);
  const deck = new THREE.Mesh(roundedBox(4.2, 0.9, 1.5, 0.1), lambert('#f3ead8')); deck.position.y = 1.85; g.add(deck);
  for (const x of [-0.8, 0.9]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.5, 16), lambert('#e0a030')); f.position.set(x, 3.0, 0); g.add(f);
    const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.3, 16), lambert('#1a1a1a')); tp.position.set(x, 3.65, 0); g.add(tp); }
  return g;
}
function train() {
  const g = new THREE.Group(); const rail = lambert('#5a4a3a');
  for (const z of [-0.55, 0.55]) { const r = new THREE.Mesh(new THREE.BoxGeometry(14, 0.08, 0.08), lambert('#8a8f99')); r.position.set(-3, 0.12, z); g.add(r); }
  for (let i = 0; i < 18; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 1.6), rail); s.position.set(-9.6 + i * 0.75, 0.05, 0); g.add(s); }
  const car = new THREE.Mesh(roundedBox(4.2, 1.7, 1.5, 0.12), lambert('#2e7d4f')); car.position.set(-6.0, 1.25, 0); g.add(car);
  const roof = new THREE.Mesh(roundedBox(4.4, 0.18, 1.7, 0.06), lambert('#1f1f24')); roof.position.set(-6.0, 2.15, 0); g.add(roof);
  for (let i = 0; i < 4; i++) { const wnd = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.5), lambert('#ffe9a8', { emissive: '#ffe9a8', emissiveIntensity: 0.3 })); wnd.position.set(-7.4 + i * 0.95, 1.55, 0.76); g.add(wnd); }
  for (const x of [-7.4, -4.6]) for (const z of [-0.6, 0.6]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16), lambert('#1a1a1a')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.32, z); g.add(wh); }
  const stop = new THREE.Mesh(roundedBox(0.2, 0.6, 1.6, 0.03), lambert('#c81e1e')); stop.position.set(3.6, 0.3, 0); g.add(stop);
  return g;
}
function trees(w, list) { for (const [x, z, s] of list) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.9 * s, 2.6 * s, 10), lambert('#2f8a3e')); t.position.set(x, 1.3 * s + 0.3, z); w.scene.add(t);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.14 * s, 0.6, 8), lambert('#6b4a2a')); tr.position.set(x, 0.3, z); w.scene.add(tr); } }
const J = [[-3.2, -2.5, 1.2], [3.4, -2.8, 1.3], [-4.6, -5, 1.6], [4.8, -5.5, 1.5], [1.2, -6.5, 1.7], [-1.8, -7, 1.4], [2.6, -1.4, 0.8], [-2.7, -1.0, 0.8]];
function elephantShot(w, x0, x1, t0, t1) { const e = elephant(); w.scene.add(e); const f = card(w, FOGG, [0, 2.48, 0], 'point', 'happy');
  w.onUpdate((t) => { const k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); const x = x0 + (x1 - x0) * k; e.position.set(x, Math.abs(Math.sin(t * 5)) * 0.04, 0); f.group.position.set(x, 2.48 + Math.abs(Math.sin(t * 5)) * 0.04, 0.1); e.userData.trunk.rotation.x = 0.08 * Math.sin(t * 3); });
  return { e, f }; }
const ELE = (x) => [{ group: { position: new THREE.Vector3(x, 2.48, 0.1) } }, [x + 1.4, 1.9, 1.3], [x - 1.4, 1.6, -0.6], [x + 1.6, 0.2, 1.4], [x - 1.2, 0.0, -0.6]];

const SHOTS = onWords(WORDS, [
  // 0 hook: Fogg rides an elephant through the jungle, 80 DAYS
  { word: 0, build(s) { const w = desert(); trees(w, J); const { f } = elephantShot(w, 0.8, -0.4, 0, 4.6); const p = card(w, PASS, [-0.9, 0, 1.0], 'walk', 'happy');
    const a = sign(w, [['80 DAYS', RED, 130], ['AROUND THE WORLD', INK, 52]], [0.3, 4.7, -0.6], [1.7, 0.72], GOLD); w.onUpdate(pop(a, 0.0));
    w.onUpdate((t) => p.group.position.set(-0.9 - t * 0.2, 0, 1.0)); f.swaps([{ t: at(3)(s), expr: 'smug' }]);
    move(w, frameShot([...ELE(0.3), [0.3, 5.1, -0.6]], { size: 'wide', yaw: 0.2, fov: 70 }), frameShot([...ELE(0.2), [0.3, 5.1, -0.6]], { size: 'wide', yaw: -0.05, fov: 62 }), 0.5, 2.0); return w; } },
  // 1 title card
  { word: 16, build(s) { const w = desert({ sunset: true }); const f = card(w, FOGG, [-0.42, 0, 0.3], 'hips', 'smug'); const p = card(w, PASS, [0.42, 0, 0.2], 'cheer', 'happy');
    sign(w, [['AROUND THE WORLD', INK, 66], ['IN 80 DAYS', RED, 96]], [0, 2.85, -0.4], [1.5, 0.68], GOLD); const b = sign(w, [['PART 1', INK, 120]], [0, 2.22, -0.35], [0.9, 0.38]); w.onUpdate(pop(b, at(22)(s)));
    move(w, frameShot([f, p], { size: 'medium', yaw: 0.15 }), frameShot([f, p], { size: 'medium', yaw: -0.08 }), 0.5, 1.2); return w; } },
  // 2 London 1872, Fogg on time
  { word: 24, build(s) { const w = room(); const f = card(w, FOGG, [-0.35, 0, 0.3], 'stand', 'neutral'); const c = clock(11, 30); c.position.set(0.6, 2.45, -0.5); w.scene.add(c);
    const a = sign(w, [['LONDON', INK, 110], ['1872', RED, 110]], [-0.55, 2.75, -0.6], [1.0, 0.6], GOLD);
    w.onUpdate((t) => { c.children[c.children.length - 1].rotation.z = -(30 + t * 6) * Math.PI / 30; }); f.swaps([{ t: at(31)(s), pose: 'point', expr: 'smug' }]);
    move(w, frameShot([f, [1.3, 3.1, -0.5], [-1.1, 3.1, -0.6]], { size: 'full', yaw: -0.15, fov: 70 }), frameShot([f, [1.3, 3.1, -0.5], [-1.1, 3.1, -0.6]], { size: 'full', yaw: 0.12, fov: 62 }), 0.6, 1.6); return w; } },
  // 3 the bet
  { word: 34, build(s) { const w = room(); const f = card(w, FOGG, [-0.38, 0, 0.3], 'raise', 'shout'); const q = card(w, PAL1, [0.42, 0, 0.15], 'stand', 'surprised');
    const a = sign(w, [['BET', INK, 90], ['£20,000', RED, 120]], [0, 2.75, -0.6], [1.4, 0.7], GOLD); w.onUpdate(pop(a, at(37)(s)));
    const b = sign(w, [['80 DAYS?!', RED, 110]], [0.0, 2.0, -0.55], [1.3, 0.45]); w.onUpdate(pop(b, at(48)(s)));
    f.swaps([{ t: at(41)(s), pose: 'point', expr: 'smug' }]); q.swaps([{ t: at(48)(s), pose: 'stunned', expr: 'stunned' }]);
    move(w, frameShot([f, q], { size: 'medium', angle: 'low', yaw: 0.2 }), frameShot([f, q], { size: 'medium', angle: 'low', yaw: -0.1 }), 0.6, 1.4); return w; } },
  // 4 everyone laughs
  { word: 50, build(s) { const w = room(); const a1 = card(w, PAL1, [-0.38, 0, 0.3], 'point', 'happy'); const a2 = card(w, PAL2, [0.38, 0, 0.1], 'cheer', 'happy');
        const b = sign(w, [['IMPOSSIBLE!', RED, 96]], [0, 2.7, -0.6], [1.5, 0.5], GOLD); w.onUpdate(pop(b, at(55)(s)));
    move(w, frameShot([a1, a2, [0, 3.0, -0.6]], { size: 'full', angle: 'high', yaw: -0.1, fov: 70 }), frameShot([a1, a2, [0, 3.0, -0.6]], { size: 'full', yaw: 0.1, fov: 64 }), 0.5, 1.0); return w; } },
  // 5 that night, 8:45, leaves with Passepartout
  { word: 56, build(s) { const w = desert({ night: true }); const f = card(w, FOGG, [-0.35, 0, 0.3], 'walk', 'smug'); const p = card(w, PASS, [0.45, 0, 0.15], 'walk', 'happy');
    const c = clock(8, 45); c.scale.setScalar(0.55); c.position.set(-0.45, 3.0, -0.5); w.scene.add(c); const a = sign(w, [['8:45 PM', RED, 110]], [0.5, 3.0, -0.45], [0.95, 0.36], GOLD); w.onUpdate(pop(a, at(62)(s)));
    w.onUpdate((t) => { f.group.position.z = 0.3 + t * 0.12; p.group.position.z = 0.15 + t * 0.12; }); p.swaps([{ t: at(71)(s), pose: 'wave', expr: 'happy' }]);
    move(w, frameShot([f, p, [0, 3.55, -0.5]], { size: 'full', yaw: 0.15, fov: 70 }), frameShot([f, p, [0, 3.5, -0.5]], { size: 'full', yaw: -0.1, fov: 66 }), 0.6, 1.6); return w; } },
  // 6 oh no, the gas lamp
  { word: 72, build(s) { const w = desert({ night: true }); const p = card(w, PASS, [0, 0, 0.3], 'stunned', 'shout');
    const a = sign(w, [['GAS LAMP', INK, 90], ['STILL ON!', RED, 96]], [0, 2.45, -0.6], [1.3, 0.62], GOLD); w.onUpdate(pop(a, at(77)(s)));
    p.swaps([{ t: at(77)(s), pose: 'raise', expr: 'surprised' }]);
    move(w, frameShot([p], { size: 'medium', yaw: -0.2 }), frameShot([p], { size: 'close', yaw: 0.1 }), 0.5, 0.9); return w; } },
  // 7 then it will burn, at your expense
  { word: 82, build(s) { const w = desert({ night: true }); const f = card(w, FOGG, [0, 0, 0.3], 'hips', 'smug');
    const a = sign(w, [['AT YOUR', INK, 90], ['EXPENSE!', RED, 96]], [0, 2.45, -0.6], [1.2, 0.6]); w.onUpdate(pop(a, at(86)(s)));
    move(w, frameShot([f], { size: 'close', angle: 'low', yaw: 0.25 }), frameShot([f], { size: 'medium', angle: 'low', yaw: 0.05 }), 0.5, 0.8); return w; } },
  // 8 detective Fix peeks; bank robbed £55,000
  { word: 89, build(s) { const w = coast(); const x = card(w, FIX, [0.35, 0, 0.3], 'peek', 'smug');
    const n = sign(w, [['DETECTIVE', INK, 84], ['FIX', RED, 140]], [-0.45, 2.5, -0.1], [0.95, 0.64], GOLD); w.onUpdate(pop(n, at(94)(s)));
    const b = sign(w, [['BANK ROBBED!', RED, 80], ['£55,000', INK, 120]], [-0.45, 2.5, -0.05], [0.95, 0.64]); w.onUpdate(pop(b, at(98)(s))); w.onUpdate((t) => { if (t >= at(98)(s)) n.visible = false; });
    x.swaps([{ t: at(98)(s), pose: 'stand', expr: 'surprised' }]);
    move(w, frameShot([x, [-0.95, 2.85, -0.1]], { size: 'medium', yaw: 0.2 }), frameShot([x, [-0.95, 2.85, -0.1]], { size: 'medium', yaw: -0.1 }), 0.6, 1.6); return w; } },
  // 9 That's him!
  { word: 107, build(s) { const w = coast(); const x = card(w, FIX, [0, 0, 0.3], 'point', 'angry');
    const b = sign(w, [['WANTED?', RED, 110]], [0, 2.5, -0.6], [1.2, 0.45], GOLD); w.onUpdate(pop(b, at(109)(s)));
    move(w, frameShot([x], { size: 'medium', angle: 'low', yaw: -0.25 }), frameShot([x], { size: 'close', angle: 'low', yaw: -0.05 }), 0.45, 0.7); return w; } },
  // 10 Fix follows them by ship to India
  { word: 113, build(s) { const w = coast(); const sh = ship(); sh.position.set(0.5, 0, -4.2); w.scene.add(sh); const x = card(w, FIX, [-0.5, 0, 0.6], 'run', 'angry');
    const sm = puffCloud({ at: [0.4, 4.2, -4.2], r: 0.6, h: 1.2, n: 14, size: 0.5, color: '#e9edf3', shade: '#9aa6c0' }); w.scene.add(sm);
    const a = sign(w, [['→ INDIA', RED, 120]], [0.5, 2.0, -3.0], [1.3, 0.45], GOLD); w.onUpdate(pop(a, at(122)(s)));
    w.onUpdate((t) => { sh.position.x = 0.5 - t * 0.35; sm.position.x = -t * 0.35; x.group.position.x = -0.5 - t * 0.3; });
    move(w, frameShot([x, [3.5, 4.0, -4.2], [-3.0, 3.6, -4.2]], { size: 'wide', yaw: 0.1, fov: 70 }), frameShot([x, [3.0, 4.0, -4.2], [-3.3, 3.6, -4.2]], { size: 'wide', yaw: -0.05, fov: 66 }), 0.6, 1.4); return w; } },
  // 11 the train stops; the tracks end; 50 miles
  { word: 123, build(s) { const w = desert(); const tr = train(); tr.position.set(-0.6, 0, -0.9); w.scene.add(tr);
    const f = card(w, FOGG, [1.2, 0, 0.5], 'stand', 'neutral'); const p = card(w, PASS, [1.95, 0, 0.35], 'stunned', 'surprised');
    const a = sign(w, [['END OF', INK, 86], ['THE LINE!', RED, 92]], [1.6, 2.65, -0.6], [1.2, 0.62], GOLD); w.onUpdate(pop(a, at(129)(s)));
    const b = sign(w, [['50 MILES', RED, 96], ['NO RAILWAY', INK, 66]], [1.6, 2.65, -0.55], [1.2, 0.62]); w.onUpdate(pop(b, at(132)(s))); w.onUpdate((t) => { if (t >= at(132)(s)) a.visible = false; });
    f.swaps([{ t: at(129)(s), pose: 'shrug', expr: 'surprised' }]);
    move(w, frameShot([f, p, [3.0, 0.3, -0.9], [0.2, 2.2, -0.9]], { size: 'full', yaw: 0.25, fov: 70 }), frameShot([f, p, [3.0, 0.3, -0.9], [0.6, 2.2, -0.9]], { size: 'full', yaw: 0.05, fov: 64 }), 0.6, 1.6); return w; } },
  // 12 Fogg buys an elephant, Kiouni, £2,000
  { word: 137, build(s) { const w = desert(); trees(w, J); const e = elephant(); e.position.set(0.7, 0, -0.6); w.scene.add(e); w.onUpdate((t) => { e.userData.trunk.rotation.x = 0.12 * Math.sin(t * 2.5); });
    const f = card(w, FOGG, [-0.55, 0, 0.5], 'point', 'smug'); const p = card(w, PASS, [-1.15, 0, 0.35], 'stunned', 'surprised');
    const a = sign(w, [['KIOUNI', INK, 110]], [0.7, 3.1, -0.6], [1.1, 0.4], GOLD); w.onUpdate(pop(a, at(143)(s)));
    const b = sign(w, [['£2,000', RED, 130]], [-0.85, 2.45, -0.2], [0.9, 0.4]); w.onUpdate(pop(b, at(145)(s)));
    f.swaps([{ t: at(145)(s), pose: 'thumb', expr: 'happy' }]); p.swaps([{ t: at(145)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([f, p, [1.9, 2.4, -0.6], [0.7, 3.4, -0.6]], { size: 'full', yaw: -0.15, fov: 66 }), frameShot([f, p, [1.9, 2.4, -0.6], [0.7, 3.4, -0.6]], { size: 'full', yaw: 0.08, fov: 60 }), 0.6, 1.6); return w; } },
  // 13 jungle: a young woman held prisoner by guards
  { word: 148, build(s) { const w = desert({ sunset: true }); trees(w, J); const a = card(w, AOUDA, [0, 0, -0.2], 'stand', 'surprised');
    const g1 = card(w, GUARD, [-0.72, 0, -0.1], 'hips', 'angry', 'g1'); const g2 = card(w, GUARD, [0.72, 0, -0.1], 'hips', 'angry', 'g2');
    const b = sign(w, [['PRISONER!', RED, 100]], [0, 2.6, -0.8], [1.3, 0.45], GOLD); w.onUpdate(pop(b, at(158)(s)));
    a.swaps([{ t: at(156)(s), expr: 'stunned' }]);
    move(w, frameShot([a, g1, g2], { size: 'full', angle: 'high', yaw: 0.15, fov: 70 }), frameShot([a, g1, g2], { size: 'full', yaw: -0.05, fov: 62 }), 0.6, 1.6); return w; } },
  // 14 Fogg: twelve hours to spare, we will save her
  { word: 161, build(s) { const w = desert({ sunset: true }); trees(w, J); const f = card(w, FOGG, [-0.3, 0, 0.3], 'stand', 'neutral'); const p = card(w, PASS, [0.45, 0, 0.15], 'peek', 'surprised');
    const a = sign(w, [['12 HOURS', RED, 100], ['TO SPARE', INK, 76]], [0, 2.7, -0.6], [1.3, 0.62], GOLD); w.onUpdate(pop(a, at(163)(s)));
    f.swaps([{ t: at(167)(s), pose: 'point', expr: 'angry' }]); p.swaps([{ t: at(169)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([f, p], { size: 'medium', angle: 'low', yaw: 0.2 }), frameShot([f, p], { size: 'medium', angle: 'low', yaw: -0.1 }), 0.5, 1.2); return w; } },
  // 15 follow for part 2
  { word: 171, build(s) { const w = desert({ sunset: true }); trees(w, J); const { f } = elephantShot(w, 0.6, -0.2, 0, 2.6); f.swaps([{ t: 0.2, pose: 'wave', expr: 'happy' }]);
    const a = sign(w, [['FOLLOW', INK, 110], ['PART 2 NEXT', RED, 76]], [0.2, 4.75, -0.6], [1.6, 0.72], GOLD);
    move(w, frameShot([...ELE(0.2), [0.2, 5.15, -0.6]], { size: 'wide', yaw: -0.15, fov: 70 }), frameShot([...ELE(0.2), [0.2, 5.15, -0.6]], { size: 'wide', yaw: 0.05, fov: 64 }), 0.5, 1.4); return w; } },
]);
export default exportFilm(SHOTS);
