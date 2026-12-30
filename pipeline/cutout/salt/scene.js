import { buildCoastSite, buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, wordAt, World, roundedBox, lambert, puffCloud, makeGlass } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
const INK = PALETTE.ink, RED = '#c81e1e', GOLD = '#ffe14a', SEA = '#2a8fd6';
const at = (i) => (s) => wordAt(WORDS, s, i);
function room() { const w = new World({ grade: 'interior' }); buildRoom(w, { poolAt: [-1.6, -0.6] }); w.scene.add(new THREE.HemisphereLight('#fff4ea', '#8a5a50', 1.0)); return w; }
function desert(opts = {}) { const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 3.2]], ...opts }); fitSun(d.sun, [0, 0], 12); return w; }
function coast() { const w = new World(); const d = buildCoastSite(w, { clear: [[0, 0, 9]] }); fitSun(d.sun, [0, 0], 14); return w; }
function sign(w, lines, pos, size = [1.5, 0.68], bg = '#fff6e0') { const p = makePoster({ lines, w: size[0], h: size[1], post: false, bg }); p.position.set(...pos); w.scene.add(p); return p; }
function move(w, A, B, tm = 0.7, dur = 1.1) { w.cameraFn = keyedCamera([{ t: 0, ...A }, { t: Math.max(0.45, tm), ...A, ease: 'linear' }, { t: Math.max(0.45, tm) + dur, ...B }], { drift: [0.03, 0, -0.05], wobble: 0.14 }); }
const pop = (p, t0) => (x) => { const k = Math.min(1, Math.max(0, (x - t0) / 0.25)); p.visible = x >= t0; p.scale.setScalar(Math.max(0.01, k) * (1 + 0.25 * Math.sin(k * Math.PI))); };
const HERO = { id: 'hero', body: '#2f6fe0', pattern: ['collar', 'buttons'], hair: 'tuft', turn: 0.3 };
const PAL = { id: 'pal', body: PALETTE.outfitOrange, pattern: ['vest'], hat: 'cap', hatColor: PALETTE.hatRed, turn: 0.4 };
const card = (w, cfg, pos, pose = 'stand', expr = 'neutral') => w.addCard(new Card(cfg, { pose, expr, name: cfg.id })).at(...pos);
const exportFilm = (SHOTS) => film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
// deterministic rain: n streaks looping down through a box
function rain(w, { box = [-1.6, 1.6, -1.2, 0.6], top = 4.2, n = 70, speed = 6 } = {}) {
  const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 4), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.85 }), n);
  const P = Array.from({ length: n }, (_, i) => [box[0] + ((i * 0.6180339) % 1) * (box[1] - box[0]), box[2] + ((i * 0.7548776) % 1) * (box[3] - box[2]), (i * 0.5698403) % 1]);
  const o = new THREE.Object3D(); w.scene.add(m);
  w.onUpdate((t) => { P.forEach(([x, z, ph], i) => { const y = top - (((t * speed) / top + ph) % 1) * top; o.position.set(x, y, z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; });
  return m;
}
function rock(w, pos, s = 1) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 * s, 0), lambert('#8d8478')); r.position.set(pos[0], 0.4 * s, pos[2]); r.scale.y = 0.75; w.scene.add(r); return r; }
// little salt cubes drifting along a path (river) or popping off a rock
function saltBits(w, n, fn) { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), lambert('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.35 }), n); const o = new THREE.Object3D(); w.scene.add(m);
  w.onUpdate((t) => { for (let i = 0; i < n; i++) { const [x, y, z, sc] = fn(t, i); o.position.set(x, y, z); o.rotation.set(t * 2 + i, t + i, 0); o.scale.setScalar(sc); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }); return m; }
function river(w, { x0 = -3, x1 = 3, z = -0.9, wd = 0.9 } = {}) { const r = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.04, wd), lambert(SEA, { emissive: SEA, emissiveIntensity: 0.25 })); r.position.set((x0 + x1) / 2, 0.03, z); w.scene.add(r); return r; }
function seaPlane(w, z = -1.6) { const s = new THREE.Mesh(new THREE.BoxGeometry(14, 0.05, 6), lambert(SEA, { emissive: SEA, emissiveIntensity: 0.25 })); s.position.set(0, 0.03, z - 3); w.scene.add(s); return s; }
function sun(w, pos) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffd23a' })); s.position.set(...pos); w.scene.add(s); return s; }

