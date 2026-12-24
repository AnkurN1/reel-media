// TINY TOWN EP 1 (3D): giant kitten Mochi sits on the tiny town hall; kid Bo rolls a ball of yarn; Mochi pounces off;
// twist: the yarn was Nana's scarf, and Mochi now sits on the bakery. Original characters.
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
const FPS = 30;
const env = (who, T) => { const a = ENV[who]; if (!a) return 0; const f = Math.floor(T * FPS); return a[Math.max(0, Math.min(a.length - 1, f))] || 0; };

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
  for (const [x, z, s] of [[5.5, 9, 1], [-5.5, 8.5, 0.9], [13, 8, 1.1], [-17, 8, 1], [21, 20, 1.2], [-22, 20, 1.2]]) { const t = tree(s); t.position.set(x, 0, z); scene.add(t); }
  for (const x of [-3, 3]) { const lp = lampPost(); lp.position.set(x, 0, 5); scene.add(lp); }
  const lawn = mesh(new THREE.CircleGeometry(3.2, 40), MM.grass, [0, 0.01, 4], [-Math.PI / 2, 0, 0]); lawn.receiveShadow = true; scene.add(lawn);
}

// ---------------------------------------------------------------- Mochi, the giant kitten (sitting; origin at the base)
function makeMochi() {
  const MM = mats(), g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(3.4, 48, 32), MM.fur, [0, 3.6, 0], [0, 0, 0], [1, 1.12, 0.92]); g.add(body);
  g.add(mesh(new THREE.SphereGeometry(2.3, 40, 24), MM.furLight, [0, 3.4, -1.6], [0, 0, 0], [0.9, 1.2, 0.6]));
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.SphereGeometry(1.0, 24, 16), MM.furLight, [s * 1.3, 0.75, -2.4], [0, 0, 0], [0.9, 0.7, 1.3]));
    g.add(mesh(new THREE.SphereGeometry(1.6, 24, 16), MM.fur, [s * 2.4, 1.6, 0.4], [0, 0, 0], [0.8, 0.9, 1.3]));
  }
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[3.0, 1.0, 1.5], [5.2, 1.6, 0.5], [6.0, 4.2, -0.4], [5.0, 6.2, -0.8]].map(p => new THREE.Vector3(...p))), 40, 0.55, 14), MM.fur); g.add(tail);
  const head = new THREE.Group(); head.position.set(0, 8.2, -0.4); g.add(head);
  head.add(mesh(new THREE.SphereGeometry(2.9, 48, 32), MM.fur, [0, 0, 0], [0, 0, 0], [1.12, 0.95, 0.95]));
  head.add(mesh(new THREE.SphereGeometry(1.0, 24, 16), MM.furLight, [-0.75, -0.9, -2.35], [0, 0, 0], [1, 0.75, 0.7]));
  head.add(mesh(new THREE.SphereGeometry(1.0, 24, 16), MM.furLight, [0.75, -0.9, -2.35], [0, 0, 0], [1, 0.75, 0.7]));
  head.add(mesh(new THREE.SphereGeometry(0.32, 16, 12), MM.pink, [0, -0.45, -2.8], [0, 0, 0], [1.3, 0.8, 0.8]));
  const mouth = mesh(new THREE.SphereGeometry(0.45, 16, 12), new THREE.MeshStandardMaterial({ color: 0x7a1f2e, roughness: 0.8 }), [0, -1.45, -2.45], [0, 0, 0], [1, 0.1, 0.5]); head.add(mouth);
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(1.1, 2.2, 4), MM.fur, [s * 1.9, 2.4, 0.1], [0, Math.PI / 4, s * -0.35]); head.add(ear);
    head.add(mesh(new THREE.ConeGeometry(0.6, 1.4, 4), MM.pink, [s * 1.85, 2.25, -0.35], [0, Math.PI / 4, s * -0.35]));
    for (const k of [-1, 0, 1]) head.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 6), MM.whisker, [s * 2.1, -0.75 + k * 0.28, -2.4], [0, 0, Math.PI / 2 + s * k * 0.15]));
  }
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 1.05, 0.35, -2.25); head.add(e);
    e.add(mesh(new THREE.SphereGeometry(0.72, 32, 24), MM.eyeW, [0, 0, 0], [1, 1.1, 0.55]));
    const iris = mesh(new THREE.SphereGeometry(0.55, 32, 24), MM.eyeG, [0, 0, -0.18], [1, 1.1, 0.4]); e.add(iris);
    const pup = mesh(new THREE.SphereGeometry(0.33, 24, 16), MM.pupil, [0, 0, -0.33], [0.55, 1.05, 0.3]); e.add(pup);
    e.add(mesh(new THREE.SphereGeometry(0.12, 12, 8), MM.eyeW, [-0.18, 0.25, -0.42]));
    const lid = mesh(new THREE.SphereGeometry(0.76, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), MM.fur, [0, 0, 0], [0, 0, 0], [1, 1.12, 0.6]); e.add(lid);
    eyes.push({ e, pup, lid });
  }
  shadow(g);
  return {
    g, head,
    setEyes(open, dilate = 0) {   // open 0..1
      for (const { pup, lid } of eyes) { lid.rotation.x = -Math.PI / 2 + open * (Math.PI / 2 + 0.9); lid.visible = open < 0.98; pup.scale.set(0.55 + dilate * 0.5, 1.05, 0.3); }
    },
    setMouth(v) { mouth.scale.set(1, 0.1 + v * 0.8, 0.5); },
  };
}
// yarn ball with a trailing thread
function makeYarn() {
  const MM = mats(), g = new THREE.Group();
  const ball = new THREE.Group(); g.add(ball);
  ball.add(mesh(new THREE.SphereGeometry(0.16, 24, 16), MM.yarn));
  for (let i = 0; i < 6; i++) ball.add(mesh(new THREE.TorusGeometry(0.162, 0.012, 6, 32), MM.yarn, [0, 0, 0], [i * 0.5, i * 0.9, 0]));
  return { g: shadow(g), ball };
}

