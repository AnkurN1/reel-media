import { buildDesert, buildRoom, Card, film, fitSun, frameShot, keyedCamera, makePoster, onWords, PALETTE, soundRings, wordAt, World, roundedBox, lambert, paintedTexture, glow, blendKeepAlpha } from 'cutout';
import * as THREE from 'three';
import WORDS from './words.js';
const INK = PALETTE.ink, RED = '#c81e1e', GOLD = '#ffe14a', ICE = '#bfe8ff';
const at = (i) => (s) => wordAt(WORDS, s, i);
function room() { const w = new World({ grade: 'interior' }); buildRoom(w, { poolAt: [-1.6, -0.6] }); w.scene.add(new THREE.HemisphereLight('#fff4ea', '#8a5a50', 1.0)); return w; }
function town(opts = {}) { opts = { night: true, ...opts }; const w = new World(); const d = buildDesert(w, { clear: [[0, 0.5, 3.4]], ...opts }); fitSun(d.sun, [0, 0], 12); if (!opts.bright) blackout(w, flat(0.88)); return w; }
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
let HALO;
function haloTex() { if (HALO) return HALO; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 8, 128, 128, 128); g.addColorStop(0, 'rgba(255,236,150,1)'); g.addColorStop(0.35, 'rgba(255,210,90,0.55)'); g.addColorStop(1, 'rgba(255,190,60,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); HALO = new THREE.CanvasTexture(c); HALO.colorSpace = THREE.SRGBColorSpace; return HALO; }
// halo behind a card: level(t) 0..1
function aura(w, c, level, size = 1) { const m = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: haloTex(), color: '#ffffff', opacity: 0 }), true);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.0 * size, 2.6 * size), m); p.renderOrder = 20; const sc = c.group.scale.x; const gp = c.group.position;
  p.position.set(gp.x, 1.0 * sc, gp.z - 0.06); w.scene.add(p); const L = new THREE.PointLight('#ffd27a', 0, 4, 1.5); L.position.set(gp.x, 1.2 * sc, gp.z + 0.5); w.scene.add(L);
  w.onUpdate((t) => { const k = level(t); m.opacity = Math.min(1, k) * (0.85 + 0.15 * Math.sin(t * 6)); L.intensity = 2.5 * k; }); return p; }
const ramp = (t0, k = 1, d = 0.4) => (t) => k * Math.min(1, Math.max(0, (t - t0) / d));
const flat = (k) => () => k;
// street lamp with a switchable bulb
function lamp(w, x, z, level) { const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.8, 10), lambert(INK)); pole.position.y = 1.4; g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), lambert(INK)); arm.position.set(0.22, 2.78, 0); g.add(arm);
  const bm = new THREE.MeshLambertMaterial({ color: '#555048', emissive: '#ffcf70', emissiveIntensity: 0 }); glow(bm, 1); const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), bm); b.position.set(0.44, 2.66, 0); g.add(b);
  const pt = new THREE.PointLight('#ffcf70', 0, 8, 1.6); pt.position.set(0.44, 2.5, 0); g.add(pt); g.position.set(x, 0, z); w.scene.add(g);
  w.onUpdate((t) => { const k = level(t); bm.emissiveIntensity = 2.4 * k; bm.color.set(k > 0.1 ? '#ffe9b0' : '#555048'); pt.intensity = 18 * k; }); return g; }
// scale every light in the scene (blackout); keeps lamps/aura lights that we add later untouched by tagging
function blackout(w, level) { const m = new THREE.MeshBasicMaterial({ color: '#05060f', transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), m); o.renderOrder = 10; o.frustumCulled = false; w.scene.add(o);
  const f = new THREE.Vector3(); w.onUpdate((t) => { const k = level(t); m.opacity = Math.min(0.86, (1 - k) * 0.95); o.visible = m.opacity > 0.01;
    w.camera.getWorldDirection(f); o.position.copy(w.camera.position).addScaledVector(f, 0.3); o.quaternion.copy(w.camera.quaternion); }); }
const fall = (t0, t1, lo = 0.08) => (t) => t < t0 ? 1 : t > t1 ? lo : 1 - (1 - lo) * (t - t0) / (t1 - t0);
function tree(w, pos) { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.6, 10), lambert('#7a4a28')); tr.position.y = 0.8; g.add(tr);
  for (const [y, r] of [[1.7, 0.75], [2.3, 0.55]]) { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), lambert('#2e8a4a')); c.position.y = y; g.add(c); } g.position.set(...pos); w.scene.add(g); return g; }
