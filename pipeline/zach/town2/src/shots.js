// IN THIS TOWN ep 2: every time you complain, you shrink. Kit never complains but is the smallest kid; the mayor shrinks to mouse size and rolls down the drain; only Kit's hand fits through the grate.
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


// ---------------------------------------------------------------- props
const canvasCard = (w, h, draw, emissive = 0.15) => { const tex = canvasTex(Math.round(w * 300), Math.round(h * 300), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emissive })); m.rotation.y = Math.PI; return m; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
function ruleSign() {
  return canvasCard(2.3, 1.35, (g) => { const W = g.canvas.width, H = g.canvas.height; rr(g, 8, 8, W - 16, H - 16, 50); g.fillStyle = '#fbf3e0'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#2c2733'; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3e6fb5'; g.font = 'bold 66px sans-serif'; g.fillText('TOWN RULE', W / 2, H * 0.2);
    g.fillStyle = '#c4473a'; g.font = 'bold 104px sans-serif'; g.fillText('COMPLAIN', W / 2, H * 0.47); g.fillText('= SHRINK!', W / 2, H * 0.76); });
}
function bubble(txt) {
  return canvasCard(1.3, 0.75, (g) => { const W = g.canvas.width, H = g.canvas.height; rr(g, 10, 10, W - 20, H * 0.72, 60); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#2c2733'; g.stroke();
    g.beginPath(); g.moveTo(W * 0.42, H * 0.72); g.lineTo(W * 0.5, H * 0.97); g.lineTo(W * 0.58, H * 0.72); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(W * 0.43, H * 0.69, W * 0.14, 14);
    g.fillStyle = '#c4473a'; let fs = 120; g.font = `bold ${fs}px sans-serif`; while (g.measureText(txt).width > W * 0.84) { fs -= 4; g.font = `bold ${fs}px sans-serif`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H * 0.38); }, 0.25);
}
function drain() {
  const g = new THREE.Group(), MM = mats();
  g.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 40), MM.iron, [0, 0.015, 0]));
  g.add(mesh(new THREE.CircleGeometry(0.4, 40), new THREE.MeshBasicMaterial({ color: 0x050508 }), [0, 0.034, 0], [-Math.PI / 2, 0, 0]));
  for (let i = -3; i <= 3; i++) g.add(mesh(new THREE.BoxGeometry(0.035, 0.03, 0.8 * Math.sqrt(1 - (i / 3.6) ** 2)), new THREE.MeshStandardMaterial({ color: 0x6a6a74, metalness: 0.6, roughness: 0.4 }), [i * 0.11, 0.05, 0]));
  return g;
}
function stairs() { const g = new THREE.Group(), MM = mats(); for (let i = 0; i < 4; i++) g.add(mesh(new THREE.BoxGeometry(1.0, 0.28 * (i + 1), 0.4), MM.stone, [0, 0.14 * (i + 1), i * 0.4])); return shadow(g); }

// ---------------------------------------------------------------- people
const P = (o, s = 1) => { const h = makeHuman('greek', { limbSkin: false, ...o }); h.root.scale.setScalar(s); return h; };
const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
const MOAN = (t) => ({ lSh: [-0.6, 0, 0.5 + Math.sin(t * 7) * 0.2], lEl: [-1.2, 0, 0], rSh: [-0.6, 0, -0.5 - Math.sin(t * 7) * 0.2], rEl: [-1.2, 0, 0], chest: [0.08, 0, Math.sin(t * 3) * 0.05], neck: [-0.1, 0, 0] });
const STOMP = (t) => ({ lHip: [Math.max(0, Math.sin(t * 6)) * -0.6, 0, 0.07], lKn: [Math.max(0, Math.sin(t * 6)) * 0.9, 0, 0], rHip: [Math.max(0, -Math.sin(t * 6)) * -0.6, 0, -0.07], rKn: [Math.max(0, -Math.sin(t * 6)) * 0.9, 0, 0] });
const GRIN = { lSh: [0.05, 0, 0.35], rSh: [0.05, 0, -0.35], chest: [-0.12, 0, 0], neck: [-0.08, 0, 0] };
const LOOKDOWN = { neck: [0.45, 0, 0], chest: [0.25, 0, 0], rSh: [-0.9, 0, -0.2], rEl: [-0.6, 0, 0] };
const CHEER = (t) => ({ rSh: [-2.7, 0, -0.35 - Math.sin(t * 8) * 0.2], rEl: [-0.3, 0, 0], lSh: [-2.7, 0, 0.35 + Math.sin(t * 8) * 0.2], lEl: [-0.3, 0, 0], chest: [-0.1, 0, 0] });
const FACEPALM = { rSh: [-1.3, 0, -0.1], rEl: [-2.3, -0.3, 0], neck: [0.25, 0, 0] };
const KNEEL = (reach, pull) => ({ lHip: [-1.3, 0, 0.1], rHip: [-1.3, 0, -0.1], lKn: [2.0, 0, 0], rKn: [2.0, 0, 0], chest: [0.35 + 0.2 * reach, 0, 0], neck: [0.3, 0, 0], rSh: [-1.0 - 0.6 * reach + 1.2 * pull, 0, -0.1], rEl: [-0.1, 0, 0], lSh: [0.1, 0, 0.3] });
const spring = (T, t0) => { if (T < t0) return 0; const u = T - t0; return 1 - Math.exp(-u * 5) * Math.cos(u * 12); };