// ---------------------------------------------------------------- people
const MAYOR = () => { const h = makeHuman('greek', { cloth: 0x2f4f8a, hair: 0x5a4030, limbSkin: false, belt: 0xe0b040 }); const hat = new THREE.Group(); hat.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 24), mats().hat, [0, 0.29, 0])); hat.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.015, 24), mats().hat, [0, 0.19, 0])); hat.add(mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.03, 24), mats().gold, [0, 0.215, 0])); h.j.head.add(shadow(hat)); return h; };
const NANA = () => { const h = makeHuman('greek', { cloth: 0x8a5fc0, hair: 0xd8d4cc, skin: 0xf0c6a0, limbSkin: false, belt: 0xd8d4cc, noBeard: true }); h.j.head.add(shadow(mesh(new THREE.SphereGeometry(0.06, 20, 14), h.root.getObjectByProperty('isMesh', true) && (() => { const m = mats().M.hair.clone(); m.color.set(0xd8d4cc); return m; })(), [0, 0.2, -0.07]))); return h; };
const BO = () => { const h = makeHuman('greek', { cloth: 0x2fae6a, hair: 0x3a2a20, limbSkin: true, belt: 0xf0a020, skin: 0xe8b48a, noBeard: true }); const cap = new THREE.Group(); cap.add(mesh(new THREE.SphereGeometry(0.108, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats().cap, [0, 0.13, -0.005], [-0.25, 0, 0], [0.95, 1, 1.05])); cap.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.01, 20, 1, false, 0, Math.PI), mats().cap, [0, 0.13, 0.08], [-0.15, Math.PI / 2, 0], [1, 1, 1.3])); h.j.head.add(shadow(cap)); h.root.scale.setScalar(0.7); return h; };
const idle = (t, k = 1) => Math.sin(t * 1.6) * 0.012 * k;
const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
function stand(h, t, extra = {}) { const p = { ...STAND, ...extra }; p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0]; h.setPose(p); }
const SHOCK = { lSh: [-0.5, 0, 0.7], rSh: [-0.5, 0, -0.7], lEl: [-1.7, 0, 0], rEl: [-1.7, 0, 0], chest: [-0.1, 0, 0] };
const CHEER = (t) => ({ lSh: [-2.7, 0, 0.35 + Math.sin(t * 8) * 0.15], rSh: [-2.7, 0, -0.35 - Math.sin(t * 8) * 0.15], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0], chest: [-0.12, 0, 0] });
const HANDS_FACE = { lSh: [-1.2, 0, 0.5], rSh: [-1.2, 0, -0.5], lEl: [-2.2, 0.3, 0], rEl: [-2.2, -0.3, 0], neck: [0.2, 0, 0] };
const LOOK_UP = { neck: [-0.2, 0, 0], head: [-0.12, 0, 0] };
function blink(h, t, seed = 0) { const ph = ((t + seed * 1.7) % 3.3), b = ph < 0.12 ? 1 - Math.abs(ph - 0.06) / 0.06 : 0; for (const s of [-1, 1]) { const lid = h.parts['lid' + s]; if (lid) lid.rotation.x = Math.max(lid.rotation.x, 0.25 + b * 1.45); } }
const talk = (h, who, T, extra = 0) => h.setMouth(Math.min(1, env(who, T) * 0.9 + extra));

