// IN THIS TOWN ep 1: every time you brag, your balloon gets bigger. Milo's never lifts - until the wind comes and only he can save everyone.
import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks } from './props.js';
import { materials } from './materials.js';
import { fabricTexture, rng } from './textures.js';
import { lerp, easeOut, easeIn, easeInOut, range, clamp, cam, place, shake } from './anim.js';
import { ENV, L, TOTAL, CAPS } from './voenv.js';

export const DURATION = TOTAL;
export const CAPTIONS = CAPS;
export const FADES = [];
const env = (who, T) => { const a = ENV[who]; if (!a) return 0; const f = Math.floor(T * 30); return a[Math.max(0, Math.min(a.length - 1, f))] || 0; };

// ---------------------------------------------------------------- materials
let MM = null;
const canvasTex = (w, h, draw, srgb = true) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')); const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
function mats() {
  if (MM) return MM;
  const M = materials(), fab = fabricTexture(5);
  const fur = canvasTex(512, 512, (g) => { g.fillStyle = '#f2a75a'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#d9812e'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(256, 30 + i * 56, 260, 12, 0, 0, 7); g.fill(); } });
  const cobble = canvasTex(256, 256, (g) => { g.fillStyle = '#c9bca4'; g.fillRect(0, 0, 256, 256); const r = rng(4); for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? 0 : 16; x < 256; x += 32) { g.fillStyle = `hsl(35,18%,${62 + r() * 14}%)`; g.beginPath(); g.ellipse(x + 16, y + 16, 14, 13, 0, 0, 7); g.fill(); } });
  cobble.wrapS = cobble.wrapT = THREE.RepeatWrapping; cobble.repeat.set(24, 24);
  const sign = (txt, col) => canvasTex(512, 128, (g) => { g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#2c2733'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 118); g.fillStyle = col; g.font = 'bold 74px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 68); });
  MM = {
    M,
    fur: new THREE.MeshStandardMaterial({ map: fur, roughness: 0.95, bumpMap: fab, bumpScale: 5 }),
    furLight: new THREE.MeshStandardMaterial({ color: 0xfff0dc, roughness: 0.95, bumpMap: fab, bumpScale: 5 }),
    pink: new THREE.MeshStandardMaterial({ color: 0xff9aa8, roughness: 0.6 }),
    eyeW: new THREE.MeshPhysicalMaterial({ color: 0xfaf8f2, roughness: 0.1, clearcoat: 1 }),
    eyeG: new THREE.MeshPhysicalMaterial({ color: 0x5aa04a, roughness: 0.1, clearcoat: 1 }),
    pupil: new THREE.MeshPhysicalMaterial({ color: 0x101010, roughness: 0.05, clearcoat: 1 }),
    whisker: new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.4 }),
    ground: new THREE.MeshStandardMaterial({ map: cobble, roughness: 0.9, bumpMap: fab, bumpScale: 1 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x6fb54f, roughness: 1, bumpMap: fab, bumpScale: 3 }),
    stone: new THREE.MeshStandardMaterial({ color: 0xece3d0, roughness: 0.8, bumpMap: fab, bumpScale: 1 }),
    roofBlue: new THREE.MeshStandardMaterial({ color: 0x3e6fb5, roughness: 0.55 }),
    roofRed: new THREE.MeshStandardMaterial({ color: 0xc4473a, roughness: 0.6 }),
    walls: [0xf4d58d, 0xa8d8c8, 0xf0b7a4, 0xc8b6e2, 0xb8d88a].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, bumpMap: fab, bumpScale: 0.8 })),
    bakeWall: new THREE.MeshStandardMaterial({ color: 0xf4a9c0, roughness: 0.8 }),
    window: new THREE.MeshStandardMaterial({ color: 0xffe7a0, emissive: 0xffc860, emissiveIntensity: 0.9, roughness: 0.3 }),
    door: new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 0.7 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.9 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x4f9a3d, roughness: 0.9, bumpMap: fab, bumpScale: 4 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x2c2733, roughness: 0.5, metalness: 0.4 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff0b0, emissive: 0xffd070, emissiveIntensity: 1.6 }),
    yarn: new THREE.MeshStandardMaterial({ color: 0xd8283a, roughness: 0.95, bumpMap: fab, bumpScale: 6 }),
    hat: new THREE.MeshStandardMaterial({ color: 0x1d1a20, roughness: 0.5 }),
    gold: new THREE.MeshPhysicalMaterial({ color: 0xe0b040, metalness: 1, roughness: 0.3 }),
    cap: new THREE.MeshStandardMaterial({ color: 0xf0a020, roughness: 0.6 }),
    signHall: new THREE.MeshStandardMaterial({ map: sign('TOWN HALL', '#3e6fb5'), roughness: 0.7 }),
    signBake: new THREE.MeshStandardMaterial({ map: sign('BAKERY', '#c4473a'), roughness: 0.7 }),
    awning: new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (g) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? '#ffffff' : '#e0506a'; g.fillRect(x, 0, 32, 64); } }), roughness: 0.8, side: THREE.DoubleSide }),
  };
  return MM;
}
const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); return m; };

