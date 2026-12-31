import { buildCoastSite, buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert, paintedTexture, puffCloud, falling, animateFx } from 'cutout';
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


const DISG = { id: 'disg', body: '#8a3fc0', pattern: ['belt', 'stripes'], hat: 'hardhat', hatColor: '#ffd23a', turn: 0.35 };
const ACRO = (i) => ({ id: 'acro' + i, body: ['#e23b3b', '#2f6fe0', '#f2a531', '#2e9e5b', '#c13fae'][i % 5], pattern: ['stripes'], hair: 'tuft', turn: 0.4 });
function temple(w, pos) { const g = new THREE.Group(); const m = lambert('#e8c48a'), r = lambert('#c8553a');
  for (const x of [-1.1, 1.1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.4, 12), m); c.position.set(x, 1.2, 0); g.add(c); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.2, 4), r); roof.rotation.y = Math.PI / 4; roof.position.y = 3.0; g.add(roof);
  const base = new THREE.Mesh(roundedBox(2.8, 0.25, 1.4, 0.05), m); base.position.y = 0.12; g.add(base); const beam = new THREE.Mesh(roundedBox(2.7, 0.3, 0.6, 0.05), m); beam.position.y = 2.45; g.add(beam);
  g.position.set(...pos); w.scene.add(g); return g; }
function boat() { const g = new THREE.Group(); const hull = new THREE.Mesh(roundedBox(2.2, 0.5, 0.8, 0.15), lambert('#8a5a32')); hull.position.y = 0.25; g.add(hull);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), lambert('#5a3a20')); mast.position.y = 1.7; g.add(mast);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.8), lambert('#f6efe0')); sail.material.side = THREE.DoubleSide; sail.position.set(0.0, 2.0, 0.0); sail.rotation.y = 1.25; sail.scale.set(0.8, 0.8, 1); g.add(sail); return g; }
function stormy(w) { const cl = puffCloud({ at: [0, 9, -10], r: 9, h: 2.5, n: 40, size: 3, color: '#5a6274', shade: '#2c3240' }); w.scene.add(cl);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(40, 48), lambert('#2a5f9a')); sea.rotation.x = -Math.PI / 2; sea.position.y = 0.05; w.scene.add(sea);
  w.onUpdate((t) => { sea.material.color.setHSL(0.58, 0.55, 0.32 + 0.02 * Math.sin(t * 3)); });
  const flash = new THREE.PointLight('#dfe8ff', 0, 60); flash.position.set(2, 8, 2); w.scene.add(flash);
  w.onUpdate((t) => { flash.intensity = (t % 2.2) < 0.12 ? 400 : 0; }); }
