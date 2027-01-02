import { buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert, glow, addDaylight, makeSky, makeClouds } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
const INK = PALETTE.ink, RED = '#c81e1e', GOLD = '#ffe14a', WATER = '#5ac8ff';
const at = (i) => (s) => wordAt(WORDS, s, i);
function room() { const w = new World({ grade: 'interior' }); buildRoom(w, { poolAt: [-1.6, -0.6] }); w.scene.add(new THREE.HemisphereLight('#fff4ea', '#8a5a50', 1.0)); return w; }
function iceland({ crater = false } = {}) { const w = new World(); const s = w.scene;
  s.add(makeSky({ zenith: '#3f7fd0', horizon: '#d6e8f4' })); s.fog = new THREE.FogExp2('#cfe0ec', 0.006);
  const { sun } = addDaylight(s, { dir: [-0.5, 0.75, 0.45] }); w.sun = sun; fitSun(sun, [0, 0], 12);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), lambert(crater ? '#5a5650' : '#6f8a5a')); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; s.add(g);
  if (!crater) { const v = new THREE.Mesh(new THREE.ConeGeometry(26, 20, 40, 1, true), lambert('#5d5a57')); v.position.set(4, 10, -60); s.add(v);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(9.2, 7, 40), lambert('#f4f8fb')); cap.position.set(4, 16.6, -60); s.add(cap);
    for (const [x, z, r] of [[-30, -70, 14], [40, -80, 18], [-55, -50, 10]]) { const h = new THREE.Mesh(new THREE.ConeGeometry(r, r * 0.6, 24), lambert('#7c8a7a')); h.position.set(x, r * 0.3, z); s.add(h); } }
  else { for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2 + (i % 3) * 0.5), lambert(i % 2 ? '#4a4642' : '#6a655f')); r.position.set(Math.cos(a) * 7, 0.6, Math.sin(a) * 7 - 2); s.add(r); }
    for (const [x, z] of [[-4, -6], [5, -7], [0, -9]]) { const sn = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 10).scale(1.6, 0.4, 1), lambert('#f4f8fb')); sn.position.set(x, 0.2, z); s.add(sn); } }
  s.add(makeClouds([{ pos: [-120, 80, -300], size: 12, seed: 3 }, { pos: [150, 90, -320], size: 14, seed: 5 }, { pos: [20, 110, -360], size: 10, seed: 8 }]));
  return w; }
function cave({ lamp = [0.3, 2.8, -0.2], k = 1 } = {}) { const w = new World({ grade: 'interior' }); const s = w.scene; s.background = new THREE.Color('#0d0806'); s.fog = new THREE.FogExp2('#0d0806', 0.09);
  const { sun } = addDaylight(s, { dir: [0.3, 0.8, 0.5], sun: 0.55 * k, hemi: 0.7 * k, color: '#ffb070', sky: '#6a4a34', ground: '#24160e' }); w.sun = sun; fitSun(sun, [0, 0], 8);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), lambert('#5a3f2e')); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; s.add(g);
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 30; i++) { const side = i % 2 ? 1 : -1; const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7 + R() * 0.9), lambert(['#6b4a35', '#4f3626', '#7a5a40'][i % 3])); r.position.set(side * (2.2 + R() * 1.5), R() * 3.2, 1.5 - R() * 10); r.rotation.set(R() * 3, R() * 3, 0); s.add(r); }
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2 + R()), lambert('#3e2a1e')); r.position.set(-3 + R() * 6, 4.6 + R() * 0.6, 1 - R() * 10); s.add(r); }
  for (let i = 0; i < 6; i++) { const st = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6 + R() * 0.5, 8), lambert('#6b4a35')); st.rotation.x = Math.PI; st.position.set(-1.6 + R() * 3.2, 3.9, -1 - R() * 6); s.add(st); }
  const L = new THREE.PointLight('#ffc27a', 5 * k, 9, 1.4); L.position.set(...lamp); s.add(L); w.lamp = L; return w; }