// ---------------------------------------------------------------- town (front faces -z)
function house(w, h, d, wallMat, roofMat) {
  const MM = mats(), g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(w, h, d), wallMat, [0, h / 2, 0]));
  const roof = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4), roofMat, [0, h + h * 0.27, 0], [0, Math.PI / 4, 0], [w / Math.max(w, d), 1, d / Math.max(w, d)]); g.add(roof);
  const rows = Math.max(1, Math.round(h / 2.2)), cols = Math.max(1, Math.round(w / 1.6));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (r === 0 && c === Math.floor(cols / 2)) { g.add(mesh(new THREE.BoxGeometry(0.8, 1.5, 0.08), MM.door, [(c - (cols - 1) / 2) * 1.6, 0.75, -d / 2 - 0.02])); continue; }
    g.add(mesh(new THREE.BoxGeometry(0.7, 0.85, 0.06), MM.window, [(c - (cols - 1) / 2) * 1.6, 1.3 + r * 2.0, -d / 2 - 0.02]));
  }
  return shadow(g);
}
const HALL = { x: 0, z: 14, w: 8, h: 6, d: 6 };
const BAKE = { x: -11, z: 13, w: 6, h: 4.5, d: 5 };
function townHall() {
  const MM = mats(), g = new THREE.Group(), { w, h, d } = HALL;
  g.add(mesh(new THREE.BoxGeometry(w, h, d), MM.stone, [0, h / 2, 0]));
  g.add(mesh(new THREE.BoxGeometry(w + 0.6, 0.5, d + 0.6), MM.roofBlue, [0, h + 0.25, 0]));
  g.add(mesh(new THREE.BoxGeometry(w * 0.9, 0.35, 1.2), MM.stone, [0, 0.17, -d / 2 - 0.6]));
  for (let i = 0; i < 5; i++) g.add(mesh(new THREE.CylinderGeometry(0.28, 0.32, h - 1.3, 20), MM.stone, [-3.2 + i * 1.6, (h - 1.3) / 2 + 0.35, -d / 2 - 0.9]));
  g.add(mesh(new THREE.BoxGeometry(w, 0.9, 1.3), MM.stone, [0, h - 0.5, -d / 2 - 0.85]));
  g.add(mesh(new THREE.PlaneGeometry(4.2, 1.05), MM.signHall, [0, h - 0.5, -d / 2 - 1.51], [0, Math.PI, 0]));
  g.add(mesh(new THREE.BoxGeometry(1.4, 2.6, 0.1), MM.door, [0, 1.3, -d / 2 + 0.02]));
  for (const x of [-2.6, 2.6]) g.add(mesh(new THREE.BoxGeometry(1.0, 1.3, 0.08), MM.window, [x, 2.4, -d / 2 - 0.02]));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), MM.iron, [2.8, h + 1.7, 1.5]));
  g.add(mesh(new THREE.PlaneGeometry(1.0, 0.6), MM.roofRed, [3.3, h + 2.55, 1.5], [0, Math.PI, 0]));
  return shadow(g);
}
function bakery() {
  const MM = mats(), g = house(BAKE.w, BAKE.h, BAKE.d, MM.bakeWall, MM.roofRed);
  g.add(mesh(new THREE.PlaneGeometry(3.6, 0.8), MM.signBake, [0, BAKE.h - 0.6, -BAKE.d / 2 - 0.06], [0, Math.PI, 0]));
  g.add(mesh(new THREE.PlaneGeometry(BAKE.w * 0.9, 1.2), MM.awning, [0, 2.4, -BAKE.d / 2 - 0.55], [Math.PI * 0.32, Math.PI, 0]));
  return shadow(g);
}
function tree(s = 1) { const MM = mats(), g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 2.2 * s, 10), MM.trunk, [0, 1.1 * s, 0])); for (const [x, y, z, r] of [[0, 2.9, 0, 1.3], [0.7, 2.5, 0.3, 0.9], [-0.6, 2.6, -0.2, 0.95], [0.1, 3.6, 0.1, 0.9]]) g.add(mesh(new THREE.IcosahedronGeometry(r * s, 2), MM.leaf, [x * s, y * s, z * s])); return shadow(g); }
function lampPost() { const MM = mats(), g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.0, 10), MM.iron, [0, 1.5, 0])); g.add(mesh(new THREE.SphereGeometry(0.22, 16, 12), MM.lamp, [0, 3.15, 0])); const gl = glowSprite(0xffd890, 1.0); gl.position.y = 3.15; gl.material.opacity = 0.5; g.add(gl); return shadow(g); }
function makeTown(scene) {
  const MM = mats();
  const ground = mesh(new THREE.PlaneGeometry(160, 160), MM.ground, [0, 0, 0], [-Math.PI / 2, 0, 0]); ground.receiveShadow = true; scene.add(ground);
  const hall = townHall(); hall.position.set(HALL.x, 0, HALL.z); scene.add(hall);
  const bake = bakery(); bake.position.set(BAKE.x, 0, BAKE.z); bake.rotation.y = 0.25; scene.add(bake);
  const houses = [[10, 14, 6, 7, 5, 0], [17, 16, 5, 5.5, 5, 1], [-18, 15, 5, 6.5, 5, 2], [-4, 26, 7, 8, 6, 3], [7, 25, 6, 6, 5, 4], [-14, 24, 6, 7, 6, 1], [16, 25, 5, 8, 5, 3], [24, 14, 6, 6, 6, 2]];
  for (const [x, z, w, h, d, k] of houses) { const hs = house(w, h, d, MM.walls[k], k % 2 ? MM.roofRed : MM.roofBlue); hs.position.set(x, 0, z); hs.rotation.y = x > 0 ? -0.15 : 0.15; scene.add(hs); }
  for (const [x, z, s] of [[5.5, 9, 1], [13, 8, 1.1], [-17, 8, 1], [21, 20, 1.2], [-22, 20, 1.2]]) { const t = tree(s); t.position.set(x, 0, z); scene.add(t); }
  for (const x of [-3, 3]) { const lp = lampPost(); lp.position.set(x, 0, 5); scene.add(lp); }
  const lawn = mesh(new THREE.CircleGeometry(3.2, 40), MM.grass, [0, 0.01, 4], [-Math.PI / 2, 0, 0]); lawn.receiveShadow = true; scene.add(lawn);
}