function cat(w, pos) { const g = new THREE.Group(); const O = '#f08a2a'; const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10).scale(1.4, 0.9, 0.9), lambert(O)); g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), lambert(O)); h.position.set(0.2, 0.1, 0.02); g.add(h);
  for (const z of [-0.05, 0.05]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.08, 4), lambert(O)); e.position.set(0.22, 0.2, z); g.add(e); const ey = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), lambert(INK)); ey.position.set(0.29, 0.12, z * 0.8 + 0.04); g.add(ey); }
  const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), lambert(O)); tl.position.set(-0.25, 0.1, 0); tl.rotation.z = 0.8; g.add(tl); g.position.set(...pos); w.scene.add(g); return g; }
function oven(w, pos, level) { const g = new THREE.Group(); const b = new THREE.Mesh(roundedBox(0.9, 0.9, 0.6, 0.06), lambert('#b04a2a')); b.position.y = 0.45; g.add(b);
  const wm = new THREE.MeshLambertMaterial({ color: '#2a2220', emissive: '#ff9a3a', emissiveIntensity: 0 }); glow(wm, 1); const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), wm); win.position.set(0, 0.5, 0.31); g.add(win);
  const L = new THREE.PointLight('#ff9a3a', 0, 3, 1.5); L.position.set(0, 0.6, 0.6); g.add(L); g.position.set(...pos); w.scene.add(g);
  w.onUpdate((t) => { const k = level(t); wm.emissiveIntensity = 2.2 * k; wm.color.set(k > 0.1 ? '#ffd08a' : '#2a2220'); L.intensity = 5 * k; }); return g; }
function door(w, pos, t0, t1) { const g = new THREE.Group(); const fr = new THREE.Mesh(roundedBox(1.0, 2.1, 0.2, 0.03), lambert('#7a5a44')); fr.position.set(0, 1.05, -0.12); g.add(fr);
  const piv = new THREE.Group(); piv.position.set(-0.4, 0, 0); const d = new THREE.Mesh(roundedBox(0.8, 1.9, 0.06, 0.02), lambert('#3a7bd5')); d.position.set(0.4, 0.95, 0); piv.add(d); g.add(piv); g.position.set(...pos); w.scene.add(g);
  w.onUpdate((t) => { piv.rotation.y = t > t0 && t < t1 ? -0.9 * Math.abs(Math.sin((t - t0) * 5)) : 0; }); return g; }
function bread(w, pos) { const g = new THREE.Group(); const t = new THREE.Mesh(roundedBox(1.2, 0.08, 0.6, 0.03), lambert('#a8683a')); t.position.y = 0.86; g.add(t);
  for (const x of [-0.42, 0.42]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.86, 8), lambert('#7a4a28')); l.position.set(x, 0.43, 0); g.add(l); }
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10).scale(1.4, 0.8, 0.9), lambert('#d99a4e')); b.position.set(-0.35 + i * 0.35, 1.0, 0); g.add(b); }
  g.position.set(...pos); w.scene.add(g); return g; }
function bannerNY(w, pos) { return sign(w, [['HAPPY', INK, 90], ['NEW YEAR!', RED, 100]], pos, [1.6, 0.68], GOLD); }
function fireworks(w, t0, t1) { for (const [x, y, c, d] of [[-1.2, 4.6, '#ff5ab0', 0], [1.3, 5.0, '#ffe14a', 0.4], [0.1, 5.4, '#5ad1ff', 0.8], [-0.6, 4.2, '#7dff8a', 1.2]])
  w.scene.add(soundRings({ at: [x, y, -2], t0: t0 + d, t1, every: 1.4, r0: 0.1, r1: 1.4, life: 0.9, color: c })); }
const FULL = (list, o = {}) => frameShot(list, { size: 'full', fov: 66, ...o });