const FLOAT = (g, k = 1, ph = 0) => (t) => { g.position.y = 0.08 * Math.sin(t * 2.4 * k + ph); g.rotation.z = 0.08 * Math.sin(t * 1.9 * k + ph); };
const SHOTS = onWords(WORDS, [
  // 0 hook: jungle, Aouda held by guards, Fogg + Passepartout watch, 12 HOURS
  { word: 0, build(s) { const w = desert({ sunset: true }); trees(w, J); const f = card(w, FOGG, [-0.6, 0, 0.9], 'point', 'neutral'); const p = card(w, PASS, [-1.15, 0, 0.8], 'peek', 'surprised');
    const a = card(w, AOUDA, [0.65, 0, 0.0], 'stand', 'surprised'); const g1 = card(w, GUARD, [0.1, 0, 0.05], 'hips', 'angry', 'g1'); const g2 = card(w, GUARD, [1.2, 0, 0.05], 'hips', 'angry', 'g2');
    const b = sign(w, [['12 HOURS', RED, 120], ['TO SPARE', INK, 70]], [-0.4, 3.0, -0.4], [1.3, 0.66], GOLD); w.onUpdate(pop(b, 0.05));
    f.swaps([{ t: at(6)(s), pose: 'hips', expr: 'smug' }]);
    move(w, frameShot([f, p, a, g1, g2, [-0.4, 3.4, -0.4]], { size: 'full', yaw: 0.15, fov: 60 }), frameShot([f, p, a, g1, g2, [-0.4, 3.4, -0.4]], { size: 'full', yaw: -0.08, fov: 54 }), 0.5, 1.8); return w; } },
  // 1 title PART 2
  { word: 12, build(s) { const w = desert({ sunset: true }); const f = card(w, FOGG, [-0.42, 0, 0.3], 'hips', 'smug'); const p = card(w, PASS, [0.42, 0, 0.2], 'cheer', 'happy');
    sign(w, [['AROUND THE WORLD', INK, 66], ['IN 80 DAYS', RED, 96]], [0, 2.85, -0.4], [1.5, 0.68], GOLD); const b = sign(w, [['PART 2', INK, 120]], [0, 2.22, -0.35], [0.9, 0.38]); w.onUpdate(pop(b, at(18)(s)));
    move(w, frameShot([f, p], { size: 'medium', yaw: 0.15 }), frameShot([f, p], { size: 'medium', yaw: -0.08 }), 0.5, 1.2); return w; } },
  // 2 disguise, walks past the guards
  { word: 20, build(s) { const w = desert({ night: true }); trees(w, J); const d = card(w, DISG, [0.95, 0, 0.6], 'walk', 'smug'); const g1 = card(w, GUARD, [-0.35, 0, -0.3], 'hips', 'neutral', 'g1'); const g2 = card(w, GUARD, [0.45, 0, -0.35], 'hips', 'neutral', 'g2');
    const a = sign(w, [['DISGUISE!', RED, 110]], [0.05, 2.65, -0.6], [1.3, 0.45], GOLD); w.onUpdate(pop(a, at(24)(s) - 0.2));
    const t0 = at(27)(s); w.onUpdate((t) => { d.group.position.x = 0.95 - t * 0.45; });
    g1.swaps([{ t: t0 + 0.4, expr: 'blink' }, { t: t0 + 0.6, expr: 'neutral', pose: 'thumb' }]);
    move(w, frameShot([g1, g2, [1.6, 2.6, 0.5], [-1.4, 0.2, 0.5], [0.05, 3.1, -0.6]], { size: 'full', yaw: 0.1, fov: 70 }), frameShot([g1, g2, [1.2, 2.6, 0.5], [-1.6, 0.2, 0.5], [0.05, 3.1, -0.6]], { size: 'full', yaw: -0.1, fov: 66 }), 0.5, 1.6); return w; } },
  // 3 Quick, this way!
  { word: 32, build(s) { const w = desert({ night: true }); trees(w, J); const d = card(w, DISG, [-0.4, 0, 0.3], 'wave', 'shout'); const a = card(w, AOUDA, [0.42, 0, 0.15], 'run', 'surprised');
    const b = sign(w, [['THIS WAY!', RED, 110]], [0, 2.6, -0.5], [1.3, 0.45], GOLD); w.onUpdate(pop(b, at(33)(s)));
    a.swaps([{ t: at(35)(s), pose: 'run', expr: 'happy' }]); w.onUpdate((t) => { const k = Math.max(0, t - 1.6); d.group.position.x = -0.4 - k * 0.5; a.group.position.x = 0.42 - k * 0.5; });
    move(w, frameShot([d, a], { size: 'medium', angle: 'low', yaw: -0.2 }), frameShot([d, a], { size: 'medium', angle: 'low', yaw: 0.05 }), 0.5, 1.2); return w; } },
  // 4 safe on the elephant: Aouda
  { word: 39, build(s) { const w = desert({ sunset: true }); trees(w, J); const e = elephant(); e.position.set(0.7, 0, -0.8); w.scene.add(e); w.onUpdate((t) => { e.userData.trunk.rotation.x = 0.12 * Math.sin(t * 2.5); });
    const a = card(w, AOUDA, [-0.15, 0, 0.45], 'wave', 'happy'); const f = card(w, FOGG, [-0.85, 0, 0.35], 'hips', 'smug'); const p = card(w, PASS, [0.55, 0, 0.55], 'cheer', 'happy');
    const n = sign(w, [['AOUDA', RED, 120]], [-0.15, 2.55, 0.1], [1.0, 0.42], GOLD); w.onUpdate(pop(n, at(45)(s)));
    move(w, frameShot([f, a, p, [1.9, 2.6, -0.8]], { size: 'full', yaw: -0.15, fov: 68 }), frameShot([f, a, p, [1.9, 2.6, -0.8]], { size: 'full', yaw: 0.1, fov: 62 }), 0.6, 1.6); return w; } },
  // 5 Calcutta: arrested, shoes in a temple
  { word: 49, build(s) { const w = desert(); temple(w, [0.6, 0, -1.6]); const p = card(w, PASS, [-0.2, 0, 0.3], 'stunned', 'surprised'); const g = card(w, GUARD, [0.6, 0, 0.2], 'point', 'angry');
    const a = sign(w, [['CALCUTTA', INK, 100]], [0.2, 2.9, 0.0], [1.2, 0.42], GOLD); w.onUpdate(pop(a, 0.05));
    const b = sign(w, [['ARRESTED!', RED, 110]], [0.2, 2.35, 0.05], [1.2, 0.45]); w.onUpdate(pop(b, at(53)(s)));
    const c = sign(w, [['SHOES ON', INK, 80], ['IN A TEMPLE!', RED, 70]], [0.2, 2.3, 0.1], [1.2, 0.62], GOLD); w.onUpdate(pop(c, at(61)(s))); w.onUpdate((t) => { if (t >= at(61)(s)) b.visible = false; });
    p.swaps([{ t: at(61)(s), pose: 'shrug', expr: 'neutral' }]);
    move(w, frameShot([p, g, [1.6, 3.5, -1.6], [-0.6, 3.4, -0.6]], { size: 'full', yaw: 0.2, fov: 72 }), frameShot([p, g, [1.6, 3.5, -1.6], [-0.6, 3.4, -0.6]], { size: 'full', yaw: -0.05, fov: 66 }), 0.5, 1.6); return w; } },
  // 6 Fogg pays bail, they run for the ship
  { word: 63, build(s) { const w = coast(); const sh = ship(); sh.position.set(2.5, 0, -5); w.scene.add(sh); { const sea = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), lambert('#2a6fb0')); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.04, -17); w.scene.add(sea); } const f = card(w, FOGG, [-0.35, 0, 0.3], 'hold', 'smug'); const p = card(w, PASS, [0.4, 0, 0.2], 'stand', 'happy'); const a = card(w, AOUDA, [1.1, 0, 0.1], 'stand', 'happy');
    const b = sign(w, [['BAIL', INK, 90], ['£2,000', RED, 120]], [-0.3, 2.7, -0.4], [1.2, 0.68], GOLD); w.onUpdate(pop(b, at(65)(s)));
    const t0 = at(71)(s); for (const c of [f, p, a]) c.swaps([{ t: t0, pose: 'run', expr: 'happy' }]); w.onUpdate((t) => { const k = Math.max(0, t - t0) * 0.8; f.group.position.x = -0.35 + k; p.group.position.x = 0.4 + k; a.group.position.x = 1.1 + k; });
    move(w, frameShot([f, p, a, [-0.9, 3.2, -0.4]], { size: 'full', yaw: -0.1, fov: 70 }), frameShot([f, p, a, [1.6, 3.0, -0.4]], { size: 'full', yaw: 0.12, fov: 70 }), 0.8, 1.6); return w; } },
  // 7 Fix: no warrant
  { word: 75, build(s) { const w = coast(); const x = card(w, FIX, [0, 0, 0.3], 'stunned', 'angry');
    const b = sign(w, [['NO WARRANT!', RED, 100]], [0, 2.8, -0.6], [1.4, 0.45], GOLD); w.onUpdate(pop(b, at(78)(s)));
    x.swaps([{ t: at(80)(s), pose: 'point', expr: 'shout' }]);
    move(w, frameShot([x], { size: 'medium', angle: 'low', yaw: 0.25 }), frameShot([x], { size: 'close', angle: 'low', yaw: 0.05 }), 0.5, 1.0); return w; } },
  // 8 Hong Kong: Fix tricks Passepartout, he falls asleep
  { word: 84, build(s) { const w = room(); const p = card(w, PASS, [0.4, 0, 0.3], 'stand', 'happy'); const x = card(w, FIX, [-0.45, 0, 0.2], 'thumb', 'smug');
    const a = sign(w, [['HONG KONG', INK, 96]], [0, 2.85, -0.6], [1.3, 0.42], GOLD); w.onUpdate(pop(a, 0.05));
    const z = sign(w, [['Z Z Z', '#2f6fe0', 110]], [0.75, 2.2, -0.2], [0.9, 0.4]); w.onUpdate(pop(z, at(92)(s)));
    p.swaps([{ t: at(92)(s), pose: 'lean', expr: 'blink' }]); w.onUpdate((t) => { if (t > at(92)(s)) p.group.rotation.z = Math.min(0.35, (t - at(92)(s)) * 0.5); });
    move(w, frameShot([p, x, [0, 3.1, -0.6]], { size: 'full', yaw: 0.15, fov: 68 }), frameShot([p, x, [0, 3.1, -0.6]], { size: 'full', yaw: -0.1, fov: 62 }), 0.5, 1.4); return w; } },
  // 9 ship leaves early without Fogg
  { word: 95, build(s) { const w = coast(); const sh = ship(); sh.position.set(0, 0, -6); w.scene.add(sh); { const sea = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), lambert('#2a6fb0')); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.04, -18); w.scene.add(sea); } const sm = puffCloud({ at: [0, 4.4, -6], r: 0.6, h: 1.2, n: 14, size: 0.5, color: '#e9edf3', shade: '#9aa6c0' }); w.scene.add(sm);
    const f = card(w, FOGG, [-0.3, 0, 0.6], 'stand', 'neutral'); const a = card(w, AOUDA, [0.45, 0, 0.5], 'stunned', 'surprised');
    const b = sign(w, [['LEFT EARLY!', RED, 100]], [0.1, 2.6, -0.3], [1.4, 0.45], GOLD); w.onUpdate(pop(b, at(99)(s)));
    w.onUpdate((t) => { sh.position.x = -t * 0.9; sm.position.x = -t * 0.9; }); f.swaps([{ t: at(101)(s), pose: 'shrug', expr: 'surprised' }]);
    move(w, frameShot([f, a, [3.5, 4.4, -6], [-3.5, 4.0, -6]], { size: 'wide', yaw: 0.1, fov: 70 }), frameShot([f, a, [3.0, 4.4, -6], [-3.8, 4.0, -6]], { size: 'wide', yaw: -0.05, fov: 64 }), 0.5, 1.4); return w; } },
  // 10 Fogg: hire a little boat
  { word: 103, build(s) { const w = coast(); const f = card(w, FOGG, [0, 0, 0.3], 'hips', 'smug');
    const b = sign(w, [['HIRE A', INK, 90], ['LITTLE BOAT!', RED, 84]], [0, 2.5, -0.6], [1.4, 0.62], GOLD); w.onUpdate(pop(b, at(106)(s)));
    f.swaps([{ t: at(106)(s), pose: 'point', expr: 'happy' }]);
    move(w, frameShot([f], { size: 'close', angle: 'low', yaw: -0.25 }), frameShot([f], { size: 'medium', angle: 'low', yaw: -0.05 }), 0.5, 0.9); return w; } },
  // 11 storm, tiny boat races to Shanghai, catches the steamer
  { word: 110, build(s) { const w = coast(); stormy(w); const b = boat(); b.position.set(0, 0, 0); w.scene.add(b); w.onUpdate(FLOAT(b, 1.6));
    const f = card(w, FOGG, [-0.35, 0.5, 0.15], 'hold', 'smug', 'fb'); const x = card(w, FIX, [0.4, 0.5, 0.1], 'stunned', 'surprised', 'xb'); f.group.scale.setScalar(0.6); x.group.scale.setScalar(0.6);
    w.onUpdate((t) => { const y = 0.5 + 0.08 * Math.sin(t * 3.84); f.group.position.y = y; x.group.position.y = y; });
    const sh = ship(); sh.scale.setScalar(0.6); sh.position.set(5, 0, -5); w.scene.add(sh); const t1 = at(121)(s); w.onUpdate((t) => { sh.position.x = 5 - Math.max(0, t - t1 + 1) * 1.2; });
    const a = sign(w, [['SHANGHAI →', RED, 96]], [0, 2.55, 0.6], [1.3, 0.42], GOLD); w.onUpdate(pop(a, at(119)(s)));
    const c = sign(w, [['JUST IN TIME!', RED, 84]], [0, 2.55, 0.65], [1.4, 0.42]); w.onUpdate(pop(c, at(126)(s))); w.onUpdate((t) => { if (t >= at(126)(s)) a.visible = false; });
    x.swaps([{ t: at(126)(s), pose: 'cheer', expr: 'happy' }]); f.swaps([{ t: at(126)(s), pose: 'thumb', expr: 'happy' }]);
    animateFx(w);
    move(w, frameShot([[1.4, 2.8, 0], [-1.4, 0, 0.4], [0, 3.5, -0.4]], { size: 'full', yaw: 0.2, fov: 72 }), frameShot([[1.6, 2.8, 0], [-1.4, 0, 0.4], [0.3, 3.5, -0.4]], { size: 'full', yaw: -0.05, fov: 66 }), 0.5, 2.0); return w; } },
  // 12 Japan: no money, joins a circus
  { word: 129, build(s) { const w = desert({ sunset: true }); const p = card(w, PASS, [0, 0, 0.3], 'shrug', 'surprised');
    const a = sign(w, [['JAPAN', INK, 110]], [0, 3.0, -0.6], [1.0, 0.42], GOLD); w.onUpdate(pop(a, 0.05));
    const b = sign(w, [['NO MONEY', RED, 96]], [0, 2.45, -0.55], [1.2, 0.42]); w.onUpdate(pop(b, at(133)(s)));
    const c = sign(w, [['CIRCUS!', RED, 120]], [0, 2.45, -0.5], [1.2, 0.45], GOLD); w.onUpdate(pop(c, at(139)(s))); w.onUpdate((t) => { if (t >= at(139)(s)) b.visible = false; });
    p.swaps([{ t: at(137)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([p, [0, 3.3, -0.6]], { size: 'full', yaw: -0.2, fov: 62 }), frameShot([p, [0, 3.3, -0.6]], { size: 'full', yaw: 0.12, fov: 56 }), 0.5, 1.4); return w; } },
  // 13 human pyramid, Fogg in the crowd
  { word: 143, build(s) { const w = desert({ night: true }); const P = [];
    for (let i = 0; i < 3; i++) P.push(card(w, ACRO(i), [-0.75 + i * 0.75, 0, -0.4], 'raise', 'happy', 'a' + i));
    for (let i = 0; i < 2; i++) P.push(card(w, ACRO(i + 3), [-0.38 + i * 0.75, 1.3, -0.45], 'raise', 'happy', 'b' + i));
    const p = card(w, PASS, [0, 2.45, -0.5], 'cheer', 'happy'); const f = card(w, FOGG, [1.1, 0, 1.2], 'stand', 'neutral');
    const a = sign(w, [['HUMAN PYRAMID', RED, 72]], [-0.6, 4.8, -0.6], [1.4, 0.42], GOLD); w.onUpdate(pop(a, at(148)(s)));
    p.swaps([{ t: at(151)(s), pose: 'point', expr: 'surprised' }]);
    move(w, frameShot([p, f, ...P, [-0.6, 5.1, -0.6]], { size: 'full', angle: 'low', yaw: 0.12, fov: 70 }), frameShot([p, f, ...P, [-0.6, 5.1, -0.6]], { size: 'full', angle: 'low', yaw: -0.08, fov: 64 }), 0.5, 1.8); return w; } },
  // 14 Master!
  { word: 156, build(s) { const w = desert({ night: true }); const p = card(w, PASS, [0, 0, 0.3], 'raise', 'shout');
    w.scene.add(soundRings({ at: [0, 1.5, 0.2], t0: 0.1, t1: 0.8, every: 0.25, r0: 0.5, r1: 1.4, life: 0.5, color: '#ffffff' }));
    move(w, frameShot([p], { size: 'close', yaw: 0.2 }), frameShot([p], { size: 'close', yaw: 0.05 }), 0.3, 0.6); return w; } },
  // 15 pyramid crashes
  { word: 157, build(s) { const w = desert({ night: true }); const P = [];
    for (let i = 0; i < 3; i++) P.push(card(w, ACRO(i), [-0.75 + i * 0.75, 0, -0.4], 'raise', 'happy', 'a' + i));
    for (let i = 0; i < 2; i++) P.push(card(w, ACRO(i + 3), [-0.38 + i * 0.75, 1.3, -0.45], 'raise', 'happy', 'b' + i));
    const p = card(w, PASS, [0, 2.45, -0.5], 'raise', 'shout'); P.push(p);
    const t0 = at(161)(s) - 0.2; for (const c of P) c.swaps([{ t: t0, pose: 'stunned', expr: 'stunned' }]);
    const base = P.map((c) => c.group.position.clone()); const dir = [-1, 0.3, 1, -0.8, 0.9, 0.2];
    w.onUpdate((t) => { const k = Math.max(0, t - t0); P.forEach((c, i) => { const b = base[i]; c.group.position.set(b.x + dir[i] * k * 0.9, Math.max(0, b.y - 4.9 * k * k), b.z + k * 0.3); c.group.rotation.z = -dir[i] * Math.min(1.3, k * 2.2); }); });
    const a = sign(w, [['CRASH!', RED, 140]], [0, 3.9, -0.8], [1.3, 0.55], GOLD); w.onUpdate(pop(a, at(162)(s)));
    move(w, frameShot([...P, [0, 4.3, -0.8], [-1.8, 0, 0], [1.8, 0, 0]], { size: 'full', yaw: -0.1, fov: 70 }), frameShot([...P, [0, 4.3, -0.8], [-1.8, 0, 0], [1.8, 0, 0]], { size: 'full', yaw: 0.08, fov: 72 }), 0.4, 1.2); return w; } },
  // 16 Follow for Part 3
  { word: 164, build(s) { const w = desert({ sunset: true }); const f = card(w, FOGG, [-0.42, 0, 0.3], 'point', 'smug'); const p = card(w, PASS, [0.42, 0, 0.2], 'wave', 'happy');
    sign(w, [['FOLLOW', INK, 110], ['FOR PART 3', RED, 90]], [0, 2.85, -0.4], [1.4, 0.7], GOLD);
    move(w, frameShot([f, p, [0, 3.25, -0.4]], { size: 'full', yaw: -0.12, fov: 70 }), frameShot([f, p, [0, 3.2, -0.4]], { size: 'full', yaw: 0.1, fov: 62 }), 0.4, 1.0); return w; } },
]);
export default exportFilm(SHOTS);
