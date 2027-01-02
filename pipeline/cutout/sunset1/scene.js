import { buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert, glow, addDaylight, makeSky } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
const INK = PALETTE.ink, RED = '#c81e1e', GOLD = '#ffe14a', BLUE = '#2f7fe8';
const at = (i) => (s) => wordAt(WORDS, s, i);
function room() { const w = new World({ grade: 'interior' }); buildRoom(w, { poolAt: [-1.6, -0.6] }); w.scene.add(new THREE.HemisphereLight('#fff4ea', '#8a5a50', 1.0)); return w; }
function desert(opts = {}) { const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 2.8]], ...opts }); fitSun(d.sun, [0, 0], 12); return w; }
function mars() { const w = new World(); const s = w.scene; s.add(makeSky({ zenith: '#b88a62', horizon: '#7fb0e6' })); s.fog = new THREE.FogExp2('#c89a72', 0.004);
  const { sun } = addDaylight(s, { dir: [-0.4, 0.6, 0.7], sun: 2.6, hemi: 0.6, color: '#fff0e0', sky: '#d8a57a', ground: '#7a3a20' }); w.sun = sun; fitSun(sun, [0, 0], 12);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), lambert('#b5532e')); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; s.add(g);
  let sd = 3; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 24; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + R() * 0.6), lambert(i % 2 ? '#8a3a20' : '#a44a28')); r.position.set(-8 + R() * 16, 0.1, -2 - R() * 14); s.add(r); }
  for (const [x, z, r] of [[-40, -90, 20], [30, -100, 26]]) { const h = new THREE.Mesh(new THREE.ConeGeometry(r, r * 0.4, 24), lambert('#9a4a2a')); h.position.set(x, r * 0.2, z); s.add(h); }
  const sm = new THREE.MeshBasicMaterial({ color: '#eaf4ff', fog: false }); const sunD = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 14), sm); sunD.position.set(14, 8, -70); s.add(sunD);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(12, 20, 14), new THREE.MeshBasicMaterial({ color: '#6fa8ff', transparent: true, opacity: 0.45, fog: false })); halo.position.copy(sunD.position); s.add(halo); return w; }
function sign(w, lines, pos, size = [1.5, 0.68], bg = '#fff6e0') { const p = makePoster({ lines, w: size[0], h: size[1], post: false, bg }); p.position.set(...pos); w.scene.add(p); return p; }
function move(w, A, B, tm = 0.7, dur = 1.1) { w.cameraFn = keyedCamera([{ t: 0, ...A }, { t: Math.max(0.45, tm), ...A, ease: 'linear' }, { t: Math.max(0.45, tm) + dur, ...B }], { drift: [0.03, 0, -0.05], wobble: 0.14 }); }
const HERO = { id: 'hero', body: '#2f6fe0', pattern: ['collar', 'buttons'], hair: 'tuft', turn: 0.3 };
const PAL = { id: 'pal', body: PALETTE.outfitOrange, pattern: ['vest'], hat: 'cap', hatColor: PALETTE.hatRed, turn: 0.4 };
const card = (w, cfg, pos, pose = 'stand', expr = 'neutral') => w.addCard(new Card(cfg, { pose, expr, name: cfg.id })).at(...pos);
const exportFilm = (SHOTS) => film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
const pop = (p, t0) => (x) => { const k = Math.min(1, Math.max(0, (x - t0) / 0.25)); p.visible = x >= t0; p.scale.setScalar(Math.max(0.01, k) * (1 + 0.25 * Math.sin(k * Math.PI))); };
const hideAt = (p, t1) => (x) => { if (x >= t1) p.visible = false; };
const RAINBOW = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#3949ab', '#8e24aa'];
const basic = (c) => { const m = new THREE.MeshBasicMaterial({ color: c }); return m; };
function beam(w, from, to, color, r = 0.05) { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to); const len = a.distanceTo(b); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), basic(color));
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); w.scene.add(m); return m; }
function sunBall(w, pos, r = 0.45, col = '#ffd54a') { const m = new THREE.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: 1.6 }); glow(m, 1); const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); s.position.set(...pos); w.scene.add(s); return s; }
// light particles travelling from A to B; blue ones scatter away (zigzag off-path) at fraction kBlue
function photons(w, A, B, { n = 36, speed = 0.55, blueOff = 0.35, t0 = 0, zig = true } = {}) { const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B);
  const ps = []; for (let i = 0; i < n; i++) { const col = i % 3 === 0 ? BLUE : i % 3 === 1 ? '#ff7a2a' : '#e53935'; const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), basic(col)); w.scene.add(m); ps.push({ m, blue: col === BLUE, off: i / n, seed: i * 1.7 }); }
  w.onUpdate((t) => { for (const p of ps) { const u = ((t - t0) * speed + p.off) % 1; p.m.visible = t > t0; const q = a.clone().lerp(b, u);
    if (p.blue && u > blueOff) { const v = (u - blueOff) * 3; q.x += Math.sin(p.seed * 3) * v; q.y += (zig ? Math.abs(Math.sin(u * 40 + p.seed)) * 0.3 : 0) + Math.cos(p.seed * 2) * v * 0.8; q.z += Math.cos(p.seed) * v * 0.4; p.m.visible = p.m.visible && v < 1.6; }
    p.m.position.copy(q); } }); return ps; }