function lantern(c, level = () => 1) { const g = new THREE.Group(); const bm = new THREE.MeshLambertMaterial({ color: '#ffe9b0', emissive: '#ffcf70', emissiveIntensity: 2.2 }); glow(bm, 1);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 12), bm); g.add(b); const top = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.06, 12), lambert(INK)); top.position.y = 0.1; g.add(top);
  g.position.set(0.32, 0.85, 0.05); c.group.add(g); return g; }
function sign(w, lines, pos, size = [1.5, 0.68], bg = '#fff6e0') { const p = makePoster({ lines, w: size[0], h: size[1], post: false, bg }); p.position.set(...pos); w.scene.add(p); return p; }
function move(w, A, B, tm = 0.7, dur = 1.1) { w.cameraFn = keyedCamera([{ t: 0, ...A }, { t: Math.max(0.45, tm), ...A, ease: 'linear' }, { t: Math.max(0.45, tm) + dur, ...B }], { drift: [0.03, 0, -0.05], wobble: 0.14 }); }
const pop = (p, t0) => (x) => { const k = Math.min(1, Math.max(0, (x - t0) / 0.25)); p.visible = x >= t0; p.scale.setScalar(Math.max(0.01, k) * (1 + 0.25 * Math.sin(k * Math.PI))); };
const hideAt = (p, t1) => (x) => { if (x >= t1) p.visible = false; };
const LID = { id: 'lid', body: '#6b4a2e', pattern: ['collar', 'buttons', 'tie'], tie: RED, hair: 'part', turn: 0.3 };
const AXEL = { id: 'axel', body: PALETTE.outfitTeal, pattern: ['vest'], hair: 'tuft', turn: 0.35 };
const HANS = { id: 'hans', body: '#3d5a3a', pattern: ['belt', 'stripes'], hat: 'cap', hatColor: '#8a2a2a', turn: 0.35 };
const card = (w, cfg, pos, pose = 'stand', expr = 'neutral', name) => w.addCard(new Card(cfg, { pose, expr, name: name || cfg.id })).at(...pos);
const exportFilm = (SHOTS) => film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
const FULL = (list, o = {}) => frameShot(list, { size: 'full', fov: 66, ...o });
const trio = (w, poses = ['stand', 'stand', 'stand'], exprs = ['neutral', 'neutral', 'neutral'], z = 0.2) => [card(w, AXEL, [-0.85, 0, z], poses[0], exprs[0]), card(w, LID, [0, 0, z + 0.15], poses[1], exprs[1]), card(w, HANS, [0.85, 0, z], poses[2], exprs[2])];
let RUNE;
function runeTex() { if (RUNE) return RUNE; const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#efe0b8'; x.fillRect(0, 0, 512, 384);
  x.strokeStyle = '#3a2a1a'; x.lineWidth = 7; x.lineCap = 'round'; let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let row = 0; row < 5; row++) for (let col = 0; col < 9; col++) { const cx = 40 + col * 52, cy = 50 + row * 70; x.beginPath(); x.moveTo(cx, cy - 22); x.lineTo(cx, cy + 22);
    const n = 1 + Math.floor(R() * 2); for (let k = 0; k < n; k++) { const y0 = cy - 20 + R() * 20; x.moveTo(cx, y0); x.lineTo(cx + (R() > 0.5 ? 16 : -16), y0 + (R() > 0.5 ? 14 : -14)); } x.stroke(); }
  RUNE = new THREE.CanvasTexture(c); RUNE.colorSpace = THREE.SRGBColorSpace; return RUNE; }