const SHOTS = onWords(WORDS, [
  // 0 hook: why is the sea salty? pal spits out sea water
  { word: 0, build(s) { const w = coast(); seaPlane(w, -1.4); const h = card(w, HERO, [-0.4, 0, 0.3], 'shrug', 'surprised'); const p = card(w, PAL, [0.42, 0, 0.15], 'hold', 'angry');
    const g = makeGlass({ drink: SEA }); p.hold(g, { hand: 'hold' });
    sign(w, [['WHY IS THE SEA', INK, 72], ['SALTY?', RED, 120]], [0, 2.85, -0.4], [1.5, 0.74], GOLD);
    p.swaps([{ t: 0.9, expr: 'stunned' }]); h.swaps([{ t: at(6)(s), pose: 'point', expr: 'smug' }]);
    move(w, frameShot([h, p], { size: 'medium', yaw: 0.15 }), frameShot([h, p], { size: 'medium', yaw: -0.08 }), 0.5, 1.4); return w; } },
  // 1 it starts with rain
  { word: 9, build(s) { const w = desert(); rain(w); const h = card(w, HERO, [0, 0, 0.3], 'raise', 'surprised');
    const a = sign(w, [['RAIN', SEA, 140]], [0.0, 2.55, -0.7], [1.1, 0.48], '#ffffff'); w.onUpdate(pop(a, at(13)(s)));
    move(w, frameShot([h], { size: 'medium', angle: 'low', yaw: 0.2 }), frameShot([h], { size: 'medium', angle: 'low', yaw: -0.05 }), 0.45, 0.9); return w; } },
  // 2 slightly acidic rain dissolves bits of salt from rocks
  { word: 14, build(s) { const w = desert(); rain(w, { box: [0.0, 1.6, -1.4, -0.2] }); rock(w, [0.75, 0, -0.8], 1.3); const h = card(w, HERO, [-0.55, 0, 0.3], 'point', 'neutral');
    const a = sign(w, [['A TINY BIT', INK, 76], ['ACIDIC', RED, 110]], [-0.55, 2.6, -0.4], [1.05, 0.6], GOLD); w.onUpdate(pop(a, at(17)(s)));
    const t0 = at(27)(s); saltBits(w, 14, (t, i) => { const k = Math.max(0, ((t - t0) * 0.6 + i / 14) % 1); return [0.75 + Math.sin(i * 2.3) * 0.5 * k, 0.75 + k * 0.6, -0.8 + 0.6 * k, t > t0 ? 1 : 0.001]; });
    const b = sign(w, [['SALT + MINERALS', RED, 64]], [0.75, 1.75, -0.6], [1.15, 0.32]); w.onUpdate(pop(b, at(30)(s)));
    h.swaps([{ t: at(26)(s), pose: 'stand', expr: 'surprised' }]);
    move(w, frameShot([h, [1.4, 2.0, -0.8], [-1.1, 2.9, -0.4]], { size: 'full', yaw: -0.15, fov: 68 }), frameShot([h, [1.4, 2.0, -0.8], [-1.1, 2.9, -0.4]], { size: 'full', yaw: 0.12, fov: 60 }), 0.6, 1.6); return w; } },
  // 3 rivers carry the bits to the sea
  { word: 33, build(s) { const w = desert(); river(w); const h = card(w, HERO, [0.3, 0, 0.35], 'walk', 'happy');
    saltBits(w, 24, (t, i) => [2.5 - (((t * 0.9) + i * 0.21) % 5), 0.09, -0.9 + Math.sin(i * 1.7) * 0.3, 1]);
    const a = sign(w, [['TO THE SEA →', INK, 80]], [-0.2, 2.55, -0.6], [1.4, 0.38], GOLD); w.onUpdate(pop(a, at(39)(s)));
    w.onUpdate((t) => { h.group.position.x = 0.3 - t * 0.25; });
    move(w, frameShot([h, [1.2, 0.0, -0.9], [-1.2, 2.8, -0.6]], { size: 'full', angle: 'high', yaw: 0.1, fov: 66 }), frameShot([h, [0.8, 0.0, -0.9], [-1.4, 2.8, -0.6]], { size: 'full', yaw: -0.08, fov: 62 }), 0.5, 1.2); return w; } },
  // 4 rivers stay fresh: new rain keeps topping them up
  { word: 43, build(s) { const w = desert({ sunset: true }); river(w, { z: -0.6 }); rain(w, { box: [-1.6, 1.6, -1.0, -0.2], n: 50 }); const p = card(w, PAL, [0.0, 0, 0.35], 'hold', 'happy');
    const g = makeGlass({ drink: '#bfe6ff' }); p.hold(g, { hand: 'hold' });
    const a = sign(w, [['RIVERS', INK, 90], ['STAY FRESH', SEA, 80]], [0, 2.6, -0.8], [1.3, 0.6], '#ffffff'); w.onUpdate(pop(a, at(45)(s)));
    p.swaps([{ t: at(49)(s), pose: 'thumb', expr: 'smug' }]);
    move(w, frameShot([p], { size: 'medium', yaw: -0.2 }), frameShot([p], { size: 'medium', yaw: 0.1 }), 0.5, 1.2); return w; } },
  // 5 at sea the sun lifts the water away; the salt stays
  { word: 53, build(s) { const w = coast(); seaPlane(w, -1.0); const su = sun(w, [1.3, 4.0, -3.5]); const h = card(w, HERO, [-0.5, 0, 0.35], 'point', 'neutral');
    const st = puffCloud({ at: [0.75, 0.5, -1.1], r: 0.6, h: 2.0, n: 18, size: 0.3, color: '#ffffff', shade: '#b8cfee', keys: [[0, 0], [0.6, 1]] }); w.scene.add(st);
    const t1 = at(64)(s); const pile = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.45, 16), lambert('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.3 })); pile.position.set(0.55, 0.22, -0.4); w.scene.add(pile);
    w.onUpdate((t) => { const k = Math.min(1, Math.max(0, (t - t1) / 0.8)); pile.visible = k > 0; pile.scale.setScalar(Math.max(0.01, k)); st.position.y = (t * 0.4) % 1.2; su.scale.setScalar(1 + 0.05 * Math.sin(t * 3)); });
    const a = sign(w, [['WATER GOES UP', SEA, 70], ['SALT STAYS', RED, 90]], [-0.5, 2.65, -0.5], [1.25, 0.66], GOLD); w.onUpdate(pop(a, at(62)(s)));
    h.swaps([{ t: t1, pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, [1.3, 2.6, -1.5], [-1.2, 3.0, -0.5]], { size: 'full', yaw: 0.15, fov: 70 }), frameShot([h, [1.3, 2.6, -1.5], [-1.2, 3.0, -0.5]], { size: 'full', yaw: -0.08, fov: 62 }), 0.6, 1.4); return w; } },
  // 6 hot vents on the sea floor
  { word: 67, build(s) { const w = desert({ night: true }); const v = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.1, 10, 1, true), lambert('#3a3440')); v.position.set(0.6, 0.55, -0.9); w.scene.add(v);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshBasicMaterial({ color: '#ff7a2a' })); glow.position.set(0.6, 1.1, -0.9); w.scene.add(glow);
    const pc = puffCloud({ at: [0.6, 1.9, -0.9], r: 0.4, h: 1.8, n: 16, size: 0.3, color: '#5a5560', shade: '#2a2a35' }); w.scene.add(pc); w.onUpdate((t) => { pc.position.y = (t * 0.5) % 0.8; glow.scale.setScalar(1 + 0.2 * Math.sin(t * 9)); });
    const h = card(w, HERO, [-0.5, 0, 0.35], 'stunned', 'surprised');
    const a = sign(w, [['HOT VENTS', RED, 96], ['ON THE SEA FLOOR', INK, 56]], [-0.5, 2.6, -0.5], [1.2, 0.6], GOLD); w.onUpdate(pop(a, at(68)(s)));
    move(w, frameShot([h, [1.3, 2.6, -0.9], [-1.1, 2.9, -0.5]], { size: 'full', angle: 'low', yaw: -0.15, fov: 68 }), frameShot([h, [1.3, 2.6, -0.9], [-1.1, 2.9, -0.5]], { size: 'full', angle: 'low', yaw: 0.1, fov: 62 }), 0.5, 1.0); return w; } },
  // 7 3.5 percent of seawater is salt
  { word: 76, build(s) { const w = coast(); seaPlane(w, -1.2); const h = card(w, HERO, [0, 0, 0.3], 'hips', 'smug');
    const a = sign(w, [['3.5%', RED, 170], ['IS SALT', INK, 90]], [0, 2.6, -0.6], [1.3, 0.8], GOLD); w.onUpdate(pop(a, at(82)(s)));
    h.swaps([{ t: at(86)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h], { size: 'medium', angle: 'high', yaw: 0.2 }), frameShot([h], { size: 'medium', yaw: -0.05 }), 0.5, 1.0); return w; } },
  // 8 more than a teaspoon of salt in every glass
  { word: 87, build(s) { const w = room(); const p = card(w, PAL, [0, 0, 0.3], 'hold', 'surprised'); const g = makeGlass({ drink: SEA }); p.hold(g, { hand: 'hold' });
    const a = sign(w, [['1+ TEASPOON', RED, 84], ['IN EVERY GLASS', INK, 66]], [0, 2.5, -0.6], [1.4, 0.64], GOLD); w.onUpdate(pop(a, at(93)(s)));
    p.swaps([{ t: at(97)(s), expr: 'stunned' }]);
    move(w, frameShot([p], { size: 'medium', yaw: -0.2 }), frameShot([p], { size: 'close', yaw: 0.05 }), 0.5, 1.0); return w; } },
  // 9 CTA
  { word: 99, build(s) { const w = coast(); seaPlane(w, -1.4); const h = card(w, HERO, [-0.4, 0, 0.3], 'point', 'happy'); const p = card(w, PAL, [0.4, 0, 0.15], 'wave', 'happy');
    sign(w, [['DID YOU KNOW?', INK, 76]], [0, 3.0, -0.4], [1.5, 0.42], GOLD); const b = sign(w, [['COMMENT', RED, 80], ['& FOLLOW', INK, 76]], [0, 2.4, -0.35], [1.2, 0.6]); w.onUpdate(pop(b, at(107)(s)));
    p.swaps([{ t: at(115)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.3, -0.4]], { size: 'full', yaw: 0.12, fov: 72 }), frameShot([h, p, [0, 3.2, -0.4]], { size: 'full', yaw: -0.1, fov: 64 }), 0.5, 1.4); return w; } },
]);
export default exportFilm(SHOTS);