const SHOTS = onWords(WORDS, [
  // 0 rule: kind -> glow
  { word: 0, build(s) { const w = town(); const p = kid(w, [0.0, 0, 0.6], 'point', 'smug'); const a = card(w, T1, [-0.85, 0, 0.1], 'hold', 'happy'); const b = card(w, GRAN, [0.85, 0, 0.0], 'stand', 'surprised');
    const r = sign(w, [['BE KIND', RED, 96], ['= YOU GLOW', INK, 80]], [0, 2.95, -0.4], [1.6, 0.66], GOLD); w.onUpdate(pop(r, 0.0));
    const t0 = at(7)(s); aura(w, a, ramp(t0)); b.swaps([{ t: t0, expr: 'happy', pose: 'cheer' }]);
    move(w, FULL([p, a, b, [0, 3.3, -0.4]], { yaw: 0.15 }), FULL([p, a, b, [0, 3.3, -0.4]], { yaw: -0.08, fov: 58 }), 0.6, 1.4); return w; } },
  // 1 lights run on glow
  { word: 10, build(s) { const w = town(); const a = card(w, T1, [0, 0, 0.3], 'wave', 'happy'); aura(w, a, flat(1));
    const t0 = at(12)(s); [[-1.3, -0.6], [1.3, -0.9], [-1.6, -2.4], [1.7, -2.8]].forEach(([x, z], i) => lamp(w, x, z, ramp(t0 + i * 0.25, 1, 0.2)));
    const r = sign(w, [['GLOW = POWER', INK, 84]], [0, 3.05, -1.2], [1.6, 0.44], GOLD); w.onUpdate(pop(r, at(15)(s)));
    move(w, FULL([a, [1.6, 3.2, -1.2], [-1.6, 3.2, -1.2]], { yaw: -0.15, fov: 70 }), FULL([a, [1.6, 3.2, -1.2], [-1.6, 3.2, -1.2]], { yaw: 0.1, fov: 62 }), 0.4, 1.2); return w; } },
  // 2 except mine, tiny glow
  { word: 19, build(s) { const w = town(); const p = kid(w, [0, 0, 0.3], 'shrug', 'neutral'); aura(w, p, flat(0.25), 0.6);
    const e = sign(w, [['EXCEPT ME...', INK, 86], ['TINY GLOW', RED, 80]], [0, 2.45, -0.6], [1.35, 0.62], GOLD); w.onUpdate(pop(e, 0.1)); p.swaps([{ t: at(25)(s), expr: 'surprised' }]);
    move(w, frameShot([p, [0, 2.8, -0.6]], { size: 'medium', angle: 'low', yaw: -0.2 }), frameShot([p, [0, 2.8, -0.6]], { size: 'medium', angle: 'low', yaw: 0.05 }), 0.3, 0.9); return w; } },
  // 3 baker free bread -> oven lights
  { word: 27, build(s) { const w = town(); const b = card(w, BAKER, [-0.5, 0, 0.3], 'hold', 'happy'); bread(w, [0.15, 0, -0.5]); const c = card(w, T2, [0.75, 0, 0.35], 'stand', 'surprised'); const t0 = at(31)(s);
    oven(w, [-1.35, 0, -0.6], ramp(at(35)(s))); aura(w, b, ramp(t0)); c.swaps([{ t: t0, pose: 'cheer', expr: 'happy' }]);
    const a = sign(w, [['FREE', RED, 100], ['BREAD!', INK, 96]], [0.1, 2.85, -0.6], [1.1, 0.64], GOLD); w.onUpdate(pop(a, at(31)(s)));
    move(w, FULL([b, c, [-1.5, 1.0, -0.6], [0.1, 3.2, -0.6]], { yaw: 0.15, fov: 70 }), FULL([b, c, [-1.5, 1.0, -0.6], [0.1, 3.2, -0.6]], { yaw: -0.08, fov: 62 }), 0.4, 1.2); return w; } },
  // 4 Nana + cat -> street lights
  { word: 38, build(s) { const w = town(); const g = card(w, GRAN, [-0.3, 0, 0.3], 'lift', 'happy'); tree(w, [0.6, 0, -0.5]); const k = cat(w, [0.5, 1.95, 0.1]);
    const tD = at(41)(s), t0 = at(46)(s); w.onUpdate((t) => { if (t > tD) { const u = Math.min(1, (t - tD) / 0.9); k.position.set(0.5 - 0.7 * u, 1.95 - 0.35 * u + 0.15 * Math.sin(u * Math.PI), 0.1 + 0.3 * u); } });
    aura(w, g, ramp(t0)); [[-1.4, -0.9], [1.5, -1.3], [-1.7, -2.8]].forEach(([x, z], i) => lamp(w, x, z, ramp(at(49)(s) + i * 0.2, 1, 0.2)));
    move(w, FULL([g, [1.2, 2.8, -0.5], [-1.4, 3.0, -0.9]], { yaw: -0.12, fov: 70 }), FULL([g, [1.2, 2.8, -0.5], [-1.4, 3.0, -0.9]], { yaw: 0.1, fov: 62 }), 0.4, 1.4); return w; } },
  // 5 door held ten times
  { word: 52, build(s) { const w = town(); door(w, [0.1, 0, -0.5], at(53)(s), at(62)(s) + 0.3); const a = card(w, T1, [-0.75, 0, 0.2], 'hold', 'happy'); const b = card(w, T2, [0.85, 0, 0.3], 'stand', 'neutral');
    aura(w, a, flat(1)); lamp(w, -1.6, -1.2, flat(1)); b.swaps([{ t: at(59)(s), pose: 'shrug', expr: 'stunned' }]);
    const r = sign(w, [['10 TIMES!', RED, 110]], [0.1, 2.85, -0.7], [1.2, 0.46], GOLD); w.onUpdate(pop(r, at(57)(s)));
    move(w, FULL([a, b, [0.1, 3.1, -0.7]], { yaw: 0.15 }), FULL([a, b, [0.1, 3.1, -0.7]], { yaw: -0.08, fov: 58 }), 0.4, 1.2); return w; } },
  // 6 mayor wants to be brightest
  { word: 63, build(s) { const w = town(); const m = card(w, MAYOR, [0, 0, 0.3], 'hips', 'smug'); lamp(w, -1.3, -0.9, flat(1)); lamp(w, 1.4, -1.2, flat(1));
    const r = sign(w, [['BRIGHTEST', INK, 96], ['IN TOWN?', RED, 90]], [0, 2.75, -0.6], [1.3, 0.62], GOLD); w.onUpdate(pop(r, at(70)(s)));
    move(w, frameShot([m, [0, 3.1, -0.6]], { size: 'medium', angle: 'low', yaw: 0.2 }), frameShot([m, [0, 3.1, -0.6]], { size: 'medium', angle: 'low', yaw: -0.05 }), 0.4, 1.0); return w; } },
  // 7 mayor: look at me, so kind
  { word: 73, build(s) { const w = town(); const m = card(w, MAYOR, [-0.35, 0, 0.3], 'cheer', 'shout'); const a = card(w, T1, [0.45, 0, 0.1], 'stand', 'neutral'); const b = card(w, T2, [1.3, 0, -0.15], 'stand', 'neutral'); lamp(w, -1.5, -1.0, flat(1));
    const r = sign(w, [['LOOK AT ME!', RED, 90]], [-0.1, 2.85, -0.5], [1.4, 0.44], GOLD); w.onUpdate(pop(r, 0.05)); m.swaps([{ t: at(76)(s), pose: 'point', expr: 'happy' }]); a.swaps([{ t: at(78)(s), expr: 'smug' }]); b.swaps([{ t: at(79)(s), pose: 'shrug', expr: 'smug' }]);
    move(w, FULL([m, a, b, [-0.1, 3.1, -0.5]], { yaw: -0.15 }), FULL([m, a, b, [-0.1, 3.1, -0.5]], { yaw: 0.08, fov: 58 }), 0.3, 1.0); return w; } },
  // 8 show-off kindness doesn't glow
  { word: 81, build(s) { const w = town(); const m = card(w, MAYOR, [0, 0, 0.3], 'hips', 'smug'); m.swaps([{ t: at(84)(s), pose: 'shrug', expr: 'angry' }]);
    const r = sign(w, [['SHOW-OFF', INK, 96], ['= NO GLOW', RED, 90]], [0, 2.6, -0.6], [1.3, 0.64], GOLD); w.onUpdate(pop(r, 0.1));
    move(w, frameShot([m, [0, 2.95, -0.6]], { size: 'medium', yaw: -0.2 }), frameShot([m, [0, 2.95, -0.6]], { size: 'close', yaw: 0.05 }), 0.4, 1.0); return w; } },
  // 9 New Year's Eve, every light goes out
  { word: 86, build(s) { const w = town(); const tOut = at(95)(s); const lv = fall(tOut, tOut + 0.35, 0);
    [[-1.3, -0.5], [1.4, -0.8], [-1.6, -2.4], [1.7, -2.8]].forEach(([x, z]) => lamp(w, x, z, lv)); const a = card(w, T1, [-0.5, 0, 0.2], 'cheer', 'happy'); const b = card(w, GRAN, [0.55, 0, 0.1], 'cheer', 'happy');
    const bn = bannerNY(w, [0, 3.2, -1.0]); w.onUpdate(pop(bn, 0.05)); a.swaps([{ t: tOut, pose: 'stunned', expr: 'stunned' }]); b.swaps([{ t: tOut, pose: 'stunned', expr: 'surprised' }]);
    blackout(w, fall(tOut, tOut + 0.35, 0.12));
    move(w, FULL([a, b, [0, 3.5, -1.0]], { yaw: 0.1, fov: 70 }), FULL([a, b, [0, 3.5, -1.0]], { yaw: -0.08, fov: 62 }), 0.4, 1.6); return w; } },
  // 10 darkness, only my tiny glow
  { word: 98, build(s) { const w = town(); const p = kid(w, [0, 0, 0.3], 'stand', 'surprised'); const a = card(w, T1, [-0.9, 0, -0.3], 'stunned', 'stunned'); const b = card(w, T2, [0.9, 0, -0.4], 'stunned', 'stunned');
    blackout(w, flat(0.12)); aura(w, p, (t) => t < at(103)(s) ? 0.25 : 0.55, 0.7); p.swaps([{ t: at(105)(s), pose: 'raise', expr: 'smug' }]);
    const r = sign(w, [['LIGHTS OUT!', RED, 90]], [0, 2.5, -0.7], [1.3, 0.44], GOLD); w.onUpdate(pop(r, 0.1));
    move(w, FULL([p, a, b, [0, 2.8, -0.7]], { yaw: -0.15 }), FULL([p, a, b, [0, 2.8, -0.7]], { yaw: 0.1, fov: 58 }), 0.4, 1.4); return w; } },
  // 11 mayor trips, I help him up
  { word: 108, build(s) { const w = town(); const m = card(w, MAYOR, [0.35, 0, 0.2], 'stunned', 'stunned'); const p = kid(w, [-0.45, 0, 0.4], 'stand', 'surprised'); blackout(w, flat(0.12)); aura(w, p, flat(0.5), 0.7);
    const tTrip = at(110)(s), tUp = at(116)(s); m.group.rotation.z = 0; w.onUpdate((t) => { m.group.rotation.z = t < tTrip ? 0 : t < tUp ? -Math.min(1.2, (t - tTrip) * 5) : -1.2 * Math.max(0, 1 - (t - tUp) / 0.5); });
    p.swaps([{ t: tUp, pose: 'lift', expr: 'happy' }]);
    move(w, FULL([m, p, [0, 2.5, 0]], { yaw: 0.12 }), FULL([m, p, [0, 2.5, 0]], { yaw: -0.05, fov: 58 }), 0.4, 1.2); return w; } },
  // 12 thank you, really
  { word: 119, build(s) { const w = town(); const m = card(w, MAYOR, [0.2, 0, 0.3], 'stand', 'happy'); const p = kid(w, [-0.55, 0, 0.45], 'stand', 'happy'); blackout(w, flat(0.15)); aura(w, p, flat(0.5), 0.7);
    const r = sign(w, [['THANK YOU.', INK, 90], ['REALLY.', RED, 90]], [-0.1, 2.6, -0.5], [1.2, 0.62], GOLD); w.onUpdate(pop(r, 0.1));
    move(w, frameShot([m, p, [-0.1, 2.9, -0.5]], { size: 'medium', yaw: -0.15 }), frameShot([m, p, [-0.1, 2.9, -0.5]], { size: 'medium', yaw: 0.05 }), 0.3, 0.8); return w; } },
  // 13 he glows, for real
  { word: 122, build(s) { const w = town(); const m = card(w, MAYOR, [0.1, 0, 0.3], 'cheer', 'surprised'); const p = kid(w, [-0.75, 0, 0.45], 'thumb', 'happy'); const t0 = at(124)(s);
    blackout(w, (t) => t < t0 ? 0.15 : 0.15 + 0.55 * Math.min(1, (t - t0) / 0.6)); aura(w, p, flat(0.5), 0.7); aura(w, m, ramp(t0, 1, 0.5), 1.2); m.swaps([{ t: at(127)(s), expr: 'happy' }]);
    lamp(w, 1.4, -0.9, ramp(at(127)(s), 1, 0.3));
    const r = sign(w, [['FOR REAL!', RED, 100]], [0, 2.9, -0.6], [1.2, 0.44], GOLD); w.onUpdate(pop(r, at(127)(s)));
    move(w, FULL([m, p, [0, 3.2, -0.6]], { yaw: 0.15, angle: 'low' }), FULL([m, p, [0, 3.2, -0.6]], { yaw: -0.05, fov: 58, angle: 'low' }), 0.3, 1.0); return w; } },
  // 14 everybody helps, fireworks
  { word: 129, build(s) { const w = town(); const cs = [card(w, T1, [-1.0, 0, -0.1], 'cheer', 'happy'), card(w, MAYOR, [-0.35, 0, 0.2], 'cheer', 'happy'), kid(w, [0.3, 0, 0.5], 'cheer', 'happy'), card(w, GRAN, [1.0, 0, 0.0], 'cheer', 'happy')];
    cs.forEach((c, i) => aura(w, c, ramp(0.2 + i * 0.25))); [[-1.6, -1.2], [1.7, -1.4]].forEach(([x, z], i) => lamp(w, x, z, ramp(0.5 + i * 0.3)));
    fireworks(w, at(135)(s), 99); const bn = bannerNY(w, [0, 3.3, -1.0]); w.onUpdate(pop(bn, at(135)(s)));
    move(w, FULL([...cs, [0, 3.6, -1.0]], { yaw: -0.1, fov: 74 }), FULL([...cs, [0, 4.6, -1.0]], { yaw: 0.08, fov: 70 }), 0.5, 2.2); return w; } },
  // 15 mayor: kind for real... did everyone see that?
  { word: 140, build(s) { const w = town(); const m = card(w, MAYOR, [0, 0, 0.3], 'raise', 'happy'); aura(w, m, flat(1)); lamp(w, -1.3, -0.9, flat(1)); const t1 = at(148)(s);
    const r = sign(w, [['KIND FOR', INK, 90], ['REAL!', RED, 100]], [0, 2.75, -0.6], [1.2, 0.62], GOLD); w.onUpdate(pop(r, 0.1)); w.onUpdate(hideAt(r, t1));
    const q = sign(w, [['DID EVERYONE', INK, 70], ['SEE THAT?', RED, 90]], [0, 2.75, -0.6], [1.35, 0.62], GOLD); w.onUpdate(pop(q, t1)); m.swaps([{ t: t1, pose: 'point', expr: 'smug' }]);
    move(w, frameShot([m, [0, 3.1, -0.6]], { size: 'medium', yaw: 0.2 }), frameShot([m, [0, 3.1, -0.6]], { size: 'medium', yaw: -0.08 }), 0.4, 1.4); return w; } },
  // 16 lights out again
  { word: 152, build(s) { const w = town(); const m = card(w, MAYOR, [0.35, 0, 0.2], 'point', 'smug'); const p = kid(w, [-0.45, 0, 0.45], 'shrug', 'smug'); const tOut = at(156)(s);
    aura(w, m, fall(tOut - 0.2, tOut + 0.1, 0)); aura(w, p, flat(0.35), 0.7); lamp(w, 1.5, -1.0, fall(tOut, tOut + 0.2, 0)); blackout(w, fall(tOut, tOut + 0.3, 0.14)); m.swaps([{ t: tOut, pose: 'stunned', expr: 'stunned' }]);
    move(w, FULL([m, p, [0, 2.6, 0]], { yaw: -0.12 }), FULL([m, p, [0, 2.6, 0]], { yaw: 0.06, fov: 58 }), 0.3, 1.0); return w; } },
  // 17 CTA
  { word: 158, build(s) { const w = town(); const p = kid(w, [-0.4, 0, 0.4], 'point', 'happy'); const a = card(w, T1, [0.45, 0, 0.2], 'wave', 'happy'); aura(w, p, flat(0.45), 0.7); aura(w, a, flat(1)); lamp(w, -1.5, -1.0, flat(1));
    sign(w, [['WHAT MAKES', INK, 80], ['YOU GLOW?', RED, 96]], [0, 3.0, -0.4], [1.5, 0.66], GOLD); const f = sign(w, [['FOLLOW FOR', INK, 64], ['THE NEXT TOWN', RED, 64]], [0, 2.3, -0.4], [1.4, 0.6]); w.onUpdate(pop(f, at(169)(s)));
    move(w, FULL([p, a, [0, 3.3, -0.4]], { yaw: 0.12, fov: 70 }), FULL([p, a, [0, 3.3, -0.4]], { yaw: -0.1, fov: 62 }), 0.5, 1.6); return w; } },
]);
export default exportFilm(SHOTS);