function note(w, pos, s = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6 * s, 0.45 * s), new THREE.MeshBasicMaterial({ map: runeTex(), side: THREE.DoubleSide })); m.position.set(...pos); w.scene.add(m); return m; }
function book(w, pos) { const g = new THREE.Group(); const b = new THREE.Mesh(roundedBox(0.5, 0.1, 0.36, 0.02), lambert('#7a2a1a')); g.add(b); const p = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.33), lambert('#efe0b8')); p.position.set(0.02, 0, 0); g.add(p); g.position.set(...pos); w.scene.add(g); return g; }
function flask(w, pos, tipFn) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.3, 14), lambert('#8a6a3a')); g.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.1, 10), lambert('#5a4020')); n.position.y = 0.2; g.add(n);
  g.position.set(...pos); w.scene.add(g); if (tipFn) w.onUpdate((t) => { g.rotation.z = tipFn(t); }); return g; }
function fountain(w, from, t0, dir = [0, 0, 1]) { const M = new THREE.MeshBasicMaterial({ color: WATER }); const drops = []; for (let i = 0; i < 60; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.015, 8, 6), M); w.scene.add(d); drops.push(d); }
  w.onUpdate((t) => { drops.forEach((d, i) => { const u = ((t - t0) * 1.4 + i / 60) % 1; const on = t > t0; d.visible = on; if (!on) return; const sp = 1.6 + (i % 5) * 0.25, ang = ((i * 37) % 60) / 60 - 0.5;
    d.position.set(from[0] + dir[0] * sp * u + ang * 0.5 * u, from[1] + 1.2 * u - 2.6 * u * u, from[2] + dir[2] * sp * u); }); }); }
function duck(w, pos) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10).scale(1.4, 0.9, 1), lambert('#8a7a5a')); g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), lambert('#2e5a3a')); h.position.set(0.2, 0.14, 0); g.add(h);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 8), lambert('#e0a030')); bk.rotation.z = -Math.PI / 2; bk.position.set(0.32, 0.13, 0); g.add(bk); g.position.set(...pos); w.scene.add(g); return g; }
function suitcase(w, pos) { const g = new THREE.Group(); const b = new THREE.Mesh(roundedBox(0.55, 0.4, 0.18, 0.03), lambert('#8a5a2a')); b.position.y = 0.2; g.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 6, 12, Math.PI), lambert(INK)); h.position.y = 0.41; g.add(h); g.position.set(...pos); w.scene.add(g); return g; }
function holes(w, pts) { return pts.map(([x, z]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), new THREE.MeshBasicMaterial({ color: '#0a0706' })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); w.scene.add(m); return m; }); }

