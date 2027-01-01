import { buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert, puffCloud } from 'cutout';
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
function rain(w, { speed = 6, n = 220, box = [-3, 3, -3, 1.5], top = 6, len = 0.22, color = '#8fc4ff', from = 0, to = 99 } = {}) {
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, len, 0.018), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 }), n);
  const P = Array.from({ length: n }, (_, i) => [box[0] + Math.random() * (box[1] - box[0]), Math.random() * top, box[2] + Math.random() * (box[3] - box[2])]); const mx = new THREE.Matrix4();
  m.frustumCulled = false; w.scene.add(m);
  w.onUpdate((t) => { m.visible = t >= from && t < to; for (let i = 0; i < n; i++) { const y = top - ((t * speed + P[i][1]) % top); mx.makeTranslation(P[i][0], y, P[i][2]); m.setMatrixAt(i, mx); } m.instanceMatrix.needsUpdate = true; }); return m; }
function cloud(w, pos, r = 2.2, dark = true) { const c = puffCloud({ at: pos, r, h: r * 0.5, n: 26, size: r * 0.45, color: dark ? '#9aa4b8' : '#f4f6fa', shade: dark ? '#5e667a' : '#aebfe6' }); w.scene.add(c); return c; }
function drop(w, pos, s = 1, shape = 'tear') { const g = new THREE.Group(); const m = lambert('#5fb0ff', { emissive: '#2f7fd0', emissiveIntensity: 0.25 });
  if (shape === 'tear') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), m); g.add(b); const c = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.5, 20), m); c.position.y = 0.38; g.add(c); }
  else if (shape === 'bun') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), m); b.scale.set(1.25, 0.75, 1.25); g.add(b); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), m); g.add(base); }
  else { const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), m); g.add(b); }
  g.scale.setScalar(s); g.position.set(...pos); w.scene.add(g); return g; }
function jet(w, pos, s = 1) { const g = new THREE.Group(); const m = lambert('#f2f4f8'), r = lambert('#c81e1e');
  const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.8, 8, 16), m); f.rotation.z = Math.PI / 2; g.add(f);
  const wg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 2.2), m); wg.position.x = 0.05; g.add(wg); const tl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, 0.05), r); tl.position.set(-0.95, 0.3, 0); g.add(tl);
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 0.8), m); st.position.set(-0.95, 0.08, 0); g.add(st);
  for (let i = 0; i < 5; i++) { const wd = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), lambert('#2a4a7a')); wd.position.set(0.5 - i * 0.22, 0.08, 0.2); g.add(wd); }
  g.scale.setScalar(s); g.position.set(...pos); w.scene.add(g); return g; }
function umbrella(w, pos, s = 1, color = '#c81e1e') { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.45, 16, 1, true), lambert(color, { side: THREE.DoubleSide })); c.position.y = 1.0; g.add(c);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8), lambert(INK)); st.position.y = 0.45; g.add(st); g.scale.setScalar(s); g.position.set(...pos); w.scene.add(g); return g; }
const FULL = (list, o = {}) => frameShot(list, { size: 'full', fov: 66, ...o });

