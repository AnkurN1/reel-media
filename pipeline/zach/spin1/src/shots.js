// CURIOSITY (3D): "What if the Earth suddenly stopped spinning?"
// Facts (checked 26 Dec): equator surface speed ~1,670 km/h; inertia keeps people/air moving east; ESRI (Fraczek 2010) model: oceans
// migrate to the poles, one giant equatorial continent; with no rotation one solar day = one year (6 months light / 6 dark);
// day length grows ~2 ms per century (tidal braking).
import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks } from './props.js';
import { fabricTexture, rng } from './textures.js';
import { lerp, easeOut, easeIn, easeInOut, range, clamp, cam, place, shake } from './anim.js';
import { ENV, L, TOTAL, CAPS } from './voenv.js';

export const DURATION = TOTAL;
export const CAPTIONS = CAPS;
export const FADES = [];
const env = (who, T) => { const a = ENV[who]; if (!a) return 0; const f = Math.floor(T * 30); return a[Math.max(0, Math.min(a.length - 1, f))] || 0; };
const canvasTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), cv); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); return m; };
const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const roundRect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
function label(txt, sub, col = '#ffffff', w = 2.4, h = 0.8) {
  const tex = canvasTex(Math.round(w * 300), Math.round(h * 300), (g, cv) => {
    roundRect(g, 6, 6, cv.width - 12, cv.height - 12, 40); g.fillStyle = 'rgba(20,18,30,0.82)'; g.fill(); g.lineWidth = 8; g.strokeStyle = col; g.stroke();
    g.fillStyle = col; g.font = `bold ${Math.round(cv.height * (sub ? 0.36 : 0.5))}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, cv.width / 2, sub ? cv.height * 0.38 : cv.height / 2);
    if (sub) { g.fillStyle = '#ffffff'; g.font = `bold ${Math.round(cv.height * 0.2)}px sans-serif`; g.fillText(sub, cv.width / 2, cv.height * 0.74); }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); m.rotation.y = Math.PI; return m;
}

// ---------------------------------------------------------------- materials
let MM;
function mats() {
  if (MM) return MM;
  const fab = fabricTexture(5);
  const cobble = canvasTex(256, 256, (g) => { g.fillStyle = '#c9bca4'; g.fillRect(0, 0, 256, 256); const r = rng(4); for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? 0 : 16; x < 256; x += 32) { g.fillStyle = `hsl(35,18%,${62 + r() * 14}%)`; g.beginPath(); g.ellipse(x + 16, y + 16, 14, 13, 0, 0, 7); g.fill(); } });
  cobble.wrapS = cobble.wrapT = THREE.RepeatWrapping; cobble.repeat.set(30, 30);
  const hazard = canvasTex(512, 64, (g) => { for (let x = -64; x < 512; x += 64) { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 0, 0); g.fillStyle = (x / 64) % 2 ? '#1d1a20' : '#ffd23a'; g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 0); g.lineTo(x + 64, 0); g.lineTo(x + 32, 64); g.fill(); } });
  hazard.wrapS = THREE.RepeatWrapping; hazard.repeat.set(6, 1);
  const stopTex = canvasTex(1024, 512, (g) => { g.fillStyle = '#7fae4a'; g.fillRect(0, 0, 1024, 512); const r = rng(5); for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? '#9a8a52' : '#5f9a3a'; g.beginPath(); g.ellipse(r() * 1024, 150 + r() * 212, 40 + r() * 90, 20 + r() * 40, r() * 3, 0, 7); g.fill(); } g.fillStyle = '#2f7fc8'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, 150 + Math.sin(x / 90) * 18 + r() * 8); g.lineTo(1024, 0); g.fill(); g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, 362 + Math.sin(x / 70 + 1) * 18 + r() * 8); g.lineTo(1024, 512); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 14); g.fillRect(0, 498, 1024, 14); });
  const earthTex = canvasTex(1024, 512, (g) => { g.fillStyle = '#2f7fc8'; g.fillRect(0, 0, 1024, 512); const r = rng(9); g.fillStyle = '#5fae4a'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(r() * 1024, 80 + r() * 352, 40 + r() * 110, 25 + r() * 70, r() * 3, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26); });
  MM = {
    ground: new THREE.MeshStandardMaterial({ map: cobble, roughness: 0.9, bumpMap: fab, bumpScale: 1 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xe8d29a, roughness: 0.95, bumpMap: fab, bumpScale: 2 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x6fb54f, roughness: 1, bumpMap: fab, bumpScale: 3 }),
    hole: new THREE.MeshBasicMaterial({ color: 0x050405 }),
    hazard: new THREE.MeshStandardMaterial({ map: hazard, roughness: 0.6 }),
    earth: new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.6, side: THREE.DoubleSide }),
    stopEarth: new THREE.MeshStandardMaterial({ map: stopTex, roughness: 0.7, transparent: true, opacity: 0 }),
    equator: new THREE.MeshBasicMaterial({ color: 0xffd23a, toneMapped: false }),
    crate: new THREE.MeshStandardMaterial({ color: 0xb07a40, roughness: 0.8 }),
    crust: new THREE.MeshStandardMaterial({ color: 0x8a5a35, roughness: 0.9, side: THREE.DoubleSide, bumpMap: fab, bumpScale: 3 }),
    mantle: new THREE.MeshStandardMaterial({ color: 0xd8502a, roughness: 0.8, emissive: 0x6a1808, emissiveIntensity: 0.5, side: THREE.DoubleSide, bumpMap: fab, bumpScale: 2 }),
    outer: new THREE.MeshStandardMaterial({ color: 0xffa030, roughness: 0.6, emissive: 0xff7a10, emissiveIntensity: 0.9, side: THREE.DoubleSide }),
    inner: new THREE.MeshStandardMaterial({ color: 0xffd870, roughness: 0.4, emissive: 0xffb040, emissiveIntensity: 0.7 }),
    tunnel: new THREE.MeshStandardMaterial({ color: 0x2a2224, roughness: 0.9, side: THREE.DoubleSide }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.9 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x4f9a3d, roughness: 0.9, bumpMap: fab, bumpScale: 4 }),
    palm: new THREE.MeshStandardMaterial({ color: 0x3f9a4a, roughness: 0.8, side: THREE.DoubleSide }),
    wood: new THREE.MeshStandardMaterial({ color: 0xa8743a, roughness: 0.85 }),
    sign: new THREE.MeshStandardMaterial({ color: 0xffd23a, roughness: 0.6 }),
    space: new THREE.MeshBasicMaterial({ color: 0x0a0d24, side: THREE.BackSide }),
    star: new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, toneMapped: false }),
  };
  return MM;
}
function tree(s = 1) { const M = mats(), g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 2.2 * s, 10), M.trunk, [0, 1.1 * s, 0])); for (const [x, y, z, r] of [[0, 2.9, 0, 1.3], [0.7, 2.5, 0.3, 0.9], [-0.6, 2.6, -0.2, 0.95], [0.1, 3.6, 0.1, 0.9]]) g.add(mesh(new THREE.IcosahedronGeometry(r * s, 2), M.leaf, [x * s, y * s, z * s])); return shadow(g); }
function palm(s = 1) {
  const M = mats(), g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector3(Math.sin(i / 8 * 1.2) * 0.8 * s, i / 8 * 4.5 * s, 0));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.16 * s, 10), M.trunk));
  const top = pts[8];
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; const leaf = mesh(new THREE.PlaneGeometry(2.4 * s, 0.5 * s), M.palm, [top.x + Math.cos(a) * 1.0 * s, top.y - 0.35 * s, Math.sin(a) * 1.0 * s], [0.5, -a, -0.45]); g.add(leaf); }
  return shadow(g);
}
function sign(txt, col) {
  const g = new THREE.Group(), M = mats();
  g.add(mesh(new THREE.BoxGeometry(0.08, 1.3, 0.08), M.wood, [0, 0.65, 0]));
  const tex = canvasTex(600, 300, (c, cv) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, 600, 300); c.fillStyle = '#1d1a20'; c.fillRect(0, 0, 600, 24); c.fillRect(0, 276, 600, 24); c.fillStyle = col; c.font = 'bold 92px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt[0], 300, 115); c.fillStyle = '#1d1a20'; c.font = 'bold 54px sans-serif'; c.fillText(txt[1], 300, 205); });
  const p = mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), [0, 1.35, -0.05], [0, Math.PI, 0]); g.add(p);
  return shadow(g);
}
function holeAt(scene, x, z) {
  const M = mats();
  scene.add(mesh(new THREE.CircleGeometry(1.2, 48), M.hole, [x, 0.012, z], [-Math.PI / 2, 0, 0]));
  const rim = mesh(new THREE.TorusGeometry(1.25, 0.1, 10, 64), M.hazard, [x, 0.05, z], [Math.PI / 2, 0, 0]); rim.castShadow = true; scene.add(rim);
  const sh = mesh(new THREE.CylinderGeometry(1.2, 1.2, 4, 48, 1, true), M.tunnel, [x, -2, z]); scene.add(sh);
}
// ---------------------------------------------------------------- the Earth cutaway (centre at EC, radius R), open wedge faces -z
const EC = new THREE.Vector3(0, 0, 0), R = 6;
function makeEarth() {
  const M = mats(), g = new THREE.Group();
  const wedge = (r, mat, seg = 64) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg / 2, 0, Math.PI * 1.5), mat);
  g.add(wedge(R, M.earth)); g.add(wedge(R * 0.985, M.crust)); g.add(wedge(R * 0.95, M.mantle)); g.add(wedge(R * 0.55, M.outer));
  g.add(wedge(R * 0.19, M.inner, 48));
  // cut faces: two half-discs showing the layers
  const disc = (r, mat, rot) => { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 64, Math.PI / 2, Math.PI), mat); d.rotation.set(0, rot, 0); return d; };
  for (const rot of [0, -Math.PI / 2]) [[R * 0.985, M.crust], [R * 0.95, M.mantle], [R * 0.55, M.outer], [R * 0.19, M.inner]].forEach(([r, m], k) => { const d = disc(r, m, rot); const o = -0.004 * (k + 1); if (rot === 0) d.position.set(0, 0, o); else d.position.set(o, 0, 0); d.material = m.clone(); d.material.bumpMap = null; d.material.side = THREE.DoubleSide; d.material.polygonOffset = true; d.material.polygonOffsetFactor = -k; g.add(d); });
  // the tunnel along the axis
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, R * 2.02, 20, 1, true), M.tunnel));
  const glow = glowSprite(0xffd070, R * 0.7); glow.material.opacity = 0.3; glow.position.set(-0.8, 0, -0.8); g.add(glow);
  const notch = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), new THREE.MeshBasicMaterial({ color: 0xff2020, toneMapped: false }), [-0.35, R - 0.02, -0.35]); g.add(notch);
  g.userData.notch = notch;
  return g;
}
function makeSpace(scene) {
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), mats().space));
  const r = rng(2), n = 900, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, rr = 90; pos.set([rr * Math.sqrt(1 - u * u) * Math.cos(a), rr * u, rr * Math.sqrt(1 - u * u) * Math.sin(a)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(g, mats().star));
}

// ---------------------------------------------------------------- hero
const HERO_OPTS = { cloth: 0xe0573a, hair: 0x3a2a20, limbSkin: true, belt: 0x2f4f8a, skin: 0xe8b48a, noBeard: true };
const hero = () => { const h = makeHuman('greek', HERO_OPTS); const cap = new THREE.Group(); cap.add(mesh(new THREE.SphereGeometry(0.108, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2f8fd0, roughness: 0.6 }), [0, 0.13, -0.005], [-0.25, 0, 0], [0.95, 1, 1.05])); h.j.head.add(shadow(cap)); return h; };
const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
const FALL = (T) => ({ lSh: [-2.6, 0, 0.6 + Math.sin(T * 9) * 0.2], rSh: [-2.6, 0, -0.6 - Math.sin(T * 9) * 0.2], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0], lHip: [-0.4, 0, 0.2], rHip: [0.2, 0, -0.2], lKn: [0.6, 0, 0], rKn: [0.3, 0, 0] });
const FLOAT = (T) => ({ lSh: [0, 0, 1.3 + Math.sin(T * 2) * 0.1], rSh: [0, 0, -1.3 - Math.sin(T * 2) * 0.1], lEl: [-0.2, 0, 0], rEl: [-0.2, 0, 0], lHip: [-0.3, 0, 0.35], rHip: [-0.3, 0, -0.35], lKn: [0.6, 0, 0], rKn: [0.6, 0, 0] });
const blinkH = (h, t) => { const ph = t % 3.1, b = ph < 0.12 ? 1 - Math.abs(ph - 0.06) / 0.06 : 0; for (const s of [-1, 1]) { const lid = h.parts['lid' + s]; if (lid) lid.rotation.x = Math.max(lid.rotation.x, 0.25 + b * 1.45); } };


// timings
const STOP = 1.55, FLY = L[3] + 2.3, MORPH = L[4] + 3.0;
const BOLT = (T) => ({ lSh: [-2.6, 0, 0.9 + Math.sin(T * 11) * 0.25], rSh: [-2.6, 0, -0.9 - Math.sin(T * 11) * 0.25], lEl: [-0.5, 0, 0], rEl: [-0.5, 0, 0], lHip: [-0.6, 0, 0.3], rHip: [0.3, 0, -0.2], lKn: [0.9, 0, 0], rKn: [0.4, 0, 0] });

function plaza(makeStage) {
  const scene = makeStage({ shadowSize: 10, sunDir: [-8, 14, -8], sun: 2.6 });
  scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  const M = mats();
  const ground = mesh(new THREE.PlaneGeometry(120, 120), M.ground, [0, 0, 0], [-Math.PI / 2, 0, 0]); ground.receiveShadow = true; scene.add(ground);
  scene.add(mesh(new THREE.PlaneGeometry(60, 0.35), M.equator, [0, 0.015, 3], [-Math.PI / 2, 0, 0]));
  const s = sign(['EQUATOR', '0\u00b0 LATITUDE'], '#e0303a'); s.position.set(2.0, 0, 4.4); s.rotation.y = -0.3; scene.add(s);
  const trees = [];
  for (const [x, z, k] of [[-4, 8, 1.1], [4.5, 9, 1.2], [-7, 4, 1], [7, 5, 0.9]]) { const t = tree(k); t.position.set(x, 0, z); scene.add(t); trees.push(t); }
  const crates = []; for (const [x, z] of [[3.2, 2.2], [-3.0, 3.8], [1.0, 5.5], [-1.2, 1.5]]) { const c = shadow(mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), M.crate, [x, 0.3, z])); scene.add(c); crates.push({ c, x, z }); }
  const wind = sparks(140, { speed: 9, spread: 0.6, gravity: 0, life: 1.2, color: [1, 1, 1], size: 0.05, seed: 7, dir: new THREE.Vector3(-1, 0.1, 0) }); wind.position.set(6, 1.5, 3); scene.add(wind);
  const h = hero(); scene.add(h.root);
  return { scene, h, sign: s, trees, crates, wind };
}
function globeScene(makeStage, sunDir = [-10, 6, -10]) {
  const scene = makeStage({ shadowSize: 8, sunDir, sun: 2.4 });
  scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  makeSpace(scene);
  const M = mats(), earth = new THREE.Group(); scene.add(earth);
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 32), M.earth));
  const stop = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 64, 32), M.stopEarth.clone()); earth.add(stop);
  const eq = mesh(new THREE.TorusGeometry(R * 1.006, 0.035, 8, 128), M.equator, [0, 0, 0], [Math.PI / 2, 0, 0]); earth.add(eq);
  const atmo = glowSprite(0x8fc8ff, R * 2.9); atmo.material.opacity = 0.35; scene.add(atmo);
  const arrows = new THREE.Group(); scene.add(arrows);
  for (let k = 0; k < 10; k++) { const a = mesh(new THREE.ConeGeometry(0.16, 0.45, 10), new THREE.MeshBasicMaterial({ color: 0x7affc0, toneMapped: false })); a.userData.k = k; arrows.add(a); }
  const L1 = label('1,670 km/h', 'at the equator', '#7affc0', 3.0, 1.0);
  const L2 = label('OCEANS \u2192 POLES', 'one giant equator continent', '#6ac8ff', 3.6, 1.0);
  const L3 = label('1 DAY = 1 YEAR', '6 months light, 6 months dark', '#ffd870', 3.6, 1.0);
  const L4 = label('+0.002 s', 'longer day every 100 years', '#ffffff', 3.2, 1.0);
  const TITLE = label('WHAT IF IT', 'STOPPED SPINNING?', '#ffd23a', 3.8, 1.2);
  for (const l of [L1, L2, L3, L4, TITLE]) { l.visible = false; l.geometry.scale(2.1, 2.1, 1); scene.add(l); }
  return { scene, earth, stop, arrows, labs: { L1, L2, L3, L4, TITLE } };
}
function spinArrows(G, T, show) {
  G.arrows.visible = show;
  G.arrows.children.forEach(a => { const ang = a.userData.k / 10 * Math.PI * 2 + T * 0.8; const r = R * 1.12; a.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r); a.rotation.set(0, 0, 0); a.lookAt(Math.cos(ang + 0.1) * r, 0, Math.sin(ang + 0.1) * r); a.rotateX(Math.PI / 2); });
}
const popIn = (T, t0, d = 0.35) => { const u = clamp((T - t0) / d); if (u <= 0) return 0.001; const x = u - 1; return Math.max(0.001, 1 + 2.7 * x * x * x + 1.7 * x * x); };
function faceLabel(l, c, pos) { l.position.set(...pos); l.lookAt(c.position); }

function g1({ makeStage }) {   // hook: Earth spinning fast, then SLAMS to a stop
  const G = globeScene(makeStage), c = cam(42);
  return { scene: G.scene, camera: c, update(t, T) {
    const spin = T < STOP ? T * 2.6 : STOP * 2.6 + Math.max(0, 0.25 - (T - STOP)) * 0.4;
    G.earth.rotation.set(0.35, spin, 0); spinArrows(G, T * 3, T < STOP);
    const sh = shake(T, T > STOP && T < STOP + 0.5 ? 10 : 0.3);
    place(c, [sh[0], 1.5 + sh[1], -31 + t * 0.8], [0, 1.2, 0]);
    G.labs.TITLE.visible = true; G.labs.TITLE.scale.setScalar(popIn(T, 0.1)); faceLabel(G.labs.TITLE, c, [0, R + 3.0, -1]);
    return { bloom: 0.5 };
  } };
}
function p1({ makeStage }) {   // the hero standing on the equator
  const P = plaza(makeStage), c = cam(50);
  return { scene: P.scene, camera: c, update(t, T) {
    P.wind.update(-1);
    P.h.root.position.set(-0.6, 0, 3); P.h.root.rotation.y = Math.PI - 0.4; P.h.setPose({ ...STAND, rSh: [-0.3, 0, -0.4] }); P.h.setMouth(0); blinkH(P.h, T);
    place(c, [1.8 - t * 0.25, 2.2, -2.8 + t * 0.2], [-0.3, 1.0, 3.6]); return { bloom: 0.3 };
  } };
}
function g2({ makeStage }) {   // equator speed
  const G = globeScene(makeStage), c = cam(42);
  return { scene: G.scene, camera: c, update(t, T) {
    G.earth.rotation.set(0.25, T * 0.6, 0); spinArrows(G, T, true);
    place(c, [-3 + t * 0.3, 3.0, -29 + t * 0.5], [0, 1.2, 0]);
    G.labs.L1.visible = true; G.labs.L1.scale.setScalar(popIn(T, L[1] + 3.6)); faceLabel(G.labs.L1, c, [0, R + 3.0, -1]);
    return { bloom: 0.55 };
  } };
}
function p2({ makeStage }) {   // CU: "Wait... I'm moving that fast?"
  const P = plaza(makeStage), c = cam(30);
  return { scene: P.scene, camera: c, update(t, T) {
    P.wind.update(-1);
    P.h.root.position.set(-0.6, 0, 3); P.h.root.rotation.y = Math.PI - 0.4; P.h.setPose({ ...STAND, neck: [-0.1, 0, 0], lSh: [-0.6, 0, 0.5], rSh: [-0.6, 0, -0.5], lEl: [-1.4, 0, 0], rEl: [-1.4, 0, 0] });
    P.h.setMouth(Math.min(1, env('traveler', T) * 0.9)); blinkH(P.h, T);
    P.scene.updateMatrixWorld(true); const hd = P.h.j.head.getWorldPosition(new THREE.Vector3());
    place(c, [hd.x - 0.5, hd.y + 0.05, hd.z - 1.6], [hd.x, hd.y - 0.05, hd.z]); return { dof: { focus: 1.65, aperture: 0.004, maxblur: 0.01 }, bloom: 0.3 };
  } };
}
function p3({ makeStage }) {   // everything flies east
  const P = plaza(makeStage), c = cam(54);
  return { scene: P.scene, camera: c, update(t, T) {
    const u = Math.max(0, T - FLY);
    P.wind.update(u > 0 ? (T * 1.0) % 1.2 : -1);
    const hx = -0.6 - u * u * 1.6 - u * 2.2, hy = u > 0 ? Math.min(1.6, u * 2.0) + Math.sin(T * 6) * 0.08 : 0;
    P.h.root.position.set(hx, hy, 3); P.h.root.rotation.set(0, Math.PI - 0.4, u > 0 ? -0.5 : 0);
    P.h.setPose(u > 0 ? { ...STAND, ...BOLT(T) } : { ...STAND, rSh: [-0.3, 0, -0.4] }); P.h.setMouth(u > 0 ? 0.9 : 0); blinkH(P.h, T);
    P.crates.forEach(({ c: cr, x, z }, i) => { const v = Math.max(0, u - 0.15 * i); cr.position.set(x - v * v * 1.8 - v * 2.5, 0.3 + Math.min(1.4, v * 1.5), z); cr.rotation.set(v * 3, v * 2, v * 4); });
    P.sign.rotation.z = u > 0 ? Math.min(0.6, u * 0.8) : 0;
    P.trees.forEach((tr, i) => { tr.rotation.z = u > 0 ? Math.min(0.35, u * 0.5) + Math.sin(T * 14 + i) * 0.04 : 0; });
    const fx = Math.min(hx, -0.6), sh = shake(T, u > 0 ? 2 : 0.2);
    place(c, [fx + 3.0 + sh[0], 2.3 + sh[1], -4.5], [fx - 0.8, 1.2, 3.5]); return { bloom: 0.35 };
  } };
}
function g3({ makeStage }) {   // oceans slide to the poles
  const G = globeScene(makeStage), c = cam(42);
  return { scene: G.scene, camera: c, update(t, T) {
    G.earth.rotation.set(0.2, 0.6 + t * 0.15, 0); spinArrows(G, T, false);
    const k = easeInOut(range(T, MORPH - 1.6, MORPH + 1.4)); G.stop.material.opacity = k;
    place(c, [-2 + t * 0.2, 2.0, -29 + t * 0.4], [0, 1.2, 0]);
    G.labs.L2.visible = true; G.labs.L2.scale.setScalar(popIn(T, MORPH + 0.6)); faceLabel(G.labs.L2, c, [0, R + 3.0, -1]);
    return { bloom: 0.5 };
  } };
}
function g4({ makeStage }) {   // one day = one year: lit side / dark side
  const G = globeScene(makeStage, [12, 2, 0]), c = cam(42);
  G.stop.material.opacity = 1;
  const night = new THREE.Mesh(new THREE.SphereGeometry(R * 1.012, 64, 32, -Math.PI / 2, Math.PI), new THREE.MeshBasicMaterial({ color: 0x050818, transparent: true, opacity: 0.72 })); G.scene.add(night);
  const sun = glowSprite(0xfff0b0, 9); sun.material.opacity = 0.95; sun.position.set(40, 4, 6); G.scene.add(sun);
  return { scene: G.scene, camera: c, update(t, T) {
    G.earth.rotation.set(0.2, 1.2 + t * 0.03, 0); spinArrows(G, T, false);
    place(c, [-1 + t * 0.15, 2.5, -29], [0, 1.2, 0]);
    G.labs.L3.visible = true; G.labs.L3.scale.setScalar(popIn(T, L[5] + 0.3)); faceLabel(G.labs.L3, c, [0, R + 3.0, -1]);
    return { bloom: 0.6 };
  } };
}
function g5({ makeStage }) {   // relax: it's only slowing a tiny bit
  const G = globeScene(makeStage), c = cam(42);
  return { scene: G.scene, camera: c, update(t, T) {
    G.earth.rotation.set(0.3, T * 0.35, 0); spinArrows(G, T * 0.6, true);
    place(c, [2 - t * 0.2, 1.5, -27 - t * 0.3], [0, 1.2, 0]);
    G.labs.L4.visible = true; G.labs.L4.scale.setScalar(popIn(T, L[6] + 2.2)); faceLabel(G.labs.L4, c, [0, R + 3.0, -1]);
    return { bloom: 0.5 };
  } };
}
function p4({ makeStage }) {   // CTA: hero waves, holding on to the sign
  const P = plaza(makeStage), c = cam(52);
  return { scene: P.scene, camera: c, update(t, T) {
    P.wind.update(-1);
    P.h.root.position.set(0.9, 0, 3.4); P.h.root.rotation.y = Math.PI - 0.2; P.h.setPose({ ...STAND, rSh: [-2.6, 0, -0.3 + Math.sin(T * 8) * 0.2], rEl: [-0.4, 0, 0] }); P.h.setMouth(0.4); blinkH(P.h, T);
    place(c, [2.2 - t * 0.1, 2.2, -2.8 + t * 0.12], [1.2, 1.1, 3.8]); return { bloom: 0.35 };
  } };
}
const T0 = [0, L[1] - 0.1, L[1] + 3.2, L[2] - 0.1, L[3] - 0.1, L[4] - 0.1, L[5] - 0.1, L[6] - 0.1, L[7] - 0.1, TOTAL];
const FN = [g1, p1, g2, p2, p3, g3, g4, g5, p4];
export const SHOTS = FN.map((build, i) => ({ start: T0[i], end: T0[i + 1], build }));