// ---------------------------------------------------------------- balloons
const COLORS = { milo: 0x7ad04a, baker: 0xff8a3d, nana: 0xc77ae0, mayor: 0xe8344a, a: 0x3aa0ff, b: 0xffd23d, c: 0xff6fa8, d: 0x38c9b0 };
function makeBalloon(color) {
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.2 });
  const g = new THREE.Group(), ball = new THREE.Group(); g.add(ball);
  ball.add(mesh(new THREE.SphereGeometry(1, 40, 28), mat, [0, 0, 0], [0, 0, 0], [1, 1.16, 1]));
  ball.add(mesh(new THREE.ConeGeometry(0.16, 0.22, 12), mat, [0, -1.22, 0]));
  const str = mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 6), mats().iron); g.add(str);
  const str2 = mesh(new THREE.CylinderGeometry(0.007, 0.007, 1, 6), mats().iron); g.add(str2); str2.visible = false;
  return { g: shadow(g), ball, str, str2 };
}
const UP = new THREE.Vector3(0, 1, 0);
function seg(m, a, b) { const d = b.clone().sub(a), len = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, Math.max(0.01, len), 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); }
function limp(b, hand, center, r) {   // a flat balloon lying on the ground, its string hanging slack
  b.ball.position.copy(center); b.ball.scale.set(r, r * 0.55, r);
  const sag = new THREE.Vector3(hand.x - 0.06, 0.04, center.z);
  b.str2.visible = true; seg(b.str, hand, sag); seg(b.str2, sag, center); b.str.scale.x = b.str.scale.z = 0.65;
}
function tie(b, from, center, r, squash = 1) {
  b.ball.position.copy(center); b.ball.scale.set(r, r * squash, r);
  const end = center.clone(); end.y -= r * squash * 1.2 * (center.y >= from.y ? 1 : -1);
  const d = end.clone().sub(from), len = d.length();
  b.str.position.copy(from).addScaledVector(d, 0.5); b.str.scale.set(1, Math.max(0.01, len), 1);
  b.str.quaternion.setFromUnitVectors(UP, d.normalize());
}