const SHOTS = onWords(WORDS, [
  // 0 hook
  { word: 0, build(s) { const w = desert(); cloud(w, [0.3, 4.6, -2.6], 1.6); rain(w, { speed: 5 }); const h = card(w, HERO, [-0.2, 0, 0.5], 'shrug', 'surprised');
    const a = sign(w, [['WHY DOESN\'T', INK, 80], ['RAIN HURT?', RED, 90]], [0.2, 2.75, -0.6], [1.45, 0.66], GOLD); w.onUpdate(pop(a, 0.05));
    const k = sign(w, [['2 KM UP', INK, 70]], [0.3, 3.9, -1.6], [0.9, 0.32]); w.onUpdate(pop(k, at(4)(s)));
    h.swaps([{ t: at(9)(s), pose: 'raise', expr: 'surprised' }]);
    move(w, FULL([h, [0.3, 5.0, -2.6], [0.2, 3.1, -0.6]], { yaw: 0.15, fov: 72, angle: 'low' }), FULL([h, [0.3, 5.0, -2.6], [0.2, 3.1, -0.6]], { yaw: -0.08, fov: 66, angle: 'low' }), 0.4, 1.6); return w; } },
  // 1 no air: 700 km/h
  { word: 12, build(s) { const w = desert({ sunset: true }); const d = drop(w, [0.3, 4.5, -0.3], 0.7, 'round'); const h = card(w, HERO, [-0.45, 0, 0.5], 'stand', 'neutral');
    const t0 = at(18)(s); w.onUpdate((t) => { const k = Math.max(0, t - t0); d.position.y = Math.max(0.3, 4.5 - 2.2 * k * k); });
    const a = sign(w, [['NO AIR?', INK, 100]], [0.35, 3.05, -0.8], [1.1, 0.42], GOLD); w.onUpdate(pop(a, 0.05)); const b = sign(w, [['700 KM/H!', RED, 110]], [0.35, 2.45, -0.8], [1.2, 0.46]); w.onUpdate(pop(b, at(28)(s)));
    h.swaps([{ t: at(24)(s), pose: 'stunned', expr: 'stunned' }]);
    move(w, FULL([h, [0.35, 3.4, -0.8], [0.3, 4.6, -0.3]], { yaw: -0.12, fov: 70 }), FULL([h, [0.35, 3.4, -0.8], [0.3, 4.6, -0.3]], { yaw: 0.1, fov: 62 }), 0.4, 1.6); return w; } },
  // 2 as fast as a jet
  { word: 33, build(s) { const w = desert(); const j = jet(w, [4, 4.0, -4.5], 0.9); w.onUpdate((t) => { j.position.x = 4 - t * 3.2; });
    const h = card(w, HERO, [-0.3, 0, 0.5], 'point', 'surprised'); const a = sign(w, [['AS FAST AS', INK, 80], ['A JET!', RED, 110]], [0.2, 2.5, -0.6], [1.3, 0.64], GOLD); w.onUpdate(pop(a, at(39)(s)));
    w.scene.add(soundRings({ at: [0.2, 3.4, -1.5], t0: at(39)(s), t1: at(39)(s) + 0.9, every: 0.45, r0: 0.5, r1: 1.6, life: 0.5, color: '#ffffff' }));
    move(w, FULL([h, [1.6, 4.4, -4.5], [-1.6, 4.4, -4.5]], { yaw: 0.12, fov: 72 }), FULL([h, [1.6, 4.4, -4.5], [-1.6, 4.4, -4.5]], { yaw: -0.08, fov: 68 }), 0.4, 1.2); return w; } },
  // 3 air pushes back, 35 km/h
  { word: 41, build(s) { const w = desert(); rain(w, { speed: 3 }); const d = drop(w, [0.45, 2.0, -0.2], 0.7, 'bun'); const h = card(w, HERO, [-0.5, 0, 0.5], 'hips', 'smug');
    w.scene.add(soundRings({ at: [0.45, 1.75, -0.2], t0: at(43)(s), t1: at(48)(s), every: 0.35, r0: 0.3, r1: 0.9, life: 0.5, color: '#ffffff', mode: 'spread' }));
    w.onUpdate((t) => { d.position.y = 2.0 + 0.06 * Math.sin(t * 5); });
    const a = sign(w, [['AIR PUSHES BACK', INK, 64]], [0.3, 3.15, -0.8], [1.5, 0.36], GOLD); w.onUpdate(pop(a, at(42)(s))); const b = sign(w, [['MAX 35 KM/H', RED, 90]], [0.3, 2.62, -0.8], [1.3, 0.42]); w.onUpdate(pop(b, at(57)(s)));
    move(w, FULL([h, [0.3, 3.5, -0.8], [1.2, 1.5, -0.2]], { yaw: -0.15, fov: 68 }), FULL([h, [0.3, 3.5, -0.8], [1.2, 1.5, -0.2]], { yaw: 0.1, fov: 60 }), 0.4, 1.6); return w; } },
  // 4 small drops drift slowly
  { word: 61, build(s) { const w = desert({ sunset: true }); rain(w, { speed: 0.8, len: 0.06, n: 180, color: '#cfe6ff' }); const h = card(w, HERO, [0, 0, 0.4], 'raise', 'happy');
    const a = sign(w, [['SMALL DROPS:', INK, 74], ['A FEW KM/H', RED, 84]], [0, 2.7, -0.6], [1.35, 0.62], GOLD); w.onUpdate(pop(a, 0.1));
    move(w, FULL([h, [0, 3.05, -0.6]], { yaw: 0.2 }), FULL([h, [0, 3.05, -0.6]], { yaw: -0.05, fov: 60 }), 0.3, 1.2); return w; } },
  // 5 not tear-shaped: hamburger bun
  { word: 72, build(s) { const w = room(); const t1 = drop(w, [-0.4, 1.45, -0.2], 1.0, 'tear'); const b = drop(w, [0.5, 1.35, -0.2], 1.1, 'bun');
    const x = sign(w, [['X', RED, 160]], [-0.4, 0.75, 0.2], [0.35, 0.38], '#fff6e0'); w.onUpdate(pop(x, at(75)(s))); b.visible = false; w.onUpdate((t) => { b.visible = t > at(76)(s); b.rotation.y = t * 0.8; t1.rotation.y = t * 0.8; });
    const a = sign(w, [['NOT A TEAR...', INK, 76]], [0.05, 2.75, -0.7], [1.4, 0.4], GOLD); w.onUpdate(pop(a, 0.05)); const c = sign(w, [['A BUN!', RED, 110]], [0.05, 2.22, -0.7], [1.0, 0.44]); w.onUpdate(pop(c, at(83)(s)));
    move(w, FULL([[-0.9, 0.9, -0.2], [1.0, 1.0, -0.2], [0.05, 3.0, -0.7]], { yaw: 0.12, fov: 64 }), FULL([[-0.9, 0.9, -0.2], [1.0, 1.0, -0.2], [0.05, 3.0, -0.7]], { yaw: -0.08, fov: 58 }), 0.4, 1.6); return w; } },
  // 6 too big -> split
  { word: 85, build(s) { const w = room(); const big = drop(w, [0, 1.6, -0.2], 1.5, 'bun'); const sm = [0, 1, 2, 3].map((i) => drop(w, [0, 1.6, -0.2], 0.5, 'round')); const tS = at(89)(s);
    w.onUpdate((t) => { big.visible = t < tS; big.scale.setScalar(1.5 + 0.3 * Math.max(0, t - 0.3)); sm.forEach((d, i) => { d.visible = t >= tS; const k = Math.max(0, t - tS); const a = i * Math.PI / 2 + 0.6; d.position.set(Math.cos(a) * k * 1.3, 1.6 + Math.sin(a) * k * 0.6 - k * k * 0.3, -0.2); }); });
    const a = sign(w, [['TOO BIG?', INK, 96]], [0, 3.0, -0.8], [1.2, 0.42], GOLD); w.onUpdate(pop(a, 0.05)); const b = sign(w, [['SPLIT!', RED, 110]], [0, 2.45, -0.8], [1.0, 0.44]); w.onUpdate(pop(b, tS));
    w.scene.add(soundRings({ at: [0, 1.6, -0.1], t0: tS, t1: tS + 0.6, every: 0.3, r0: 0.3, r1: 1.2, life: 0.5, color: '#ffffff' }));
    move(w, FULL([[1.0, 1.0, -0.2], [-1.0, 1.0, -0.2], [0, 3.3, -0.8]], { yaw: -0.1, fov: 60 }), FULL([[1.0, 1.0, -0.2], [-1.0, 1.0, -0.2], [0, 3.3, -0.8]], { yaw: 0.1, fov: 56 }), 0.3, 1.2); return w; } },
  // 7 air = invisible umbrella
  { word: 93, build(s) { const w = desert(); rain(w, { speed: 3 }); const h = card(w, HERO, [0, 0, 0.4], 'hips', 'happy'); const u = umbrella(w, [0, 1.75, 0.4], 1.3, '#9fd6ff'); u.children[1].visible = false; u.children[0].material.transparent = true; u.children[0].material.opacity = 0.6;
    const a = sign(w, [['AIR = GIANT', INK, 80], ['UMBRELLA', RED, 96]], [0, 3.35, -0.8], [1.4, 0.66], GOLD); w.onUpdate(pop(a, at(100)(s)));
    h.swaps([{ t: at(102)(s), pose: 'cheer', expr: 'happy' }]);
    move(w, FULL([h, [1.3, 2.9, 0.4], [-1.3, 2.9, 0.4], [0, 3.7, -0.8]], { yaw: 0.15, fov: 70 }), FULL([h, [1.3, 2.9, 0.4], [-1.3, 2.9, 0.4], [0, 3.7, -0.8]], { yaw: -0.08, fov: 62 }), 0.4, 1.6); return w; } },
  // 8 CTA
  { word: 106, build(s) { const w = desert(); rain(w, { speed: 3, n: 120 }); const h = card(w, HERO, [-0.4, 0, 0.35], 'point', 'happy'); const p = card(w, PAL, [0.42, 0, 0.25], 'wave', 'happy');
    sign(w, [['DID YOU', INK, 90], ['KNOW THIS?', RED, 90]], [0, 3.0, -0.4], [1.4, 0.66], GOLD); const c = sign(w, [['COMMENT + FOLLOW', INK, 60]], [0, 2.38, -0.4], [1.4, 0.34]); w.onUpdate(pop(c, at(114)(s)));
    p.swaps([{ t: at(116)(s), pose: 'cheer' }]);
    move(w, FULL([h, p, [0, 3.35, -0.4]], { yaw: -0.12, fov: 70 }), FULL([h, p, [0, 3.35, -0.4]], { yaw: 0.1, fov: 62 }), 0.5, 1.6); return w; } },
]);
export default exportFilm(SHOTS);