const DRAIN = [1.5, 0, 4.0];
const T_A = 0.9, T_B = L[4] + 0.3, T_BD = L[5] - 0.05, T_N = L[7] + 0.2, T_ND = L[8] - 0.05;
const T_M1 = L[11] + 0.1, T_M2 = L[11] + 1.75, T_M3 = L[11] + 3.3, T_SH = L[12] + 0.1, T_TRIP = L[13] + 0.6, T_ROLL = L[13] + 1.7,
  T_KNEEL = L[16] + 0.1, T_OUT = L[16] + 1.7, T_SMELL = L[19] - 0.15;

function makeSet(makeStage) {
  const scene = makeStage({ shadowSize: 18, sunDir: [-10, 16, -8], sun: 2.6 });
  scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  makeTown(scene);
  const people = {
    milo: P({ cloth: 0xe07a2a, hair: 0x2a1a10, belt: 0x3a6ad0, skin: 0xd9a070, noBeard: true, limbSkin: true }, 0.62),
    baker: P({ cloth: 0xf0ede4, hair: 0x6a3a1a, beard: true, belt: 0xc4473a }),
    nana: P({ cloth: 0x8a5fc0, hair: 0xd8d4cc, skin: 0xf0c6a0, belt: 0xd8d4cc, noBeard: true }, 0.92),
    mayor: P({ cloth: 0x2f4f8a, hair: 0x5a4030, belt: 0xe0b040 }),
    a: P({ cloth: 0x3f6f9a, hair: 0x2a1a10, belt: 0x5a3a22, limbSkin: true, skin: 0xc99067 }),
    b: P({ cloth: 0x4f7f5a, hair: 0x1a1414, belt: 0x5a3a22, limbSkin: true }, 0.95),
    c: P({ cloth: 0xc9a040, hair: 0x8a4a20, belt: 0x5a3a22, limbSkin: true }, 0.8),
    d: P({ cloth: 0xc4558a, hair: 0x2a1a10, belt: 0xf0e0a0, noBeard: true }, 0.7),
  };
  for (const k in people) scene.add(people[k].root);
  const sign = ruleSign(); sign.position.set(0.3, 3.15, 5.2); scene.add(sign);
  scene.add(shadow(mesh(new THREE.BoxGeometry(0.1, 2.5, 0.1), mats().door, [0.3, 1.25, 5.3])));
  const dr = drain(); dr.position.set(...DRAIN); scene.add(dr);
  const st = stairs(); st.position.set(2.9, 0, 2.2); st.rotation.y = -0.3; scene.add(st);
  const bub = { a: bubble('UGH!'), baker: bubble('TOO HOT!'), nana: bubble('TOO STEEP!'), mayor: bubble('UGH!!') };
  for (const k in bub) scene.add(bub[k]);
  const poof = sparks(60, { speed: 2.2, spread: 1.4, gravity: -0.5, life: 0.8, color: [1, 0.9, 0.7], size: 0.12, seed: 3, dir: new THREE.Vector3(0, 1, 0) }); scene.add(poof);
  const splash = sparks(60, { speed: 2.6, spread: 0.8, gravity: -3, life: 1.0, color: [0.7, 0.85, 1.0], size: 0.08, seed: 6, dir: new THREE.Vector3(0, 1, 0) }); scene.add(splash);
  const stink = sparks(40, { speed: 0.5, spread: 0.6, gravity: 0.4, life: 2.0, color: [0.45, 0.7, 0.2], size: 0.05, seed: 12, dir: new THREE.Vector3(0, 1, 0) }); scene.add(stink);
  const confetti = sparks(90, { speed: 3.5, spread: 1.2, gravity: -2.5, life: 1.4, color: [1.0, 0.8, 0.3], size: 0.16, seed: 31, dir: new THREE.Vector3(0, 1, 0) }); scene.add(confetti);
  const HOME = { a: [-1.3, 0, 3.4], b: [3.4, 0, 4.6], c: [-2.6, 0, 6.2], d: [3.6, 0, 7.0] };
  const CROWD = { a: [0.55, 0, 4.4], b: [2.5, 0, 4.5], c: [1.0, 0, 5.7], d: [2.2, 0, 5.8] };
  const shrinkTo = (T, steps, base) => { let s = base; for (const [t0, k] of steps) s *= 1 - (1 - k) * clamp(spring(T, t0)); return s; };
  function update(T) {
    const q = {};
    // townsfolk
    const toCrowd = easeInOut(range(T, L[14] - 0.5, L[14] + 0.6));
    for (const k of ['a', 'b', 'c', 'd']) {
      const p = new THREE.Vector3(...HOME[k]).lerp(new THREE.Vector3(...CROWD[k]), toCrowd);
      const yawC = Math.atan2(DRAIN[0] - p.x, DRAIN[2] - p.z);
      let pose = T > L[9] && T < L[10] ? GRIN : {}, yaw = Math.PI;
      if (toCrowd > 0.5) { yaw = T > L[16] ? Math.PI : yawC; pose = T > L[16] ? (T > L[20] - 0.2 ? CHEER(T + k.charCodeAt(0)) : {}) : LOOKDOWN; }
      if (k === 'a' && T > T_A - 0.4 && T < T_A + 0.9) pose = MOAN(T);
      q[k] = { p, yaw, pose, s: k === 'a' ? shrinkTo(T, [[T_A, 0.75]], 1) : people[k].baseS };
    }
    // baker + nana
    q.baker = { p: new THREE.Vector3(-1.9, 0, 2.2), yaw: Math.PI, pose: T > T_B - 0.6 && T < T_BD + 0.5 ? MOAN(T) : T > L[20] - 0.2 ? CHEER(T) : {}, s: shrinkTo(T, [[T_BD, 0.45]], 1) };
    q.nana = { p: new THREE.Vector3(2.2, 0, 2.5), yaw: Math.PI - 0.3, pose: T > T_N - 0.6 && T < T_ND + 0.5 ? MOAN(T + 1) : T > L[20] - 0.2 ? CHEER(T + 2) : {}, s: shrinkTo(T, [[T_ND, 0.45]], 0.92) };
    // mayor
    {
      const s = shrinkTo(T, [[T_M1, 0.82], [T_M2, 0.8], [T_M3, 0.78], [T_SH, 0.55], [T_SH + 0.9, 0.6], [T_SH + 1.8, 0.55], [T_SMELL, 0.5]], 1);
      let p = new THREE.Vector3(1.6, 0, 6.6), yaw = Math.PI, pose = T > L[10] - 0.2 && T < L[12] ? { ...MOAN(T), ...(T < L[11] ? STOMP(T) : {}) } : {}, roll = 0, vis = true;
      if (T > T_TRIP) {
        const k = easeIn(range(T, T_TRIP, T_ROLL)); p.lerp(new THREE.Vector3(DRAIN[0], 0, DRAIN[2]), k); roll = k * Math.PI * 6; p.y = 0.06 * Math.abs(Math.sin(k * Math.PI * 3));
        if (T > T_ROLL) { p.y = -0.6 * range(T, T_ROLL, T_ROLL + 0.25); vis = T < T_ROLL + 0.25; }
      }
      if (T > T_OUT) { const k = spring(T, T_OUT); p.set(1.25, -0.25 + 0.25 * clamp(k * 1.1), 3.55); vis = true; roll = 0; yaw = Math.PI; pose = T > L[17] - 0.1 && T < L[18] ? CHEER(T) : T > T_SMELL ? FACEPALM : {}; }
      q.mayor = { p, yaw, pose, s, roll, vis };
    }
    // Kit
    {
      let p = new THREE.Vector3(0, 0, 0.2), yaw = Math.PI, pose = T > L[2] + 2.5 && T < L[3] ? { neck: [0.2, 0, 0] } : {};
      if (T > L[15] - 0.15) { p.set(DRAIN[0] - 0.05, 0, DRAIN[2] + 0.62); }
      if (T > T_KNEEL && T < L[17] + 0.3) { const reach = easeInOut(range(T, T_KNEEL, T_KNEEL + 0.6)), pull = easeInOut(range(T, T_OUT - 0.3, T_OUT + 0.2)); pose = KNEEL(reach, pull); p.y = -0.38 * 0.62 * easeInOut(range(T, T_KNEEL, T_KNEEL + 0.4)); }
      if (T > L[19] - 0.2) pose = FACEPALM;
      if (T > L[20] - 0.2) pose = CHEER(T);
      q.milo = { p, yaw, pose, s: 0.62 };
    }
    for (const k in people) {
      const h = people[k], o = q[k];
      h.root.position.copy(o.p); h.root.rotation.set(o.roll || 0, o.yaw, 0); h.root.scale.setScalar(o.s); h.root.visible = o.vis !== false;
      h.setPose({ ...STAND, ...o.pose }); h.setMouth(0);
    }
    for (const [k, who] of [['baker', 'guard'], ['nana', 'nana'], ['mayor', 'mayor'], ['milo', 'milo']]) people[k].setMouth(Math.min(1, env(who, T) * 0.9));
    // complaint bubbles
    scene.updateMatrixWorld(true);
    for (const [k, t0, t1] of [['a', T_A - 0.45, T_A + 0.9], ['baker', T_B - 0.5, T_BD + 0.3], ['nana', T_N - 0.5, T_ND + 0.3], ['mayor', T_M1 - 0.3, L[12] + 0.3]]) {
      const b = bub[k], hd = people[k].j.head.getWorldPosition(new THREE.Vector3()), on = T > t0 && T < t1, sc = q[k].s;
      const bs = (k === 'baker' || k === 'nana' ? 0.42 : 0.62) * Math.max(0.45, sc); b.visible = on; b.position.set(hd.x, hd.y + (k === 'baker' || k === 'nana' ? 0.5 : 0.62), hd.z - 0.15); b.scale.setScalar(Math.max(0.001, clamp(spring(T, t0)) * bs));
    }
    const poofs = [T_A, T_BD, T_ND, T_M1, T_M2, T_M3];
    let last = -1e9, who = 'a'; for (const t0 of poofs) if (T >= t0 && t0 > last) { last = t0; }
    who = last === T_A ? 'a' : last === T_BD ? 'baker' : last === T_ND ? 'nana' : 'mayor';
    const pp = people[who].root.position; poof.position.set(pp.x, pp.y + 0.8 * q[who].s, pp.z - 0.1); poof.scale.setScalar(Math.max(0.3, q[who].s)); poof.update(T - last);
    splash.position.set(DRAIN[0], 0.05, DRAIN[2]); splash.update(T > T_OUT ? T - T_OUT : T - T_ROLL);
    stink.position.set(1.25, 0.25, 3.5); stink.update(-1);
    confetti.position.set(1.0, 1.6, 3.5); confetti.update(T - (L[20] - 0.2));
  }
  for (const k in people) people[k].baseS = people[k].root.scale.x;
  return { scene, update, people };
}