const SHOTS = onWords(WORDS, [
  // 0 hook: deep underground, water ran out
  { word: 0, build(s) { const w = cave(); const c = trio(w, ['knees', 'stand', 'stand'], ['stunned', 'surprised', 'neutral']); lantern(c[1]); flask(w, [-0.3, 1.0, 0.6], (t) => t < at(8)(s) ? 0 : Math.min(2.6, (t - at(8)(s)) * 6));
    const r = sign(w, [['NO WATER!', RED, 110]], [0, 2.55, -0.6], [1.3, 0.46], GOLD); w.onUpdate(pop(r, at(9)(s)));
    move(w, FULL(c.concat([[0, 2.8, -0.6]]), { yaw: 0.15 }), FULL(c.concat([[0, 2.8, -0.6]]), { yaw: -0.08, fov: 58 }), 0.3, 1.4); return w; } },
  // 1 title
  { word: 12, build(s) { const w = iceland(); const c = trio(w, ['point', 'raise', 'stand'], ['surprised', 'smug', 'neutral'], 0.4);
    const r = sign(w, [['JOURNEY TO THE', INK, 70], ['CENTRE OF THE EARTH', RED, 56]], [0, 3.05, -0.4], [2.0, 0.7], GOLD); w.onUpdate(pop(r, 0.05));
    const p = sign(w, [['PART 1', INK, 110]], [0, 2.4, -0.4], [0.9, 0.38]); w.onUpdate(pop(p, at(19)(s)));
    move(w, FULL(c.concat([[0, 3.3, -0.4]]), { yaw: -0.12, fov: 70 }), FULL(c.concat([[0, 3.3, -0.4]]), { yaw: 0.1, fov: 62 }), 0.4, 1.4); return w; } },
  // 2 Hamburg 1863, note inside an old book
  { word: 21, build(s) { const w = room(); const l = card(w, LID, [-0.4, 0, 0.3], 'hold', 'neutral'); const a = card(w, AXEL, [0.55, 0, 0.1], 'stand', 'neutral'); book(w, [-0.05, 0.95, 0.45]);
    const r = sign(w, [['HAMBURG', INK, 100], ['1863', RED, 110]], [0.1, 2.75, -0.5], [1.2, 0.64], GOLD); w.onUpdate(pop(r, 0.05));
    const n = note(w, [0.1, 1.35, 0.55], 0.8); w.onUpdate((t) => { const t0 = at(27)(s); n.visible = t > t0; if (t > t0) { const u = Math.min(1, (t - t0) / 0.6); n.position.y = 1.0 + 0.4 * u; n.rotation.z = 0.3 * (1 - u); } });
    l.swaps([{ t: at(27)(s), pose: 'point', expr: 'surprised' }]); a.swaps([{ t: at(28)(s), expr: 'surprised' }]);
    move(w, FULL([l, a, [0.1, 3.05, -0.5]], { yaw: 0.15 }), FULL([l, a, [0.1, 3.05, -0.5]], { yaw: -0.05, fov: 58 }), 0.4, 1.2); return w; } },
  // 3 runes, 300 years old
  { word: 33, build(s) { const w = room(); const l = card(w, LID, [-0.55, 0, 0.3], 'raise', 'smug'); note(w, [0.35, 1.45, 0.4], 1.5);
    const r = sign(w, [['300 YEARS', INK, 100], ['OLD!', RED, 110]], [0.3, 2.55, -0.3], [1.2, 0.62], GOLD); w.onUpdate(pop(r, at(37)(s)));
    move(w, frameShot([l, [0.9, 1.9, 0.4], [0.3, 2.9, -0.3]], { size: 'medium', yaw: -0.2 }), frameShot([l, [0.9, 1.9, 0.4], [0.3, 2.9, -0.3]], { size: 'medium', yaw: 0.05 }), 0.3, 1.0); return w; } },
  // 4 nobody eats
  { word: 41, build(s) { const w = room(); const l = card(w, LID, [-0.35, 0, 0.3], 'point', 'shout'); const a = card(w, AXEL, [0.5, 0, 0.15], 'stunned', 'stunned');
    const r = sign(w, [['NOBODY', INK, 100], ['EATS!', RED, 120]], [0.05, 2.7, -0.5], [1.15, 0.64], GOLD); w.onUpdate(pop(r, at(42)(s)));
    a.swaps([{ t: at(45)(s), pose: 'shrug', expr: 'surprised' }]);
    move(w, FULL([l, a, [0.05, 3.0, -0.5]], { yaw: -0.15, angle: 'low' }), FULL([l, a, [0.05, 3.0, -0.5]], { yaw: 0.05, fov: 58, angle: 'low' }), 0.3, 1.0); return w; } },
  // 5 Axel cracks it, backwards
  { word: 48, build(s) { const w = room(); const a = card(w, AXEL, [-0.4, 0, 0.3], 'point', 'surprised'); const l = card(w, LID, [0.55, 0, 0.1], 'stand', 'neutral');
    const b = sign(w, [['!SDRAWKCAB', INK, 90]], [0.1, 2.65, -0.4], [1.35, 0.42]); w.onUpdate(pop(b, at(51)(s))); const t1 = at(57)(s); w.onUpdate(hideAt(b, t1));
    const f = sign(w, [['BACKWARDS!', RED, 96]], [0.1, 2.65, -0.4], [1.35, 0.42], GOLD); w.onUpdate(pop(f, t1));
    a.swaps([{ t: at(53)(s), pose: 'cheer', expr: 'happy' }]); l.swaps([{ t: t1, pose: 'cheer', expr: 'happy' }]);
    move(w, FULL([a, l, [0.1, 2.95, -0.4]], { yaw: 0.15 }), FULL([a, l, [0.1, 2.95, -0.4]], { yaw: -0.05, fov: 58 }), 0.3, 1.2); return w; } },
  // 6 the message: volcano in Iceland -> centre of the Earth
  { word: 59, build(s) { const w = iceland(); const l = card(w, LID, [-0.2, 0, 0.5], 'point', 'smug'); note(w, [0.55, 1.2, 0.6], 0.8);
    const r = sign(w, [['GO DOWN', INK, 100], ['THE VOLCANO', RED, 80]], [0.2, 3.0, -0.4], [1.4, 0.64], GOLD); w.onUpdate(pop(r, at(60)(s))); const t1 = at(72)(s); w.onUpdate(hideAt(r, t1));
    const c = sign(w, [['CENTRE OF', INK, 90], ['THE EARTH!', RED, 96]], [0.2, 3.0, -0.4], [1.4, 0.64], GOLD); w.onUpdate(pop(c, t1));
    move(w, FULL([l, [0.2, 3.3, -0.4], [1.0, 1.5, 0.6]], { yaw: -0.2, fov: 70 }), FULL([l, [0.2, 3.3, -0.4], [1.0, 1.5, 0.6]], { yaw: 0.12, fov: 62 }), 0.6, 2.4); return w; } },
  // 7 Uncle, that's impossible
  { word: 81, build(s) { const w = room(); const a = card(w, AXEL, [0, 0, 0.3], 'shrug', 'surprised');
    const r = sign(w, [['IMPOSSIBLE!', RED, 96]], [0, 2.5, -0.5], [1.35, 0.44], GOLD); w.onUpdate(pop(r, at(83)(s)));
    move(w, frameShot([a, [0, 2.8, -0.5]], { size: 'medium', yaw: -0.2 }), frameShot([a, [0, 2.8, -0.5]], { size: 'close', yaw: 0.05 }), 0.2, 0.9); return w; } },
  // 8 pack your bags
  { word: 84, build(s) { const w = room(); const l = card(w, LID, [-0.3, 0, 0.3], 'hips', 'smug'); suitcase(w, [0.45, 0, 0.45]); suitcase(w, [0.75, 0, 0.2]);
    const r = sign(w, [['PACK', INK, 110], ['YOUR BAGS!', RED, 90]], [0.15, 2.7, -0.5], [1.25, 0.64], GOLD); w.onUpdate(pop(r, 0.1));
    move(w, FULL([l, [1.0, 0.5, 0.2], [0.15, 3.0, -0.5]], { yaw: 0.12 }), FULL([l, [1.0, 0.5, 0.2], [0.15, 3.0, -0.5]], { yaw: -0.05, fov: 58 }), 0.2, 0.9); return w; } },
  // 9 Iceland: Hans, quiet duck hunter
  { word: 88, build(s) { const w = iceland(); const h = card(w, HANS, [0.3, 0, 0.35], 'cross', 'neutral'); const l = card(w, LID, [-0.55, 0, 0.15], 'wave', 'happy'); duck(w, [1.0, 0.15, 0.5]);
    const r = sign(w, [['ICELAND', INK, 100]], [0, 3.05, -0.5], [1.1, 0.4], GOLD); w.onUpdate(pop(r, 0.05));
    const n = sign(w, [['HANS:', INK, 90], ['NEVER PANICS', RED, 70]], [0.2, 2.5, -0.5], [1.35, 0.6]); w.onUpdate(pop(n, at(92)(s)));
    move(w, FULL([h, l, [0, 3.3, -0.5], [1.2, 0.3, 0.5]], { yaw: 0.15 }), FULL([h, l, [0, 3.3, -0.5], [1.2, 0.3, 0.5]], { yaw: -0.08, fov: 58 }), 0.3, 1.4); return w; } },
  // 10 three dark holes
  { word: 100, build(s) { const w = iceland({ crater: true }); const c = trio(w, ['point', 'raise', 'stand'], ['surprised', 'neutral', 'neutral'], -0.9); holes(w, [[-0.95, 0.6], [0, 0.7], [0.95, 0.6]]);
    const qs = [-1.1, 0, 1.1].map((x, i) => { const q = sign(w, [['?', RED, 200]], [x, 0.3, 0.75], [0.28, 0.32]); w.onUpdate(pop(q, at(105)(s) + i * 0.15)); return q; });
    const r = sign(w, [['3 HOLES.', INK, 96], ['WHICH ONE?', RED, 90]], [0, 2.6, -1.3], [1.35, 0.62], GOLD); w.onUpdate(pop(r, at(105)(s)));
    move(w, FULL(c.concat([[0, 2.95, -1.3], [-1.35, 0, 0.6], [1.35, 0, 0.6]]), { yaw: -0.1, fov: 70 }), FULL(c.concat([[0, 2.95, -1.3], [-1.35, 0, 0.6], [1.35, 0, 0.6]]), { yaw: 0.1, fov: 64 }), 0.3, 1.4); return w; } },
  // 11 clouds for days, then the shadow points to the middle one
  { word: 110, build(s) { const w = iceland({ crater: true }); const c = trio(w, ['stand', 'cross', 'stand'], ['neutral', 'angry', 'neutral'], -0.9); const H = holes(w, [[-0.95, 0.6], [0, 0.7], [0.95, 0.6]]);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 2.6).translate(0, 1.3, 0), new THREE.MeshBasicMaterial({ color: '#1c1a18', transparent: true, opacity: 0 })); sh.rotation.x = -Math.PI / 2; sh.position.set(-2.6, 0.03, 0.7); w.scene.add(sh);
    const tS = at(116)(s), tP = at(122)(s); const amb = w.sun.intensity;
    w.onUpdate((t) => { w.sun.intensity = t < tS ? amb * 0.2 : amb; sh.material.opacity = t < tS ? 0 : 0.7 * Math.min(1, (t - tS) / 0.5); const u = Math.min(1, Math.max(0, (t - tS) / (tP - tS + 0.6)));
      sh.rotation.z = -0.5 + (-Math.PI / 2 + 0.5) * u; H[1].material.color.set(t > tP + 0.4 ? '#ff9a3a' : '#0a0706'); });
    c[1].swaps([{ t: tS, pose: 'point', expr: 'surprised' }, { t: tP + 0.4, pose: 'cheer', expr: 'happy' }]); c[0].swaps([{ t: tP + 0.4, pose: 'cheer', expr: 'happy' }]);
    const r = sign(w, [['THE MIDDLE', INK, 90], ['ONE!', RED, 110]], [0, 2.6, -1.3], [1.3, 0.62], GOLD); w.onUpdate(pop(r, tP + 0.3));
    const d = sign(w, [['CLOUDY...', INK, 100]], [0, 2.6, -1.3], [1.2, 0.42]); w.onUpdate(pop(d, 0.05)); w.onUpdate(hideAt(d, tS));
    move(w, FULL(c.concat([[0, 2.95, -1.3], [-2.0, 0, 0.7], [1.35, 0, 0.6]]), { yaw: 0.1, fov: 70 }), FULL(c.concat([[0, 2.95, -1.3], [-2.0, 0, 0.7], [1.35, 0, 0.6]]), { yaw: -0.08, fov: 64 }), 0.4, 2.0); return w; } },
  // 12 down they go
  { word: 127, build(s) { const w = cave(); const c = trio(w, ['wave', 'point', 'stand'], ['surprised', 'smug', 'neutral'], -0.2); lantern(c[1]);
    c.forEach((x, i) => { const y0 = 2.6; w.onUpdate((t) => { const u = Math.min(1, Math.max(0, (t - 0.1 - i * 0.25) / 0.9)); x.group.position.y = y0 * (1 - u); }); });
    const r = sign(w, [['INTO THE', INK, 90], ['DARK...', RED, 100]], [0, 2.75, -0.8], [1.2, 0.62], GOLD); w.onUpdate(pop(r, at(130)(s)));
    move(w, FULL(c.concat([[0, 3.0, -0.8]]), { yaw: -0.1, fov: 70, angle: 'low' }), FULL(c.concat([[0, 3.0, -0.8]]), { yaw: 0.1, fov: 62, angle: 'low' }), 0.3, 1.2); return w; } },
  // 13 wrong tunnel, water runs out, Axel can barely stand
  { word: 133, build(s) { const w = cave(); const a = card(w, AXEL, [-0.3, 0, 0.35], 'stand', 'neutral'); const l = card(w, LID, [0.55, 0, 0.1], 'stand', 'neutral'); lantern(l); flask(w, [0.1, 1.1, 0.6], (t) => t < at(140)(s) ? 0 : Math.min(2.8, (t - at(140)(s)) * 6));
    const r = sign(w, [['WRONG', INK, 100], ['TUNNEL!', RED, 100]], [0.1, 2.65, -0.6], [1.15, 0.62], GOLD); w.onUpdate(pop(r, at(137)(s))); w.onUpdate(hideAt(r, at(141)(s)));
    const n = sign(w, [['NO WATER', RED, 100]], [0.1, 2.65, -0.6], [1.25, 0.44], GOLD); w.onUpdate(pop(n, at(141)(s)));
    a.swaps([{ t: at(141)(s), pose: 'shrug', expr: 'stunned' }, { t: at(145)(s), pose: 'knees', expr: 'stunned' }]); l.swaps([{ t: at(144)(s), pose: 'stunned', expr: 'surprised' }]);
    move(w, FULL([a, l, [0.1, 2.95, -0.6]], { yaw: 0.15 }), FULL([a, l, [0.1, 2.95, -0.6]], { yaw: -0.05, fov: 58 }), 0.4, 1.6); return w; } },
  // 14 Hans listens to the rock: a river!
  { word: 148, build(s) { const w = cave(); const h = card(w, HANS, [0.35, 0, 0.2], 'stand', 'neutral'); const a = card(w, AXEL, [-0.6, 0, 0.4], 'knees', 'stunned');
    const wall = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4), lambert('#6b4a35')); wall.position.set(1.9, 1.1, -0.2); w.scene.add(wall); lantern(h);
    h.swaps([{ t: at(150)(s), pose: 'lean', expr: 'neutral' }, { t: at(157)(s), pose: 'point', expr: 'surprised' }]); a.swaps([{ t: at(158)(s), pose: 'stand', expr: 'surprised' }]);
    w.scene.add(soundRings({ at: [1.2, 1.2, 0], t0: at(156)(s), t1: at(160)(s), every: 0.4, r0: 0.3, r1: 1.2, life: 0.6, color: WATER }));
    const r = sign(w, [['A RIVER!', RED, 110]], [0.1, 2.6, -0.6], [1.2, 0.44], GOLD); w.onUpdate(pop(r, at(158)(s)));
    move(w, FULL([h, a, [1.3, 1.5, -0.2], [0.1, 2.9, -0.6]], { yaw: -0.15 }), FULL([h, a, [1.3, 1.5, -0.2], [0.1, 2.9, -0.6]], { yaw: 0.05, fov: 58 }), 0.3, 1.2); return w; } },
  // 15 pickaxe, hot water bursts: the Hansbach
  { word: 160, build(s) { const w = cave(); const h = card(w, HANS, [0.25, 0, 0.3], 'raise', 'neutral'); const a = card(w, AXEL, [-0.6, 0, 0.45], 'stand', 'surprised'); const l = card(w, LID, [-1.2, 0, 0.1], 'stand', 'surprised');
    const wall = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4), lambert('#6b4a35')); wall.position.set(1.8, 1.1, -0.3); w.scene.add(wall);
    const tB = at(165)(s); fountain(w, [0.9, 1.0, 0.2], tB, [-1, 0, 0.4]); h.swaps([{ t: at(161)(s) + 0.2, pose: 'lift', expr: 'happy' }]); a.swaps([{ t: tB, pose: 'cheer', expr: 'happy' }]); l.swaps([{ t: tB + 0.3, pose: 'cheer', expr: 'happy' }]);
    w.scene.add(soundRings({ at: [0.9, 1.0, 0.2], t0: tB, t1: tB + 0.8, every: 0.4, r0: 0.3, r1: 1.4, life: 0.5, color: '#ffffff' }));
    const r = sign(w, [['THE', INK, 70], ['HANSBACH!', RED, 96]], [-0.3, 2.75, -0.6], [1.3, 0.6], GOLD); w.onUpdate(pop(r, at(173)(s)));
    move(w, FULL([h, a, l, [1.3, 1.5, -0.3], [-0.3, 3.05, -0.6]], { yaw: 0.12, fov: 70 }), FULL([h, a, l, [1.3, 1.5, -0.3], [-0.3, 3.05, -0.6]], { yaw: -0.05, fov: 62 }), 0.3, 1.6); return w; } },
  // 16 deeper and deeper... Axel turns around: all alone
  { word: 175, build(s) { const w = cave(); const a = card(w, AXEL, [0, 0, 0.5], 'walk', 'neutral'); const l = card(w, LID, [-0.7, 0, -0.6], 'walk', 'neutral'); const h = card(w, HANS, [0.7, 0, -0.8], 'walk', 'neutral'); lantern(a);
    const tG = at(180)(s), tT = at(182)(s), tA = at(187)(s); w.onUpdate((t) => { l.group.visible = h.group.visible = t < tG + 0.5; const k = t < tG ? 0 : Math.min(1, (t - tG) / 0.5); l.group.position.z = -0.6 - 3 * k; h.group.position.z = -0.8 - 3 * k; w.lamp.intensity = 5 * (1 - 0.6 * Math.min(1, Math.max(0, (t - tT) / 1.0))); });
    a.swaps([{ t: tT, pose: 'stand', expr: 'surprised' }, { t: tA, pose: 'stunned', expr: 'stunned' }]);
    const r = sign(w, [['ALL', INK, 100], ['ALONE...', RED, 100]], [0, 2.6, -0.6], [1.1, 0.62], GOLD); w.onUpdate(pop(r, tA));
    move(w, FULL([a, l, h, [0, 2.9, -0.6]], { yaw: 0.1 }), frameShot([a, [0, 2.9, -0.6]], { size: 'medium', yaw: -0.05 }), Math.max(0.5, tT), 1.6); return w; } },
  // 17 follow for Part 2
  { word: 189, build(s) { const w = cave({ k: 0.7 }); const a = card(w, AXEL, [0, 0, 0.4], 'stand', 'surprised'); lantern(a);
    sign(w, [['FOLLOW', INK, 110], ['FOR PART 2', RED, 86]], [0, 2.7, -0.5], [1.35, 0.66], GOLD); a.swaps([{ t: 0.8, pose: 'peek', expr: 'surprised' }]);
    move(w, frameShot([a, [0, 3.0, -0.5]], { size: 'medium', yaw: 0.15 }), frameShot([a, [0, 3.0, -0.5]], { size: 'medium', yaw: -0.08 }), 0.3, 1.4); return w; } },
]);
export default exportFilm(SHOTS);