// ---------------------------------------------------------------- the shared set: town + people + Mochi (state driven by global time T)
const P_MAYOR = [1.0, 0, 2.6], P_NANA = [-0.3, 0, 3.0], P_BO = [-1.4, 0, 2.2];
const ALERT = L[6] - 0.4, POUNCE_A = L[7] + 0.2, POUNCE_B = L[7] + 1.5, LAND2 = L[11] - 0.1;
const ROLL_A = L[5] - 0.1, ROLL_B = L[5] + 3.4;
function makeSet(makeStage) {
  const scene = makeStage({ shadowSize: 18, sunDir: [-10, 16, -8], sun: 2.6 });
  scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  makeTown(scene);
  const mochi = makeMochi(); scene.add(mochi.g);
  const mayor = MAYOR(), nana = NANA(), bo = BO();
  for (const [h, p, ry] of [[mayor, P_MAYOR, -0.35], [nana, P_NANA, 0.1], [bo, P_BO, 0.45]]) { h.root.position.set(...p); h.root.rotation.y = ry; scene.add(h.root); }
  const yarn = makeYarn(); scene.add(yarn.g);
  const dust = sparks(80, { speed: 4, spread: 1.4, gravity: -3, life: 1.0, color: [0.95, 0.9, 0.8], size: 0.35, seed: 5, dir: new THREE.Vector3(0, 1, 0) }); scene.add(dust);
  const dust2 = sparks(80, { speed: 4, spread: 1.4, gravity: -3, life: 1.0, color: [0.95, 0.9, 0.8], size: 0.35, seed: 6, dir: new THREE.Vector3(0, 1, 0) }); scene.add(dust2);
  dust.position.set(HALL.x, HALL.h + 0.6, HALL.z - 2); dust2.position.set(BAKE.x, BAKE.h + 2.2, BAKE.z - 2);
  function update(T) {
    // Mochi
    const m = mochi;
    if (T < POUNCE_A) {
      const drop = easeIn(range(T, 0, 0.35)), sq = 1 + 0.14 * Math.max(0, 1 - (T - 0.35) / 0.4) * (T > 0.35 ? Math.cos((T - 0.35) * 22) : 0);
      m.g.position.set(HALL.x, HALL.h + 0.5 + (1 - drop) * 10, HALL.z + 0.4); m.g.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); m.g.rotation.set(0, 0, 0);
      const sleepy = T < ALERT ? clamp(1 - range(T, 4.5, 7.5) * 1.0, 0, 1) : 1;
      m.setEyes(T < ALERT ? sleepy * 0.9 : 1, T >= ALERT ? easeOut(range(T, ALERT, ALERT + 0.3)) : 0);
      m.head.rotation.set(T < ALERT ? 0.12 * range(T, 4.5, 7.5) : -0.05, T >= ALERT ? -0.25 * Math.sin((T - ALERT) * 2) : 0, 0);
      m.setMouth(0);
    } else if (T < LAND2) {
      const u = range(T, POUNCE_A, POUNCE_B);
      m.g.position.set(HALL.x + u * 15, HALL.h + 0.5 + Math.sin(u * Math.PI) * 5 - u * (HALL.h + 0.5), HALL.z + 0.4 - u * 6);
      m.g.rotation.set(-0.5 * Math.sin(u * Math.PI), -0.9, 0); m.g.scale.set(1, 1, 1.25);
      m.setEyes(1, 1); m.head.rotation.set(0, 0, 0); m.setMouth(0.6);
    } else {
      const drop = easeIn(range(T, LAND2, LAND2 + 0.35)), sq = 1 + 0.14 * Math.max(0, 1 - (T - LAND2 - 0.35) / 0.4) * (T > LAND2 + 0.35 ? Math.cos((T - LAND2 - 0.35) * 22) : 0);
      m.g.position.set(BAKE.x, BAKE.h + 2.1 + (1 - drop) * 10, BAKE.z + 0.4); m.g.rotation.set(0, 0.35, 0); m.g.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      m.setEyes(T % 4 < 0.15 ? 0.1 : 1, 0.2); m.head.rotation.set(0, 0.2 * Math.sin(T * 0.8), 0.12); m.setMouth(0.15);
    }
    dust.update(T - 0.33); dust2.update(T - LAND2 - 0.33);
    // people
    const freed = T >= POUNCE_A + 0.6 && T < LAND2;
    stand(mayor, T, T >= LAND2 ? HANDS_FACE : freed ? CHEER(T) : T < L[4] ? { ...SHOCK, ...LOOK_UP } : LOOK_UP); talk(mayor, 'mayor', T, freed ? 0.35 : 0); blink(mayor, T, 1);
    stand(nana, T + 1, T >= L[10] - 0.1 && T < L[11] ? { ...SHOCK } : T >= LAND2 ? { ...HANDS_FACE } : {}); talk(nana, 'nana', T); blink(nana, T, 2);
    const holding = T >= L[4] - 0.3 && T < ROLL_A;
    stand(bo, T + 2, holding ? { rSh: [-2.4, 0, -0.3], rEl: [-0.4, 0, 0] } : freed ? CHEER(T) : {}); talk(bo, 'bo', T, freed ? 0.3 : 0); blink(bo, T, 3);
    // yarn
    scene.updateMatrixWorld(true);
    if (holding) { const hand = bo.j.rWr.getWorldPosition(new THREE.Vector3()); yarn.g.position.copy(hand).add(new THREE.Vector3(0, 0.05, 0)); yarn.g.scale.setScalar(0.7); yarn.ball.rotation.set(0, 0, 0); yarn.g.visible = true; }
    else if (T >= ROLL_A && T < POUNCE_B) { const u = range(T, ROLL_A, ROLL_B) + Math.max(0, T - ROLL_B) * 0.3; yarn.g.position.set(P_BO[0] + u * 7.5, 0.16, P_BO[2] - 0.2 + u * 0.6); yarn.g.scale.setScalar(1); yarn.ball.rotation.set(0, 0, -u * 40); yarn.g.visible = true; }
    else yarn.g.visible = false;
  }
  return { scene, update, mochi, mayor, nana, bo, yarn };
}
const headOf = (scene, h) => { scene.updateMatrixWorld(true); return h.j.head.getWorldPosition(new THREE.Vector3()); };
function shotCU(who, dx, dz, punch = 0, fov = 30) {
  return ({ makeStage }) => {
    const S = makeSet(makeStage), c = cam(fov);
    return { scene: S.scene, camera: c, update(t, T) {
      S.update(T); const hd = headOf(S.scene, S[who]);
      const k = 1 - punch * easeOut(range(t, 0, 0.3));
      place(c, [hd.x + dx * k, hd.y + 0.12, hd.z + dz * k], [hd.x, hd.y + 0.02, hd.z]);
      return { dof: { focus: Math.hypot(dx * k, dz * k), aperture: 0.003, maxblur: 0.01 }, bloom: 0.35 };
    } };
  };
}
// ================================================================= SHOTS
function s1({ makeStage }) {   // low wide: Mochi plops onto the town hall
  const S = makeSet(makeStage), c = cam(52);
  return { scene: S.scene, camera: c, update(t, T) { S.update(T); const sh = shake(T, T < 0.9 ? 18 * Math.max(0, 1 - (T - 0.35) / 0.6) * (T > 0.35 ? 1 : 0) : 0.5); place(c, [2.2 + sh[0], 0.7 + sh[1], -5.5], [0.2, 7.5, 14]); return { bloom: 0.35 }; } };
}
function s4({ makeStage }) {   // Mochi's sleepy face
  const S = makeSet(makeStage), c = cam(34);
  return { scene: S.scene, camera: c, update(t, T) { S.update(T); S.scene.updateMatrixWorld(true); const hd = S.mochi.head.getWorldPosition(new THREE.Vector3()); place(c, [hd.x + 1.5, hd.y - 1.2, hd.z - 13 + t * 0.6], [hd.x, hd.y - 0.3, hd.z]); return { bloom: 0.3 }; } };
}
function s7({ makeStage }) {   // ground-level: the yarn rolls across the cobbles
  const S = makeSet(makeStage), c = cam(40);
  return { scene: S.scene, camera: c, update(t, T) { S.update(T); const p = S.yarn.g.position; place(c, [p.x - 0.4, 0.35, p.z - 2.0], [p.x + 0.6, 0.6, p.z + 6]); return { dof: { focus: 2.1, aperture: 0.004, maxblur: 0.012 }, bloom: 0.3 }; } };
}
function s8({ makeStage }) {   // Mochi's eyes snap open
  const S = makeSet(makeStage), c = cam(44);
  return { scene: S.scene, camera: c, update(t, T) { S.update(T); S.scene.updateMatrixWorld(true); const hd = S.mochi.head.getWorldPosition(new THREE.Vector3()); const k = 1 - 0.25 * easeOut(range(t, 0.2, 0.5)); place(c, [hd.x + 0.5, hd.y, hd.z - 13 * k], [hd.x, hd.y + 0.3, hd.z]); return { bloom: 0.35 }; } };
}
function s9({ makeStage }) {   // wide: the pounce
  const S = makeSet(makeStage), c = cam(62);
  return { scene: S.scene, camera: c, update(t, T) { S.update(T); const sh = shake(T, 3); place(c, [-2 + sh[0], 1.6 + sh[1], -15 + t * 0.4], [6, 6.5, 10]); return { bloom: 0.35 }; } };
}
function s13({ makeStage }) {   // the bakery
  const S = makeSet(makeStage), c = cam(54);
  return { scene: S.scene, camera: c, update(t, T) { S.update(T); const sh = shake(T, T > LAND2 + 0.3 && T < LAND2 + 0.9 ? 14 * (1 - (T - LAND2 - 0.3) / 0.6) : 0.6); const u = easeInOut(range(t, 0, 1.4)); place(c, [lerp(1.5, -1.5, u) + sh[0], 1.6 + sh[1], lerp(-7.5, -13, u) + t * 0.12], [lerp(0, -6.5, u), lerp(6, 7.5, u), 12]); return { bloom: 0.35 }; } };
}
const T0 = [0, 2.7, 4.6, 6.8, 9.1, 10.8, 12.1, 14.3, 15.9, 18.4, 21.0, 22.6, 23.8, TOTAL];
const FN = [s1, shotCU('mayor', -0.7, 1.45, 0.15), shotCU('nana', 0.55, 1.5), s4, shotCU('mayor', -0.5, 1.25, 0.2), shotCU('bo', 0.4, 1.3, 0, 34), s7, s8, s9, shotCU('nana', 0.5, 1.4), shotCU('bo', 0.35, 1.2, 0, 34), shotCU('nana', 0.3, 1.6, 0.35), s13];
export const SHOTS = FN.map((build, i) => ({ start: T0[i], end: T0[i + 1], build }));