// ---------------------------------------------------------------- people
const P = (o, s = 1) => { const h = makeHuman('greek', { limbSkin: false, ...o }); h.root.scale.setScalar(s); return h; };
const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
const HOLD = { lSh: [-0.2, 0, 1.25], lEl: [-1.3, 0, 0] };
const FLOAT = (t) => ({ lSh: [-0.2, 0, 2.7], lEl: [-0.15, 0, 0], rSh: [-0.2, 0, -0.9 - Math.sin(t * 3) * 0.25], rEl: [-0.4, 0, 0], lHip: [-0.3 - Math.sin(t * 2.4) * 0.2, 0, 0.1], rHip: [0.2 + Math.sin(t * 2.4) * 0.2, 0, -0.1], lKn: [0.5, 0, 0], rKn: [0.3, 0, 0] });
const POINT_UP = { rSh: [-2.6, 0, -0.5], rEl: [-0.3, 0, 0], chest: [-0.12, 0, 0] };
const BRAG = (t) => ({ rSh: [-2.3, 0, -0.9 - Math.sin(t * 9) * 0.2], rEl: [-0.7, 0, 0], chest: [-0.18, 0, 0], neck: [-0.15, 0, 0] });
const CHEER = (t) => ({ rSh: [-2.7, 0, -0.35 - Math.sin(t * 8) * 0.2], rEl: [-0.3, 0, 0], chest: [-0.1, 0, 0] });
const FACEPALM = { rSh: [-1.3, 0, -0.1], rEl: [-2.3, -0.3, 0], neck: [0.25, 0, 0] };
const RUN = (t) => ({ lHip: [Math.sin(t * 11) * 0.7, 0, 0], rHip: [-Math.sin(t * 11) * 0.7, 0, 0], lKn: [0.6, 0, 0], rKn: [0.6, 0, 0], rSh: [Math.sin(t * 11) * 0.8, 0, -0.2], rEl: [-1.0, 0, 0], chest: [0.2, 0, 0] });
const PULL = (t) => ({ lSh: [-2.2, 0, 0.2], rSh: [-1.6 + Math.sin(t * 6) * 0.5, 0, -0.1], lEl: [-0.5, 0, 0], rEl: [-0.8, 0, 0], chest: [-0.25 - Math.sin(t * 6) * 0.1, 0, 0] });
const pop = (T, t0) => { if (T < t0) return 0; const u = T - t0; return 1 - Math.exp(-u * 4) * Math.cos(u * 11); };   // springy 0->1

const T_BAKER = L[4] + 0.2, T_BUP = L[5] - 0.05, T_NANA = L[7] + 0.2, T_NUP = L[8] - 0.05, T_MAYOR = L[11] + 0.3, T_GROW = L[12] + 0.2, T_WIND = L[13] + 0.6,
  T_RUN = L[16] - 0.1, T_DOWN = L[16] + 2.2, T_AGAIN = L[18] + 1.2, T_AWAY = L[19] - 0.1;

