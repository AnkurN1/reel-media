import { buildCoastSite, buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert, paintedTexture, puffCloud, falling, animateFx, flame } from 'cutout';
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
const SEA = (w, z = -17) => { const sea = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), lambert('#2a6fb0')); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.04, z); w.scene.add(sea); return sea; };
const FULL = (list, o = {}) => frameShot(list, { size: 'full', fov: 66, ...o });
function buffalo(w, pos, s = 1) { const g = new THREE.Group(); const m = lambert('#4a3424'), dk = lambert('#2e1f14');
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12).scale(1.3, 0.8, 0.7), m); b.position.y = 0.75; g.add(b);
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), dk); hump.position.set(0.35, 0.95, 0); g.add(hump);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), dk); h.position.set(0.8, 0.7, 0); g.add(h);
  for (const z of [-0.14, 0.14]) { const hn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 6), lambert('#e8e0cc')); hn.position.set(0.85, 0.92, z); hn.rotation.x = z > 0 ? 0.6 : -0.6; g.add(hn); }
  for (const [x, z] of [[-0.35, -0.18], [-0.35, 0.18], [0.35, -0.18], [0.35, 0.18]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 8), dk); l.position.set(x, 0.22, z); g.add(l); }
  g.scale.setScalar(s); g.position.set(...pos); w.scene.add(g); return g; }
function sledge(w) { const g = new THREE.Group(); const d = new THREE.Mesh(roundedBox(1.8, 0.12, 0.8, 0.04), lambert('#8a5a32')); d.position.y = 0.3; g.add(d);
  for (const z of [-0.35, 0.35]) { const r = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 0.05), lambert('#555')); r.position.set(0.05, 0.12, z); g.add(r); }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8), lambert('#5a3a20')); mast.position.set(0.3, 1.5, -0.35); g.add(mast);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 1.9); sh.lineTo(-1.2, 0.1); sh.lineTo(0, 0);
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sh), lambert('#f6efe0', { side: THREE.DoubleSide })); sail.position.set(0.3, 0.55, -0.35); g.add(sail); w.scene.add(g); return g; }
function snowGround(w) { const p = new THREE.Mesh(new THREE.CircleGeometry(60, 48), lambert('#b9c6dc')); p.rotation.x = -Math.PI / 2; p.position.y = 0.02; w.scene.add(p); }
function globe(w, pos) { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.SphereGeometry(0.9, 32, 24), lambert('#2f7fd0')); g.add(s);
  for (const [la, lo, r] of [[0.5, 0.3, 0.35], [-0.2, 1.6, 0.4], [0.3, 3.0, 0.45], [-0.5, 4.3, 0.3], [0.7, 5.2, 0.3]]) { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), lambert('#3fae4f')); c.position.setFromSphericalCoords(0.72, Math.PI / 2 - la, lo); c.scale.set(1, 0.6, 1); g.add(c); }
  g.position.set(...pos); w.scene.add(g); return g; }
function heart(w, pos, s = 1) { const sh = new THREE.Shape(); sh.moveTo(0, -0.3); sh.bezierCurveTo(-0.5, 0.05, -0.35, 0.45, 0, 0.2); sh.bezierCurveTo(0.35, 0.45, 0.5, 0.05, 0, -0.3);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), lambert('#e8345a', { emissive: '#e8345a', emissiveIntensity: 0.3 })); m.scale.setScalar(s); m.position.set(...pos); w.scene.add(m); return m; }
function fireworks(w, t0, t1) { for (const [x, y, c, d] of [[-1.2, 4.6, '#ff5ab0', 0], [1.3, 5.0, '#ffe14a', 0.4], [0.1, 5.4, '#5ad1ff', 0.8], [-0.6, 4.2, '#7dff8a', 1.2]])
  w.scene.add(soundRings({ at: [x, y, -2], t0: t0 + d, t1, every: 1.4, r0: 0.1, r1: 1.4, life: 0.9, color: c })); }