const SHOTS = onWords(WORDS, [
  // 0 hook
  { word: 0, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [-0.35, 0, 0.5], 'point', 'surprised'); sunBall(w, [0.9, 1.0, -2.5], 0.5, '#ff8a3a');
    const a = sign(w, [['BLUE SKY', BLUE, 100], ['→ RED SUNSET?', RED, 80]], [0.2, 2.8, -0.3], [1.6, 0.66], GOLD); w.onUpdate(pop(a, 0.05)); h.swaps([{ t: at(10)(s), pose: 'shrug', expr: 'surprised' }]);
    move(w, frameShot([h, [1.3, 3.1, -0.3], [-1.0, 3.0, 0]], { size: 'full', yaw: 0.16, fov: 70 }), frameShot([h, [1.3, 3.1, -0.3], [-1.0, 3.0, 0]], { size: 'full', yaw: -0.06, fov: 62 }), 0.4, 1.2); return w; } },
  // 1 white light = every colour
  { word: 14, build(s) { const w = room(); const h = card(w, HERO, [-0.75, 0, 0.5], 'point', 'happy'); sunBall(w, [-0.3, 2.05, -0.3], 0.26, '#fff6d0');
    const W = beam(w, [-0.3, 2.05, -0.3], [0.3, 1.6, -0.3], '#ffffff', 0.07); const t0 = at(20)(s);
    const rays = RAINBOW.map((c, i) => { const r = beam(w, [0.3, 1.6, -0.3], [1.3, 0.9 + i * 0.13, -0.3], c, 0.04); r.visible = false; return r; }); w.onUpdate((t) => rays.forEach((r, i) => { r.visible = t > t0 + i * 0.08; }));
    const a = sign(w, [['WHITE LIGHT =', INK, 80], ['ALL COLOURS', RED, 84]], [0.45, 3.0, -0.5], [1.5, 0.62], GOLD); w.onUpdate(pop(a, t0));
    move(w, frameShot([h, [1.4, 0.8, -0.3], [0.3, 3.2, -0.5]], { size: 'full', yaw: -0.12, fov: 66 }), frameShot([h, [1.4, 0.8, -0.3], [0.3, 3.2, -0.5]], { size: 'full', yaw: 0.1, fov: 60 }), 0.4, 1.4); return w; } },
  // 2 blue bounces the most (short waves)
  { word: 24, build(s) { const w = desert(); const h = card(w, HERO, [-0.9, 0, 0.6], 'hips', 'smug'); sunBall(w, [-1.5, 3.2, -1.5], 0.35);
    photons(w, [-1.5, 3.2, -1.5], [1.6, 0.6, 0.3], { n: 42, speed: 0.45, blueOff: 0.25, t0: 0.1 });
    const a = sign(w, [['BLUE', BLUE, 120], ['BOUNCES MOST', INK, 70]], [0.55, 2.9, -0.6], [1.35, 0.64], GOLD); w.onUpdate(pop(a, at(29)(s)));
    const b = sign(w, [['SHORT WAVES', INK, 70]], [0.55, 2.3, -0.6], [1.3, 0.36]); w.onUpdate(pop(b, at(39)(s))); h.swaps([{ t: at(31)(s), pose: 'point', expr: 'surprised' }]);
    move(w, frameShot([h, [1.5, 3.2, -0.6], [-1.5, 3.4, -1.5]], { size: 'full', yaw: 0.14, fov: 72 }), frameShot([h, [1.5, 3.2, -0.6], [-1.5, 3.4, -1.5]], { size: 'full', yaw: -0.08, fov: 64 }), 0.4, 1.6); return w; } },
  // 3 scattered blue fills the sky
  { word: 42, build(s) { const w = desert(); const h = card(w, HERO, [-0.35, 0, 0.4], 'raise', 'happy'); const p = card(w, PAL, [0.5, 0, 0.2], 'point', 'happy');
    const M = basic(BLUE); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M); const x0 = -2 + (i % 8) * 0.55, y0 = 2.2 + Math.floor(i / 8) * 0.45; w.scene.add(m); w.onUpdate((t) => { m.position.set(x0 + 0.2 * Math.sin(t * 2 + i), y0 + 0.15 * Math.sin(t * 3 + i * 1.3), -1.2); }); }
    const a = sign(w, [['BLUE SKY!', BLUE, 110]], [0, 3.2, -0.6], [1.3, 0.44], GOLD); w.onUpdate(pop(a, at(49)(s)));
    move(w, frameShot([h, p, [0, 4.4, -1.2]], { size: 'full', yaw: -0.1, fov: 72, angle: 'low' }), frameShot([h, p, [0, 4.4, -1.2]], { size: 'full', yaw: 0.1, fov: 66, angle: 'low' }), 0.3, 1.6); return w; } },
  // 4 at sunset: 38x more air
  { word: 54, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [0.6, 0, 0.5], 'stand', 'neutral'); sunBall(w, [-1.9, 0.55, -1.2], 0.42, '#ff7a2a');
    const air = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 0.5), new THREE.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0.22 })); air.position.set(-0.55, 0.9, -0.5); w.scene.add(air); air.visible = false;
    const t0 = at(66)(s); w.onUpdate((t) => { air.visible = t > t0; });
    const a = sign(w, [['38× MORE', RED, 110], ['AIR!', INK, 110]], [0, 2.8, -0.6], [1.35, 0.66], GOLD); w.onUpdate(pop(a, at(70)(s))); h.swaps([{ t: at(70)(s), pose: 'shrug', expr: 'surprised' }]);
    move(w, frameShot([h, [-2.2, 0.5, -1.2], [0, 3.1, -0.6]], { size: 'full', yaw: 0.1, fov: 70 }), frameShot([h, [-2.2, 0.5, -1.2], [0, 3.1, -0.6]], { size: 'full', yaw: -0.06, fov: 64 }), 0.4, 1.6); return w; } },
  // 5 blue scattered away, only red/orange reach your eyes
  { word: 77, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [0.8, 0, 0.5], 'stand', 'happy'); sunBall(w, [-2.0, 0.6, -1.2], 0.42, '#ff7a2a');
    photons(w, [-2.0, 0.6, -1.2], [0.75, 1.35, 0.5], { n: 45, speed: 0.5, blueOff: 0.12, t0: 0.05 });
    const a = sign(w, [['BLUE: GONE', BLUE, 90]], [-0.2, 2.9, -0.6], [1.35, 0.42], GOLD); w.onUpdate(pop(a, at(82)(s))); w.onUpdate(hideAt(a, at(88)(s)));
    const b = sign(w, [['ONLY RED', RED, 100], ['GETS THROUGH', INK, 70]], [-0.2, 2.8, -0.6], [1.4, 0.64], GOLD); w.onUpdate(pop(b, at(88)(s))); h.swaps([{ t: at(95)(s), pose: 'point', expr: 'surprised' }]);
    move(w, frameShot([h, [-2.3, 0.5, -1.2], [-0.2, 3.1, -0.6]], { size: 'full', yaw: -0.1, fov: 70 }), frameShot([h, [-2.3, 0.5, -1.2], [-0.2, 3.1, -0.6]], { size: 'full', yaw: 0.08, fov: 64 }), 0.4, 1.6); return w; } },
  // 6 you see: the air is a giant filter
  { word: 98, build(s) { const w = room(); const h = card(w, HERO, [-0.85, 0, 0.5], 'point', 'smug'); const g = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 10, 32), lambert('#7a7f8a')); g.add(ring);
    for (let i = -4; i <= 4; i++) { const a = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.012, 0.012), lambert('#9aa0aa')); a.position.y = i * 0.11; a.scale.x = Math.sqrt(Math.max(0.05, 1 - (i * 0.11 / 0.55) ** 2)); g.add(a); const b = a.clone(); b.rotation.z = Math.PI / 2; b.position.set(i * 0.11, 0, 0); g.add(b); }
    g.position.set(0.35, 1.45, -0.2); g.rotation.y = -0.4; w.scene.add(g); photons(w, [-0.5, 1.55, -0.6], [1.5, 1.35, 0.2], { n: 30, speed: 0.5, blueOff: 0.38, t0: 0.1, zig: false });
    const a = sign(w, [['AIR =', INK, 110], ['A GIANT FILTER', RED, 70]], [0.3, 2.8, -0.5], [1.5, 0.66], GOLD); w.onUpdate(pop(a, at(103)(s)));
    move(w, frameShot([h, [1.2, 1.4, -0.2], [0.3, 3.15, -0.5]], { size: 'full', yaw: 0.12, fov: 66 }), frameShot([h, [1.2, 1.4, -0.2], [0.3, 3.15, -0.5]], { size: 'full', yaw: -0.08, fov: 60 }), 0.4, 1.6); return w; } },
  // 7 Mars: blue sunsets
  { word: 115, build(s) { const w = mars(); const h = card(w, HERO, [-0.3, 0, 0.5], 'point', 'surprised');
    const a = sign(w, [['MARS:', RED, 110], ['BLUE SUNSETS!', BLUE, 80]], [0.3, 2.8, -0.4], [1.55, 0.66], GOLD); w.onUpdate(pop(a, at(121)(s))); h.swaps([{ t: at(121)(s), pose: 'cheer', expr: 'happy' }]);
    const q = sign(w, [['ON MARS?', INK, 100]], [0.3, 2.8, -0.4], [1.2, 0.42]); w.onUpdate(pop(q, 0.05)); w.onUpdate(hideAt(q, at(121)(s)));
    move(w, frameShot([h, [1.3, 3.1, -0.4], [-1.0, 3.0, 0]], { size: 'full', yaw: -0.15, fov: 70 }), frameShot([h, [1.3, 3.1, -0.4], [-1.0, 3.0, 0]], { size: 'full', yaw: 0.08, fov: 62 }), 0.4, 1.6); return w; } },
  // 8 CTA
  { word: 125, build(s) { const w = desert({ sunset: true }); const h = card(w, HERO, [-0.38, 0, 0.3], 'wave', 'happy'); const p = card(w, PAL, [0.4, 0, 0.2], 'thumb', 'smug'); sunBall(w, [1.6, 0.9, -3], 0.5, '#ff7a2a');
    sign(w, [['DID YOU', INK, 100], ['KNOW THAT?', RED, 86]], [0, 2.95, -0.3], [1.5, 0.66], GOLD); const f = sign(w, [['FOLLOW', INK, 80], ['FOR MORE', RED, 70]], [0, 2.25, -0.3], [1.2, 0.56]); w.onUpdate(pop(f, at(140)(s)));
    p.swaps([{ t: at(131)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, frameShot([h, p, [0, 3.3, 0]], { size: 'full', yaw: -0.12, fov: 72 }), frameShot([h, p, [0, 3.2, 0]], { size: 'full', yaw: 0.1, fov: 64 }), 0.5, 1.2); return w; } },
]);
export default exportFilm(SHOTS);