// ---------------------------------------------------------------- shots
const at = (S, k, dy = 0) => { S.scene.updateMatrixWorld(true); const v = S.people[k].j.head.getWorldPosition(new THREE.Vector3()); v.y += dy; return v; };
function shot(fov, fn) { return ({ makeStage }) => { const S = makeSet(makeStage), c = cam(fov); return { scene: S.scene, camera: c, update(t, T) { S.update(T); const [p, l, o] = fn(t, T, S); place(c, p, l); return { bloom: 0.3, ...(o || {}) }; } }; }; }
const front = (k, d, dy = 0, side = 0, lookDy = 0, fov = 40) => shot(fov, (t, T, S) => { const h = at(S, k); return [[h.x + side, h.y + dy, h.z - d + t * 0.06], [h.x, h.y + lookDy, h.z]]; });

const SHOTS_DEF = [
  [0, shot(50, (t) => [[0.2, 1.3, -3.4 + t * 0.15], [0.0, 1.7, 3.0]])],                                   // hook: sign + Kit + a shrinks
  [L[1] - 0.1, shot(60, (t) => [[-1 + t * 0.4, 1.1, -4.2], [0.2, 1.4, 5]])],                               // everybody a little small
  [L[2] - 0.1, front('milo', 2.2, 0.05, -0.3, -0.1)],                                                     // I'm Kit
  [L[3] - 0.1, front('baker', 3.4, 0.0, 0.5, 0.2)],                                                       // baker grumbles
  [T_BD - 0.25, shot(50, (t, T, S) => [[-1.4, 1.0, -1.4], [-1.9, 0.7, 2.2]])],                            // down he went
  [L[6] - 0.1, front('nana', 3.4, 0.0, -0.5, 0.2)],                                                       // Nana sighs
  [T_ND - 0.25, shot(50, (t) => [[1.9 - t * 0.1, 1.1, -1.2], [2.5, 0.7, 2.6]])],                          // down she went + stairs
  [L[9] - 0.1, shot(58, (t) => [[1.5 - t * 0.3, 1.3, -3.6], [0.2, 1.1, 4]])],                             // smile through teeth
  [L[9] + 3.0, shot(46, (t) => [[0.7, 0.95, -2.4 + t * 0.1], [0.0, 0.85, 2.0]])],
  [L[10] - 0.1, front('mayor', 4.0, -0.2, 0.6, 0.25)],                                                    // mayor moans
  [L[11] + 2.6, shot(46, (t, T, S) => { const h = at(S, 'mayor'); return [[h.x - 0.6, 1.4, h.z - 3.6], [h.x, h.y - 0.2, h.z]]; })],
  [L[12] - 0.1, shot(46, (t, T, S) => { const h = at(S, 'mayor'), k = easeInOut(range(T, L[12], L[13])); return [[h.x + 0.3, h.y + lerp(0.3, 0.15, k), h.z - lerp(3.2, 1.0, k)], [h.x, h.y * lerp(0.85, 0.7, k), h.z]]; })],
  [L[13] - 0.1, shot(50, (t) => [[1.0, 0.45, 2.6], [1.55, 0.1, 5.0]])],                                    // rolls into the drain
  [L[14] - 0.1, shot(54, (t) => [[1.5, 2.7 - t * 0.1, 1.6], [1.5, 0.3, 4.4]])],                           // crowd at the grate
  [L[15] - 0.15, front('milo', 2.0, 0.1, 0.2, -0.05)],                                                    // but mine could
  [L[16] - 0.1, shot(50, (t) => [[3.4, 0.75, 3.7], [1.5, 0.35, 4.3]])],                                     // reaches in
  [L[17] - 0.1, shot(40, (t, T, S) => { const h = at(S, 'mayor'); return [[h.x + 0.1, h.y + 0.05, h.z - 1.0 + t * 0.03], [h.x, h.y - 0.02, h.z]]; })],  // tiny mayor thanks
  [L[19] - 0.15, shot(48, (t) => [[1.25, 0.6, 2.3], [1.3, 0.38, 4.0]])],                                    // oh no
  [L[20] - 0.1, shot(54, (t) => [[1.3, 1.3, -0.4 - t * 0.12], [1.1, 1.0, 4.4]])],                          // CTA
];
export const SHOTS = SHOTS_DEF.map(([start, build], i) => ({ start, end: i + 1 < SHOTS_DEF.length ? SHOTS_DEF[i + 1][0] : TOTAL, build }));