const SHOTS = onWords(WORDS, [
  // 0 hook: Fogg runs, clock 8:45, can't be late
  { word: 0, build(s) { const w = desert({ sunset: true }); const f = card(w, FOGG, [-0.45, 0, 0.5], 'run', 'surprised'); const p = card(w, PASS, [0.35, 0, 0.35], 'run', 'shout'); const c = clock(8, 45); c.position.set(0.15, 2.5, -0.6); w.scene.add(c);
    const b = sign(w, [['DAY 80!', RED, 110]], [0.15, 3.45, -0.6], [1.1, 0.42], GOLD); w.onUpdate(pop(b, 0.05)); const l = sign(w, [["DON'T BE LATE", INK, 66]], [0.15, 1.6, -0.8], [1.3, 0.32]); w.onUpdate(pop(l, at(8)(s)));
    w.onUpdate((t) => { f.group.position.y = 0.05 * Math.abs(Math.sin(t * 9)); p.group.position.y = 0.05 * Math.abs(Math.sin(t * 9 + 1)); });
    move(w, FULL([f, p, [0.15, 3.8, -0.6]], { yaw: 0.15 }), FULL([f, p, [0.15, 3.8, -0.6]], { yaw: -0.08, fov: 58 }), 0.4, 1.4); return w; } },
  // 1 title part 3 finale
  { word: 13, build(s) { const w = desert({ sunset: true }); const f = card(w, FOGG, [-0.42, 0, 0.3], 'hips', 'smug'); const p = card(w, PASS, [0.42, 0, 0.2], 'cheer', 'happy');
    sign(w, [['AROUND THE WORLD', INK, 66], ['IN 80 DAYS', RED, 96]], [0, 2.85, -0.4], [1.5, 0.68], GOLD); const b = sign(w, [['PART 3: FINALE', INK, 80]], [0, 2.22, -0.35], [1.3, 0.38]); w.onUpdate(pop(b, at(19)(s)));
    move(w, frameShot([f, p], { size: 'medium', yaw: 0.15 }), frameShot([f, p], { size: 'medium', yaw: -0.08 }), 0.5, 1.2); return w; } },
  // 2 ship across the Pacific
  { word: 23, build(s) { const w = coast(); SEA(w); const sh = ship(); sh.position.set(-1, 0, -6); w.scene.add(sh); w.onUpdate((t) => { sh.position.x = -1 + t * 0.6; sh.rotation.z = 0.02 * Math.sin(t * 2); });
    const f = card(w, FOGG, [-0.5, 0, 0.4], 'wave', 'happy'); const p = card(w, PASS, [0.2, 0, 0.3], 'cheer', 'happy'); const a = card(w, AOUDA, [0.9, 0, 0.25], 'wave', 'happy');
    const b = sign(w, [['TO SAN', INK, 80], ['FRANCISCO', RED, 90]], [0.2, 2.75, -0.6], [1.3, 0.62], GOLD); w.onUpdate(pop(b, at(29)(s)));
    move(w, FULL([f, p, a, [0.2, 3.1, -0.6]], { yaw: -0.12, fov: 70 }), FULL([f, p, a, [0.2, 3.1, -0.6]], { yaw: 0.1, fov: 62 }), 0.5, 1.6); return w; } },
  // 3 buffalo herd blocks the train
  { word: 32, build(s) { const w = desert(); const tr = train(); tr.position.set(1.0, 0, -2.2); w.scene.add(tr); const f = card(w, FOGG, [-0.6, 0, 0.6], 'hips', 'neutral');
    const herd = []; for (let i = 0; i < 7; i++) herd.push(buffalo(w, [4 + i * 1.1, 0, -1.0 + (i % 3) * 0.5], 0.8));
    const t0 = at(38)(s); w.onUpdate((t) => { herd.forEach((b, i) => { b.position.x = 4 + i * 1.1 - Math.max(0, t - t0 + 0.8) * 2.2; b.position.y = 0.03 * Math.abs(Math.sin(t * 8 + i)); }); });
    const b = sign(w, [['BUFFALO!', RED, 110]], [0.2, 2.9, -0.8], [1.2, 0.45], GOLD); w.onUpdate(pop(b, at(41)(s))); f.swaps([{ t: at(44)(s), pose: 'shrug', expr: 'angry' }]);
    move(w, FULL([f, [2.0, 3.2, -0.8], [-1.2, 3.0, 0]], { yaw: 0.12, fov: 72 }), FULL([f, [2.0, 3.2, -0.8], [-1.2, 3.0, 0]], { yaw: -0.1, fov: 64 }), 0.4, 1.8); return w; } },
  // 4 sledge with a sail over frozen plains
  { word: 47, build(s) { const w = desert({ night: true }); snowGround(w); const sl = sledge(w); sl.position.z = -0.1; const f = card(w, FOGG, [0.35, 0.36, 0.2], 'point', 'smug'); const a = card(w, AOUDA, [-0.35, 0.36, 0.2], 'stand', 'happy');
    w.scene.add(falling({ from: [0, 5, 0], t0: 0, every: 0.03, n: 160, size: [0.04, 0.04, 0.04], color: '#ffffff', spread: 4, g: 2.5 }));
    const t0 = at(52)(s); w.onUpdate((t) => { const y = t > t0 ? 0.03 * Math.sin(t * 14) : 0; sl.position.y = y; f.group.position.y = 0.36 + y; a.group.position.y = 0.36 + y; sl.rotation.z = t > t0 ? 0.03 * Math.sin(t * 9) : 0; });
    const b = sign(w, [['SAIL SLEDGE!', RED, 90]], [0, 3.15, -0.8], [1.35, 0.44], GOLD); w.onUpdate(pop(b, at(56)(s)));
    move(w, FULL([f, a, [0, 3.4, -0.8]], { yaw: -0.25, fov: 62 }), FULL([f, a, [0, 3.4, -0.8]], { yaw: 0.2, fov: 56 }), 0.4, 2.6); return w; } },
  // 5 New York, ship gone 45 minutes ago
  { word: 65, build(s) { const w = coast(); SEA(w); const sh = ship(); sh.position.set(6, 0, -14); sh.scale.setScalar(0.6); w.scene.add(sh); w.onUpdate((t) => { sh.position.x = 6 + t * 0.5; });
    const f = card(w, FOGG, [-0.35, 0, 0.35], 'stand', 'surprised'); const p = card(w, PASS, [0.45, 0, 0.25], 'point', 'shout');
    const a = sign(w, [['NEW YORK', INK, 100]], [0, 3.0, -0.5], [1.3, 0.44], GOLD); w.onUpdate(pop(a, 0.05)); const b = sign(w, [['45 MIN LATE!', RED, 80]], [0, 2.42, -0.5], [1.3, 0.42]); w.onUpdate(pop(b, at(73)(s)));
    move(w, FULL([f, p, [0, 3.3, -0.5]], { yaw: 0.12 }), FULL([f, p, [0, 3.3, -0.5]], { yaw: -0.08, fov: 58 }), 0.4, 1.4); return w; } },
  // 6 Then I shall buy a ship
  { word: 76, build(s) { const w = coast(); SEA(w); const f = card(w, FOGG, [0, 0, 0.3], 'hips', 'smug');
    const b = sign(w, [['I SHALL', INK, 90], ['BUY A SHIP.', RED, 90]], [0, 2.75, -0.6], [1.35, 0.64], GOLD); w.onUpdate(pop(b, at(78)(s))); f.swaps([{ t: at(79)(s), pose: 'point', expr: 'smug' }]);
    move(w, frameShot([f, [0, 3.1, -0.6]], { size: 'medium', angle: 'low', yaw: -0.2 }), frameShot([f, [0, 3.1, -0.6]], { size: 'medium', angle: 'low', yaw: 0.05 }), 0.3, 0.8); return w; } },
  // 7 burns the ship's wood
  { word: 82, build(s) { const w = coast(); SEA(w, -14); const sh = ship(); sh.position.set(0.6, 0, -5.5); w.scene.add(sh); w.onUpdate((t) => { sh.rotation.z = 0.02 * Math.sin(t * 2); });
    const fl = flame({ len: 1.4, r: 0.35, on: (t) => t > at(88)(s) ? 1 : 0 }); fl.rotation.x = Math.PI; fl.position.set(0.9, 3.6, -5.5); w.scene.add(fl);
    const sm = puffCloud({ at: [1.5, 5.2, -5.5], r: 0.8, h: 1.4, n: 16, size: 0.6, color: '#8a8f99', shade: '#50545c' }); w.scene.add(sm);
    const p = card(w, PASS, [-0.35, 0, 0.6], 'lift', 'happy'); const plank = new THREE.Mesh(roundedBox(1.0, 0.12, 0.2, 0.03), lambert('#a8683a')); plank.position.set(-0.35, 1.95, 0.75); w.scene.add(plank);
    const f = card(w, FOGG, [0.5, 0, 0.5], 'point', 'smug');
    const b = sign(w, [['BURN', RED, 100], ['THE WOOD!', INK, 90]], [-0.2, 3.0, -0.6], [1.2, 0.64], GOLD); w.onUpdate(pop(b, at(88)(s)));
    move(w, FULL([p, f, [1.6, 4.0, -5.5], [-0.2, 3.3, -0.6]], { yaw: 0.12, fov: 72 }), FULL([p, f, [1.6, 4.0, -5.5], [-0.2, 3.3, -0.6]], { yaw: -0.1, fov: 64 }), 0.5, 1.4); return w; } },
  // 8 Liverpool: Fix arrests him
  { word: 96, build(s) { const w = coast(); const f = card(w, FOGG, [0.4, 0, 0.3], 'stand', 'neutral'); const x = card(w, FIX, [-0.45, 0, 0.35], 'point', 'angry');
    const a = sign(w, [['LIVERPOOL', INK, 96]], [0, 2.9, -0.5], [1.3, 0.42], GOLD); w.onUpdate(pop(a, at(98)(s))); f.swaps([{ t: at(101)(s), pose: 'stunned', expr: 'surprised' }]);
    move(w, FULL([f, x, [0, 3.2, -0.5]], { yaw: -0.15 }), FULL([f, x, [0, 3.2, -0.5]], { yaw: 0.08, fov: 58 }), 0.3, 1.0); return w; } },
  // 9 Fix: under arrest!
  { word: 103, build(s) { const w = coast(); const x = card(w, FIX, [0, 0, 0.3], 'point', 'shout');
    const b = sign(w, [['UNDER', INK, 100], ['ARREST!', RED, 110]], [0, 2.7, -0.6], [1.2, 0.64], GOLD); w.onUpdate(pop(b, at(107)(s)));
    move(w, frameShot([x, [0, 3.0, -0.6]], { size: 'medium', yaw: 0.2 }), frameShot([x, [0, 3.0, -0.6]], { size: 'close', yaw: -0.05 }), 0.3, 1.0); return w; } },
  // 10 wrong man!
  { word: 109, build(s) { const w = coast(); const x = card(w, FIX, [-0.45, 0, 0.35], 'shrug', 'stunned'); const f = card(w, FOGG, [0.45, 0, 0.3], 'hips', 'angry'); const p = card(w, PASS, [1.15, 0, 0.1], 'point', 'happy');
    const b = sign(w, [['WRONG MAN!', RED, 96]], [0.2, 2.85, -0.5], [1.35, 0.45], GOLD); w.onUpdate(pop(b, at(117)(s))); const r = sign(w, [['ROBBER CAUGHT', INK, 60], ['3 DAYS AGO', RED, 64]], [0.2, 2.25, -0.5], [1.3, 0.56]); w.onUpdate(pop(r, at(111)(s)));
    move(w, FULL([x, f, p, [0.2, 3.2, -0.5]], { yaw: 0.12 }), FULL([x, f, p, [0.2, 3.2, -0.5]], { yaw: -0.08, fov: 60 }), 0.4, 1.4); return w; } },
  // 11 London 5 minutes late, lost
  { word: 122, build(s) { const w = room(); const c = clock(8, 50); c.position.set(0.5, 2.6, -0.7); w.scene.add(c); const f = card(w, FOGG, [-0.35, 0, 0.3], 'stand', 'surprised');
    const b = sign(w, [['5 MINUTES', INK, 86], ['TOO LATE!', RED, 90]], [0.45, 1.65, -0.6], [1.2, 0.6], GOLD); w.onUpdate(pop(b, at(125)(s))); f.swaps([{ t: at(129)(s), pose: 'stunned', expr: 'stunned' }]);
    move(w, FULL([f, [0.5, 3.3, -0.7]], { yaw: -0.15, fov: 62 }), FULL([f, [0.5, 3.3, -0.7]], { yaw: 0.08, fov: 56 }), 0.4, 1.6); return w; } },
  // 12 Aouda asks to marry, Passepartout runs
  { word: 133, build(s) { const w = room(); const f = card(w, FOGG, [0.1, 0, 0.3], 'stand', 'surprised'); const a = card(w, AOUDA, [-0.6, 0, 0.35], 'hold', 'happy'); const p = card(w, PASS, [0.9, 0, 0.1], 'stand', 'happy');
    const h = heart(w, [-0.25, 2.55, -0.2], 1.6); w.onUpdate((t) => { h.visible = t > at(138)(s); h.scale.setScalar(1.6 * (1 + 0.08 * Math.sin(t * 8))); }); f.swaps([{ t: at(139)(s), expr: 'happy' }]);
    const tR = at(142)(s); p.swaps([{ t: tR, pose: 'run', expr: 'happy' }]); w.onUpdate((t) => { if (t > tR) p.group.position.x = 0.9 + (t - tR) * 1.2; });
    move(w, FULL([f, a, [0.9, 1.6, 0.1], [-0.25, 3.0, -0.2]], { yaw: 0.15 }), FULL([f, a, [0.9, 1.6, 0.1], [-0.25, 3.0, -0.2]], { yaw: -0.05, fov: 60 }), 0.4, 1.4); return w; } },
  // 13 Master! Only Saturday!
  { word: 147, build(s) { const w = desert(); const p = card(w, PASS, [0, 0, 0.3], 'cheer', 'shout');
    const b = sign(w, [['TODAY IS ONLY', INK, 70], ['SATURDAY!', RED, 100]], [0, 2.7, -0.6], [1.4, 0.64], GOLD); w.onUpdate(pop(b, at(148)(s))); p.swaps([{ t: at(152)(s), pose: 'point', expr: 'happy' }]);
    w.onUpdate((t) => { p.group.position.y = 0.06 * Math.abs(Math.sin(t * 7)); });
    move(w, frameShot([p, [0, 3.0, -0.6]], { size: 'medium', angle: 'low', yaw: -0.2 }), frameShot([p, [0, 3.0, -0.6]], { size: 'medium', angle: 'low', yaw: 0.08 }), 0.3, 1.0); return w; } },
  // 14 gained a whole day (globe)
  { word: 157, build(s) { const w = desert({ sunset: true }); const g = globe(w, [0.35, 1.5, -0.3]); w.onUpdate((t) => { g.rotation.y = t * 1.6; }); const f = card(w, FOGG, [-0.75, 0, 0.5], 'point', 'surprised');
    const a = sign(w, [['TRAVEL EAST', INK, 80]], [0.3, 3.0, -0.5], [1.3, 0.4], GOLD); w.onUpdate(pop(a, at(158)(s))); const b = sign(w, [['+1 DAY!', RED, 120]], [0.3, 2.5, -0.5], [1.0, 0.45]); w.onUpdate(pop(b, at(163)(s)));
    f.swaps([{ t: at(165)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, FULL([f, [1.3, 2.4, -0.3], [0.3, 3.3, -0.5]], { yaw: 0.12 }), FULL([f, [1.3, 2.4, -0.3], [0.3, 3.3, -0.5]], { yaw: -0.08, fov: 60 }), 0.4, 1.4); return w; } },
  // 15 club, clock strikes, he wins
  { word: 167, build(s) { const w = room(); const c = clock(8, 45); c.position.set(0.55, 2.65, -0.7); w.scene.add(c); const f = card(w, FOGG, [-0.35, 0, 0.35], 'run', 'surprised'); const m1 = card(w, PAL1, [1.0, 0, -0.1], 'stand', 'surprised');
    const tIn = at(173)(s); w.onUpdate((t) => { f.group.position.x = t < tIn ? -1.4 + Math.min(1, t / Math.max(0.1, tIn)) * 1.05 : -0.35; }); f.swaps([{ t: tIn, pose: 'hips', expr: 'smug' }, { t: at(180)(s), pose: 'cheer', expr: 'happy' }]); m1.swaps([{ t: at(180)(s), pose: 'cheer', expr: 'happy' }]);
    w.scene.add(soundRings({ at: [0.55, 2.65, -0.6], t0: at(178)(s), t1: at(178)(s) + 1.2, every: 0.4, r0: 0.7, r1: 1.5, life: 0.6, color: '#ffffff' }));
    const b = sign(w, [['HE WINS!', RED, 110]], [0.4, 1.65, -0.6], [1.15, 0.45], GOLD); w.onUpdate(pop(b, at(180)(s)));
    move(w, FULL([f, m1, [0.55, 3.35, -0.7], [-1.0, 2.5, 0]], { yaw: -0.12, fov: 64 }), FULL([f, m1, [0.55, 3.35, -0.7]], { yaw: 0.08, fov: 58 }), 0.5, 1.6); return w; } },
  // 16 marries Aouda, the end
  { word: 182, build(s) { const w = desert({ sunset: true }); const f = card(w, FOGG, [-0.35, 0, 0.35], 'hold', 'happy'); const a = card(w, AOUDA, [0.35, 0, 0.35], 'hold', 'happy'); const p = card(w, PASS, [1.1, 0, 0.0], 'cheer', 'happy');
    heart(w, [0, 2.45, 0.0], 1.4); fireworks(w, 0.2, 99); const b = sign(w, [['THE END', RED, 110]], [0, 3.15, -0.5], [1.2, 0.45], GOLD); w.onUpdate(pop(b, at(186)(s)));
    move(w, FULL([f, a, p, [0, 3.4, -0.5]], { yaw: 0.1, fov: 68 }), FULL([f, a, p, [0, 3.4, -0.5]], { yaw: -0.08, fov: 60 }), 0.3, 1.4); return w; } },
  // 17 CTA: which adventure next
  { word: 188, build(s) { const w = desert(); const f = card(w, FOGG, [-0.4, 0, 0.35], 'wave', 'happy'); const p = card(w, PASS, [0.42, 0, 0.25], 'thumb', 'happy');
    sign(w, [['WHICH STORY', INK, 80], ['NEXT?', RED, 110]], [0, 3.0, -0.4], [1.4, 0.66], GOLD); const c = sign(w, [['COMMENT + FOLLOW', INK, 60]], [0, 2.38, -0.4], [1.4, 0.34]); w.onUpdate(pop(c, at(194)(s)));
    p.swaps([{ t: at(197)(s), pose: 'cheer' }]);
    move(w, FULL([f, p, [0, 3.35, -0.4]], { yaw: -0.12, fov: 70 }), FULL([f, p, [0, 3.35, -0.4]], { yaw: 0.1, fov: 62 }), 0.5, 1.6); return w; } },
]);
export default exportFilm(SHOTS);