function makeSet(makeStage) {
  const scene = makeStage({ shadowSize: 18, sunDir: [-10, 16, -8], sun: 2.6 });
  scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  makeTown(scene);
  const people = {
    milo: P({ cloth: 0x2f9fd0, hair: 0x3a2a20, belt: 0xf0a020, skin: 0xe8b48a, noBeard: true, limbSkin: true }, 0.72),
    baker: P({ cloth: 0xf0ede4, hair: 0x6a3a1a, beard: true, belt: 0xc4473a }),
    nana: P({ cloth: 0x8a5fc0, hair: 0xd8d4cc, skin: 0xf0c6a0, belt: 0xd8d4cc, noBeard: true }, 0.92),
    mayor: P({ cloth: 0x2f4f8a, hair: 0x5a4030, belt: 0xe0b040 }),
    a: P({ cloth: 0x3f6f9a, hair: 0x2a1a10, belt: 0x5a3a22, limbSkin: true, skin: 0xc99067 }),
    b: P({ cloth: 0x4f7f5a, hair: 0x1a1414, belt: 0x5a3a22, limbSkin: true }, 0.95),
    c: P({ cloth: 0xc9a040, hair: 0x8a4a20, belt: 0x5a3a22, limbSkin: true }, 0.9),
    d: P({ cloth: 0xc4558a, hair: 0x2a1a10, belt: 0xf0e0a0, noBeard: true }, 0.88),
  };
  const bal = {}; for (const k in people) { scene.add(people[k].root); bal[k] = makeBalloon(COLORS[k]); scene.add(bal[k].g); }
  const wind = sparks(80, { speed: 9, spread: 0.5, gravity: 0, life: 1.6, color: [0.95, 0.97, 1.0], size: 0.1, seed: 7, dir: new THREE.Vector3(1, 0.15, 0) }); scene.add(wind);
  const leaves = sparks(70, { speed: 7, spread: 0.8, gravity: -0.6, life: 2.2, color: [0.45, 0.75, 0.2], size: 0.3, seed: 9, dir: new THREE.Vector3(1, 0.4, 0) }); scene.add(leaves);
  const confetti = sparks(90, { speed: 3.5, spread: 1.2, gravity: -2.5, life: 1.4, color: [1.0, 0.8, 0.3], size: 0.16, seed: 31, dir: new THREE.Vector3(0, 1, 0) }); scene.add(confetti);
  const LAMP = [3, 0, 5];
  // extras who already float: [x, y, z]
  const HIGH = { a: [-5.0, 3.6, 7.5], b: [5.2, 4.4, 8.5], c: [-2.6, 5.6, 11], d: [3.0, 6.4, 10] };

  function update(T) {
    const s = {};   // per person: pos, yaw, pose, floating, radius, len
    const blown = range(T, T_WIND, T_WIND + 4.5);
    const home = (i) => easeInOut(range(T, T_DOWN + i * 0.35, T_DOWN + 1.1 + i * 0.35));
    const order = ['a', 'nana', 'd', 'baker', 'c', 'b', 'mayor'];
    const float = (k, base, r, len) => {
      const i = order.indexOf(k), ph = i * 1.7;
      let p = new THREE.Vector3(...base); p.y += Math.sin(T * 1.4 + ph) * 0.16; p.x += Math.sin(T * 0.7 + ph) * 0.12;
      const drift = blown * blown * (5 + i * 0.5) + blown * 1.2; p.x -= drift; p.y += blown * 1.0;
      let tilt = -Math.sin(blown * Math.PI * 0.5) * 0.45, pose = FLOAT(T + ph), floating = true;
      const h = home(i);
      if (h > 0) {
        const a = i / order.length * Math.PI * 1.5 + 2.2; const dest = new THREE.Vector3(LAMP[0] + Math.cos(a) * 2.1, 0, LAMP[2] + Math.sin(a) * 1.6 + 0.3);
        p = p.lerp(dest, h); p.y = lerp(p.y, 0, h); tilt *= 1 - h;
        if (h > 0.95) { floating = false; pose = T < L[18] ? { ...HOLD, ...CHEER(T + ph) } : HOLD; }
      }
      s[k] = { p, yaw: Math.PI, pose, r, len, floating, tilt };
    };
    for (const k of ['a', 'b', 'c', 'd']) float(k, HIGH[k], 0.55, 0.9);
    // Milo
    {
      let p = new THREE.Vector3(0, 0, 0.2), yaw = Math.PI, pose = HOLD;
      if (T >= T_RUN) { const k = easeInOut(range(T, T_RUN, T_RUN + 1.3)); p.set(lerp(0, LAMP[0] - 0.7, k), 0, lerp(0.2, LAMP[2] - 1.1, k)); pose = k < 1 ? { ...HOLD, ...RUN(T) } : PULL(T); yaw = k < 1 ? Math.atan2(LAMP[0], LAMP[2]) : Math.PI - 0.2; }
      if (T >= L[17] - 0.1) { p.set(1.0, 0, 2.6); yaw = Math.PI; pose = HOLD; }
      if (T >= T_AGAIN + 0.6) pose = { ...HOLD, ...FACEPALM };
      if (T >= L[20] - 0.1) pose = { ...HOLD, ...CHEER(T) };
      s.milo = { p, yaw, pose, r: 0.2, len: 0, floating: false, flat: true };
    }
    // baker and Nana: stand, brag, inflate, rise
    for (const [k, base, t0, tu, high] of [['baker', [-1.9, 0, 2.4], T_BAKER, T_BUP, [-2.4, 4.6, 6.5]], ['nana', [1.9, 0, 2.6], T_NANA, T_NUP, [2.2, 5.2, 7.5]]]) {
      const up = easeInOut(range(T, tu, tu + 1.8)), grow = pop(T, t0), r = 0.36 + 0.46 * grow;
      if (up >= 1) float(k, high, r, 0.9);
      else {
        const p = new THREE.Vector3(...base).lerp(new THREE.Vector3(...high), up);
        const bragging = T >= t0 - 0.4 && T < tu;
        s[k] = { p, yaw: Math.PI, pose: up > 0.02 ? FLOAT(T) : bragging ? { ...HOLD, ...BRAG(T) } : HOLD, r, len: 0.9, floating: up > 0.02, lift: grow };
      }
    }
    // mayor
    {
      const grow1 = pop(T, T_MAYOR), grow2 = pop(T, T_GROW), r = 0.36 + 0.45 * grow1 + 1.35 * grow2;
      const up = easeInOut(range(T, T_GROW + 0.3, T_GROW + 2.4)), high = [0.3, 6.6, 8.0];
      if (T < T_WIND) {
        const p = new THREE.Vector3(0.2, 0, 8.6).lerp(new THREE.Vector3(...high), up);
        s.mayor = { p, yaw: Math.PI, pose: up > 0.02 ? FLOAT(T) : T >= L[11] - 0.2 ? { ...HOLD, ...BRAG(T) } : HOLD, r, len: 1.1, floating: up > 0.02 };
      } else float('mayor', high, r, 1.1);
      if (T >= L[17] - 0.1) {   // back on the ground, sheepish... then brags again
        const again = pop(T, T_AGAIN), away = easeIn(range(T, T_AWAY, T_AWAY + 3.0));
        const p = new THREE.Vector3(-0.7, 0, 3.0).add(new THREE.Vector3(-1.2 * away, 7.5 * away, 1.5 * away));
        s.mayor = { p, yaw: Math.PI, pose: away > 0.02 ? FLOAT(T) : T >= L[18] - 0.1 ? { ...HOLD, ...BRAG(T) } : { ...HOLD, neck: [0.15, 0, 0] }, r: 0.36 + 1.0 * again, len: 0.8, floating: away > 0.02 };
      }
    }
    for (const k in people) {
      const h = people[k], q = s[k];
      h.root.position.copy(q.p); h.root.rotation.set(0, q.yaw, q.tilt || 0);
      h.setPose({ ...STAND, ...q.pose });
    }
    scene.updateMatrixWorld(true);
    for (const k in people) {
      const h = people[k], q = s[k], hand = h.j.lWr.getWorldPosition(new THREE.Vector3());
      if (q.flat) limp(bal[k], hand, new THREE.Vector3(hand.x - 0.3, 0.12, q.p.z - 0.3), q.r);
      else { const c = hand.clone(); c.x += Math.sin(T * 1.6 + h.root.id) * 0.12 - (q.tilt || 0) * -1.2; c.y += q.len * (q.lift !== undefined && !q.floating ? 0.4 + 0.6 * clamp(q.lift) : 1) + q.r * 1.3; tie(bal[k], hand, c, q.r); }
      h.setMouth(0);
    }
    for (const [k, who] of [['baker', 'guard'], ['nana', 'nana'], ['mayor', 'mayor'], ['milo', 'milo']]) people[k].setMouth(Math.min(1, env(who, T) * 0.9));
    wind.position.set(-7, 4, 6); wind.update(T > T_WIND && T < T_DOWN ? (T - T_WIND) % 1.6 : -1);
    leaves.position.set(-6, 1.2, 4); leaves.update(T > T_WIND && T < T_DOWN ? (T - T_WIND + 0.4) % 2.2 : -1);
    confetti.position.set(LAMP[0] - 0.5, 1.6, LAMP[2] - 1); confetti.update(T - (L[17] - 1.0));
  }
  return { scene, update, people, bal };
}

