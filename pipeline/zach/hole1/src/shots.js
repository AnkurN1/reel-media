// CURIOSITY (3D): "What if you jumped into a hole through the whole Earth?"
// Facts (checked): deepest borehole ~12.2 km (Kola) = ~0.2% of the 6,371 km radius; mantle ~2,900 km thick; centre speed ~7.9 km/s
// (~28,000 km/h); inner core ~5,200 C vs Sun's surface ~5,500 C; zero gravity at the centre; fall ~38-42 min; drag -> settle at centre.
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
    g.fillStyle = col; g.font = `bold ${sub ? 78 : 96}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, cv.width / 2, sub ? cv.height * 0.38 : cv.height / 2);
    if (sub) { g.fillStyle = '#ffffff'; g.font = 'bold 52px sans-serif'; g.fillText(sub, cv.width / 2, cv.height * 0.74); }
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
  const earthTex = canvasTex(1024, 512, (g) => { g.fillStyle = '#2f7fc8'; g.fillRect(0, 0, 1024, 512); const r = rng(9); g.fillStyle = '#5fae4a'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(r() * 1024, 80 + r() * 352, 40 + r() * 110, 25 + r() * 70, r() * 3, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26); });
  MM = {
    ground: new THREE.MeshStandardMaterial({ map: cobble, roughness: 0.9, bumpMap: fab, bumpScale: 1 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xe8d29a, roughness: 0.95, bumpMap: fab, bumpScale: 2 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x6fb54f, roughness: 1, bumpMap: fab, bumpScale: 3 }),
    hole: new THREE.MeshBasicMaterial({ color: 0x050405 }),
    hazard: new THREE.MeshStandardMaterial({ map: hazard, roughness: 0.6 }),
    earth: new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.6, side: THREE.DoubleSide }),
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
const JUMP = L[3] + 1.35, FALL_A = L[4] - 0.1, CENTRE = L[5] + 0.6, POP = L[7] + 2.4, BACK = L[9] + 0.3;
const heroY = (T) => {   // position along the axis, + = north (top)
  if (T < FALL_A) return R;
  if (T < CENTRE) { const u = (T - FALL_A) / (CENTRE - FALL_A); return R * Math.cos(u * Math.PI / 2); }
  if (T < L[7] - 0.1) return 0.12 * Math.sin((T - CENTRE) * 1.3);
  if (T < BACK) { const u = clamp((T - (L[7] - 0.1)) / 2.4); return -R * Math.sin(u * Math.PI / 2); }
  const u = clamp((T - BACK) / 6); return -R * Math.cos(u * Math.PI * 3) * (1 - u);
};

// ---------------------------------------------------------------- scenes
function plaza(makeStage, other = false) {
  const scene = makeStage({ shadowSize: 10, sunDir: other ? [8, 10, -6] : [-8, 14, -8], sun: 2.6 });
  scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  const M = mats();
  const ground = mesh(new THREE.PlaneGeometry(120, 120), other ? M.sand : M.ground, [0, 0, 0], [-Math.PI / 2, 0, 0]); ground.receiveShadow = true; scene.add(ground);
  holeAt(scene, 0, 3);
  const s = sign(other ? ['WELCOME!', 'YOU MADE IT THROUGH'] : ['DANGER!', 'HOLE TO THE OTHER SIDE'], other ? '#2f9f5a' : '#e0303a'); s.position.set(2.0, 0, 4.4); s.rotation.y = -0.3; scene.add(s);
  if (other) { for (const [x, z, k] of [[-3.5, 7, 1.1], [4, 8, 1.2], [-6, 3, 1], [6.5, 4, 0.9]]) { const p = palm(k); p.position.set(x, 0, z); scene.add(p); } }
  else { for (const [x, z, k] of [[-4, 8, 1.1], [4.5, 9, 1.2], [-7, 4, 1], [7, 5, 0.9]]) { const t = tree(k); t.position.set(x, 0, z); scene.add(t); } }
  const h = hero(); scene.add(h.root);
  return { scene, h };
}
function earthScene(makeStage) {
  const scene = makeStage({ shadowSize: 8, sunDir: [-10, 6, -10], sun: 2.2 });
  scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  makeSpace(scene);
  const earth = makeEarth(); scene.add(earth);
  const labs = [label('CRUST', '~35 km', '#e8b48a'), label('MANTLE', '2,900 km of hot rock', '#ff8a5a', 3.0), label('OUTER CORE', 'liquid metal', '#ffb040', 2.8), label('INNER CORE', '~5,200\u00b0C', '#fff0a0', 2.6)];
  const lp = [[-R * 0.75, R * 0.98, -R * 0.55], [-R * 0.85, R * 0.55, -R * 0.6], [-R * 0.6, R * 0.2, -R * 0.75], [R * 0.3, -R * 0.25, -R * 0.9]];
  labs.forEach((l, i) => { l.position.set(...lp[i]); scene.add(l); });
  const h = hero(); h.root.scale.setScalar(0.3); scene.add(h.root);
  const streaks = sparks(60, { speed: 3, spread: 0.2, gravity: 0, life: 0.4, color: [1, 0.9, 0.7], size: 0.05, seed: 3, dir: new THREE.Vector3(0, 1, 0) }); scene.add(streaks);
  const arrows = new THREE.Group(); for (const s of [-1, 1]) { const a = mesh(new THREE.ConeGeometry(0.25, 0.6, 12), new THREE.MeshBasicMaterial({ color: 0x7affc0, toneMapped: false }), [-0.3 - 0.6 * s, s * R * 0.6, -0.9], [s > 0 ? Math.PI : 0, 0, 0]); arrows.add(a); } scene.add(arrows);
  const kmLabel = label('12 km', 'deepest hole ever dug', '#ff6a6a', 1.3, 0.45); kmLabel.position.set(-0.7, R + 0.55, -0.9); kmLabel.visible = false; scene.add(kmLabel);
  return { scene, earth, labs, h, streaks, arrows, kmLabel };
}
function heroOnAxis(E, T, spin = 0) {
  const y = heroY(T); E.h.root.position.set(-0.3, y - 0.28, -0.3); E.h.root.rotation.set(0, Math.PI + spin, 0);
  const weightless = T >= CENTRE && T < L[7] - 0.1;
  E.h.setPose({ ...STAND, ...(weightless ? FLOAT(T) : FALL(T)) }); E.h.setMouth(weightless ? 0.55 : 0.8);
  E.streaks.position.set(-0.3, y - 0.5, -0.3); E.streaks.update(weightless ? -1 : (T * 3) % 0.4);
}

function s1({ makeStage }) {   // hero at the hole edge
  const P = plaza(makeStage), c = cam(50);
  return { scene: P.scene, camera: c, update(t, T) {
    P.h.root.position.set(-1.7, 0, 2.6); P.h.root.rotation.y = 0.9; P.h.setPose({ ...STAND, neck: [0.35, 0, 0], head: [0.2, 0, 0] }); P.h.setMouth(0); blinkH(P.h, T);
    place(c, [3.2 - t * 0.3, 2.4, -3.8 + t * 0.2], [0, 0.6, 3]); return { bloom: 0.3 };
  } };
}
function s2({ makeStage }) {   // the whole Earth; zoom to the 12 km notch
  const E = earthScene(makeStage), c = cam(40);
  return { scene: E.scene, camera: c, update(t, T) {
    E.earth.rotation.y = 0; E.labs.forEach(l => l.visible = false); E.h.root.visible = false; E.streaks.update(-1); E.arrows.visible = false;
    const notchK = clamp((T - (L[1] + 3.4)) / 0.4); E.earth.userData.notch.scale.set(1, 1 + notchK * 2, 1);
    const u = easeInOut(range(T, L[1] + 1.2, L[1] + 4.0));
    place(c, [lerp(-9, -2.6, u), lerp(4, R + 1.3, u), lerp(-18, -3.0, u)], [lerp(0, -0.35, u), lerp(0, R - 0.1, u), lerp(0, -0.35, u)]);
    E.kmLabel.visible = notchK > 0; E.kmLabel.scale.setScalar(Math.max(0.001, easeOut(notchK)));
    return { bloom: 0.5 };
  } };
}
function s3({ makeStage }) {   // hero CU, nervous then brave
  const P = plaza(makeStage), c = cam(30);
  return { scene: P.scene, camera: c, update(t, T) {
    P.h.root.position.set(-1.7, 0, 2.6); P.h.root.rotation.y = 0.9 + Math.PI * 0.0; P.h.setPose({ ...STAND, neck: [T < L[3] ? 0.3 : 0, 0, 0], lSh: [0.05, 0, 0.3], rSh: [T > L[3] ? -2.4 : 0.05, 0, -0.3] });
    P.h.setMouth(Math.min(1, env('traveler', T) * 0.9 + (T > L[3] + 1 ? 0.3 : 0))); blinkH(P.h, T);
    P.scene.updateMatrixWorld(true); const hd = P.h.j.head.getWorldPosition(new THREE.Vector3());
    place(c, [hd.x + 1.1, hd.y + 0.05, hd.z - 1.1], [hd.x, hd.y, hd.z]); return { dof: { focus: 1.55, aperture: 0.004, maxblur: 0.01 }, bloom: 0.3 };
  } };
}
function s4({ makeStage }) {   // the jump
  const P = plaza(makeStage), c = cam(48);
  return { scene: P.scene, camera: c, update(t, T) {
    const j = range(T, JUMP, JUMP + 1.0);
    const x = lerp(-1.7, 0, easeOut(clamp(j * 2))), y = j < 0.3 ? Math.sin(j / 0.3 * Math.PI / 2) * 0.6 : 0.6 - (j - 0.3) * (j - 0.3) * 14;
    P.h.root.position.set(x, Math.max(-3, y), lerp(2.6, 3, clamp(j * 2))); P.h.root.rotation.y = 0.9;
    P.h.setPose(j > 0.05 ? { ...STAND, ...FALL(T) } : { ...STAND, lHip: [-0.5, 0, 0.1], rHip: [-0.5, 0, -0.1], lKn: [1.0, 0, 0], rKn: [1.0, 0, 0], drop: -0.15, lSh: [0.6, 0, 0.3], rSh: [0.6, 0, -0.3] });
    P.h.setMouth(j > 0 ? 0.9 : Math.min(1, env('traveler', T) * 0.9)); blinkH(P.h, T);
    place(c, [2.4, 3.0, -2.2], [0, 0.0, 3]); return { bloom: 0.3 };
  } };
}
function s5({ makeStage }) {   // falling through crust + mantle (cutaway follows)
  const E = earthScene(makeStage), c = cam(46);
  return { scene: E.scene, camera: c, update(t, T) {
    E.arrows.visible = false; heroOnAxis(E, T);
    E.labs.forEach((l, i) => { l.visible = i < 2; });
    const y = heroY(T); place(c, [-3.0, y + 0.6, -5.5], [-0.3, y - 0.6, -0.3]); return { bloom: 0.6 };
  } };
}
function s6({ makeStage }) {   // the centre: speed + heat
  const E = earthScene(makeStage), c = cam(46);
  return { scene: E.scene, camera: c, update(t, T) {
    E.arrows.visible = false; heroOnAxis(E, T, T * 0.6); E.labs.forEach((l, i) => { l.visible = i >= 2; });
    const y = heroY(T), back = 3.5 + 4 * easeInOut(range(T, L[5] + 2.0, L[5] + 4.5)); const sh = shake(T, T < CENTRE + 0.6 ? 6 : 1);
    place(c, [-1.8 + sh[0], y + 0.4 + sh[1], -back], [-0.3, y, -0.3]); return { bloom: 0.7, exposure: 0.95 };
  } };
}
function s7({ makeStage }) {   // weightless at the centre
  const E = earthScene(makeStage), c = cam(36);
  return { scene: E.scene, camera: c, update(t, T) {
    E.arrows.visible = false; E.labs.forEach(l => l.visible = false); heroOnAxis(E, T, Math.sin(T) * 0.6); E.h.root.rotation.z = Math.sin(T * 0.7) * 0.5;
    const y = heroY(T); place(c, [-0.9, y + 0.15, -2.0 + t * 0.05], [-0.3, y - 0.1, -0.3]); return { bloom: 0.6, exposure: 0.9, dof: { focus: 1.8, aperture: 0.003, maxblur: 0.01 } };
  } };
}
function s8({ makeStage }) {   // pop out on the other side
  const P = plaza(makeStage, true), c = cam(48);
  const burst = sparks(70, { speed: 3, spread: 1, gravity: -5, life: 1, color: [1, 0.85, 0.4], size: 0.08, seed: 6, dir: new THREE.Vector3(0, 1, 0) }); burst.position.set(0, 0.3, 3); P.scene.add(burst);
  return { scene: P.scene, camera: c, update(t, T) {
    const u = range(T, POP, POP + 0.9), y = -2.2 + 3.4 * Math.sin(clamp(u) * Math.PI * 0.6);
    P.h.root.position.set(0, Math.max(-2.2, y) * (u < 1 ? 1 : 0) + (u >= 1 ? 0 : 0), 3); P.h.root.rotation.y = Math.PI * 0.9;
    if (u >= 1) P.h.root.position.y = 0;
    P.h.setPose(u < 1 ? { ...STAND, ...FALL(T) } : { ...STAND, neck: [0, Math.sin(T * 2.2) * 0.5, 0] }); P.h.setMouth(u < 1 ? 0.8 : Math.min(1, env('traveler', T) * 0.9)); blinkH(P.h, T);
    burst.update(T - POP);
    place(c, [2.6, 2.4, -3.4], [0, 1.0, 3]); return { bloom: 0.35 };
  } };
}
function s9({ makeStage }) {   // "Wait... where am I?"
  const P = plaza(makeStage, true), c = cam(30);
  return { scene: P.scene, camera: c, update(t, T) {
    P.h.root.position.set(0, 0, 3); P.h.root.rotation.y = Math.PI * 0.9; P.h.setPose({ ...STAND, neck: [0, Math.sin(T * 2.2) * 0.6, 0], rSh: [-2.0, 0, -0.5], rEl: [-1.6, 0, 0] });
    P.h.setMouth(Math.min(1, env('traveler', T) * 0.9)); blinkH(P.h, T);
    P.scene.updateMatrixWorld(true); const hd = P.h.j.head.getWorldPosition(new THREE.Vector3());
    place(c, [hd.x + 0.4, hd.y + 0.05, hd.z - 1.5], [hd.x, hd.y, hd.z]); return { dof: { focus: 1.55, aperture: 0.004, maxblur: 0.01 }, bloom: 0.3 };
  } };
}
function s10({ makeStage }) {   // back and forth forever / settle in the middle
  const E = earthScene(makeStage), c = cam(42);
  return { scene: E.scene, camera: c, update(t, T) {
    E.labs.forEach(l => l.visible = false); heroOnAxis(E, T);
    E.arrows.visible = true; E.arrows.children.forEach((a, i) => { a.position.y = (i ? 1 : -1) * R * (0.3 + 0.3 * ((T * 0.8 + i * 0.5) % 1)); });
    place(c, [-6 - t * 0.2, 2.5, -14 + t * 0.3], [0, 0, 0]); return { bloom: 0.6 };
  } };
}
function s11({ makeStage }) {   // CTA on the beach
  const P = plaza(makeStage, true), c = cam(52);
  return { scene: P.scene, camera: c, update(t, T) {
    P.h.root.position.set(-1.6, 0, 2.6); P.h.root.rotation.y = Math.PI; P.h.setPose({ ...STAND, rSh: [-2.6, 0, -0.3 + Math.sin(T * 8) * 0.2], rEl: [-0.4, 0, 0] }); P.h.setMouth(0.5); blinkH(P.h, T);
    place(c, [1.2 - t * 0.1, 2.2, -5.5 + t * 0.15], [-0.6, 1.1, 3]); return { bloom: 0.35 };
  } };
}
const T0 = [0, L[1] - 0.1, L[1] + 4.3, L[2] - 0.1, L[3] + 1.0, FALL_A, L[5] - 0.1, L[6] - 0.1, L[7] - 0.1, POP - 0.6, L[8] - 0.1, L[9] - 0.1, L[10] - 0.1, TOTAL];
// s2 covers L1..L1+4.3 (globe zoom), then s2 again holds on the notch; reuse s2 for both
const FN = [s1, s2, s2, s3, s4, s5, s6, s7, s5, s8, s9, s10, s11];
export const SHOTS = FN.map((build, i) => ({ start: T0[i], end: T0[i + 1], build }));