// ---------------------------------------------------------------- shots
const at = (S, k, dy = 0) => { S.scene.updateMatrixWorld(true); const v = S.people[k].j.head.getWorldPosition(new THREE.Vector3()); v.y += dy; return v; };
function shot(fov, fn) { return ({ makeStage }) => { const S = makeSet(makeStage), c = cam(fov); return { scene: S.scene, camera: c, update(t, T) { S.update(T); const [p, l, o] = fn(t, T, S); place(c, p, l); return { bloom: 0.3, ...(o || {}) }; } }; }; }
const front = (k, d, dy = 0, side = 0, lookDy = 0, fov = 40) => shot(fov, (t, T, S) => { const h = at(S, k); return [[h.x + side, h.y + dy, h.z - d + t * 0.06], [h.x, h.y + lookDy, h.z]]; });

const SHOTS_DEF = [
  [0, shot(50, (t) => [[0.25, 1.25, -3.5 + t * 0.18], [0.2, 2.0, 3.0]])],                        // hook: Milo, everyone floating behind
  [L[1] - 0.1, shot(62, (t) => [[-1 + t * 0.4, 1.0, -4.5], [0, 4.2, 9]])],                        // everybody floats
  [L[2] - 0.1, shot(40, (t) => [[0.5, 1.35, -3.3 + t * 0.15], [0.3, 0.8, 0.2]])],                 // Milo and his flat balloon
  [L[3] - 0.1, front('baker', 3.6, 0.0, 0.5, 0.25)],                                             // the baker brags
  [T_BUP - 0.1, shot(52, (t, T, S) => { const h = at(S, 'baker'); return [[-0.6, 1.2, -3.0], [h.x, h.y + 0.1, h.z]]; })],
  [L[6] - 0.1, front('nana', 3.6, 0.0, -0.5, 0.25)],
  [T_NUP - 0.1, shot(52, (t, T, S) => { const h = at(S, 'nana'); return [[0.6, 1.2, -3.0], [h.x, h.y + 0.1, h.z]]; })],
  [L[9] - 0.1, shot(60, (t) => [[1.5 - t * 0.3, 1.0, -3.6], [0, 4.4, 8]])],                       // floaters laughing
  [L[9] + 3.4, shot(34, (t) => [[1.2, 4.2 - t * 0.2, -3.6], [0, 0.75, 0.6]])],                     // only kid walking
  [L[10] - 0.1, front('mayor', 4.2, -0.2, 0.6, 0.3)],                                             // the mayor brags
  [T_GROW - 0.2, shot(62, (t, T, S) => { const h = at(S, 'mayor'); return [[1.5, 0.8, -5.5], [h.x * 0.5, lerp(2.4, h.y + 0.6, 0.75), h.z]]; })],
  [L[13] - 0.1, shot(60, (t, T) => { const s = shake(T, T > T_WIND ? 2.5 : 0.4); return [[s[0], 1.1 + s[1], -5.0], [-1, 4.0, 8]]; })],   // wind
  [L[14] + 1.6, shot(50, (t, T, S) => { const h = at(S, 'mayor'); return [[h.x + 4.0, 2.0, h.z - 9], [h.x + 0.6, h.y + 0.3, h.z]]; })],
  [L[15] - 0.1, front('milo', 2.9, 0.05, -0.3, -0.05)],                                           // but I was already on it
  [T_RUN, shot(52, (t) => [[0.2 + t * 0.2, 1.6, -3.4], [2.0, 1.4, 4.6]])],                        // runs to the lamp post
  [T_DOWN - 0.1, shot(64, (t) => [[1.0 - t * 0.2, 1.5, -4.2], [2.2, 2.6, 6]])],                   // pulls them home
  [L[17] - 0.1, shot(46, (t) => [[0.15, 1.5, -2.6 + t * 0.12], [0.15, 1.45, 3.0]])],              // mayor + Milo
  [L[18] - 0.1, front('mayor', 3.5, -0.1, 0.3, 0.35)],                                            // humble...
  [T_AWAY, shot(56, (t, T, S) => { const h = at(S, 'mayor'); return [[0.4, 1.3, -3.6], [0.2, lerp(1.6, h.y, 0.6), 3.4]]; })],   // oh no
  [L[20] - 0.1, shot(50, (t) => [[1.2, 1.3, -2.4 - t * 0.12], [0.7, 2.2, 3.4]])],                  // CTA
];
export const SHOTS = SHOTS_DEF.map(([start, build], i) => ({ start, end: i + 1 < SHOTS_DEF.length ? SHOTS_DEF[i + 1][0] : TOTAL, build }));
