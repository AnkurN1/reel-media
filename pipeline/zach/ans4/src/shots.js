// PUZZLE ANSWER REEL 28 Dec: snail on a 10 m wall (answer day 8), top 3 commenters from the owner's screenshot, 'many more got it right' (never an exact count).
import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks } from './props.js';
import { fabricTexture, rng } from './textures.js';
import { lerp, easeOut, easeIn, easeInOut, range, clamp, cam, place, shake } from './anim.js';
import { L, TOTAL, CAPS } from './voenv.js';
import { AV } from './avatars.js';

export const DATA = {
  question: ['10 m WALL', 'DAY: UP 3 m', 'NIGHT: DOWN 2 m', 'TOP ON DAY ?'],
  wrong: '10', answer: '8',
  winners: [   // 1st, 2nd, 3rd (comment order, oldest first) from the owner's screenshot 28 Dec 09:04
    { user: '@rocca_fel', when: 'answered "day 8"', av: 0 },
    { user: '@n8deweyst1nson', when: 'answered "8"', av: 1 },
    { user: '@rizzzaaannn', when: 'answered "8"', av: 2 },
  ],
};
export const DURATION = TOTAL;
export const CAPTIONS = CAPS;
export const FADES = [];

// ---------------------------------------------------------------- helpers
const canvasTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), cv); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); return m; };
const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const pop = (t, t0, d = 0.35) => { const u = clamp((t - t0) / d); if (u <= 0) return 0; const x = u - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; };
function card(w, h, draw, emissive = 0) {
  const tex = canvasTex(Math.round(w * 400), Math.round(h * 400), draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, transparent: true, emissive: emissive ? 0xffffff : 0x000000, emissiveMap: emissive ? tex : null, emissiveIntensity: emissive }));
  m.rotation.y = Math.PI; return m;   // face -z (the camera side)
}
const roundRect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

// ---------------------------------------------------------------- set
let MM;
function mats() {
  if (MM) return MM;
  const fab = fabricTexture(5);
  MM = {
    grass: new THREE.MeshStandardMaterial({ color: 0x6fb54f, roughness: 1, bumpMap: fab, bumpScale: 3 }),
    wool: new THREE.MeshStandardMaterial({ color: 0xf0ece2, roughness: 1, bumpMap: fab, bumpScale: 6 }),
    black: new THREE.MeshStandardMaterial({ color: 0x1d1a18, roughness: 0.7 }),
    wood: new THREE.MeshStandardMaterial({ color: 0xa8743a, roughness: 0.85 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.9 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x4f9a3d, roughness: 0.9, bumpMap: fab, bumpScale: 4 }),
    gold: new THREE.MeshPhysicalMaterial({ color: 0xf0c040, metalness: 1, roughness: 0.25, clearcoat: 0.6 }),
    silver: new THREE.MeshPhysicalMaterial({ color: 0xd0d4dc, metalness: 1, roughness: 0.25, clearcoat: 0.6 }),
    bronze: new THREE.MeshPhysicalMaterial({ color: 0xc8804a, metalness: 1, roughness: 0.3, clearcoat: 0.6 }),
    straw: new THREE.MeshStandardMaterial({ color: 0xe8c870, roughness: 0.9, bumpMap: fab, bumpScale: 3 }),
    henW: new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.95, bumpMap: fab, bumpScale: 3 }),
    henB: new THREE.MeshStandardMaterial({ color: 0xb8683a, roughness: 0.95, bumpMap: fab, bumpScale: 3 }),
    comb: new THREE.MeshStandardMaterial({ color: 0xd8282e, roughness: 0.5 }),
    beak: new THREE.MeshStandardMaterial({ color: 0xf0a020, roughness: 0.5 }),
    egg: new THREE.MeshStandardMaterial({ color: 0xf3dcb8, roughness: 0.4, emissive: 0x332211, emissiveIntensity: 0.2 }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x2f7fb0, roughness: 0.15, clearcoat: 1, emissive: 0x0a2a44, emissiveIntensity: 0.4 }),
    pad: new THREE.MeshStandardMaterial({ color: 0x3fae4a, roughness: 0.6, side: THREE.DoubleSide, emissive: 0x0b3010, emissiveIntensity: 0.3 }),
    pad2: new THREE.MeshStandardMaterial({ color: 0x58c45a, roughness: 0.6, side: THREE.DoubleSide, emissive: 0x0b3010, emissiveIntensity: 0.3 }),
    flower: new THREE.MeshStandardMaterial({ color: 0xf6a0c8, roughness: 0.5, emissive: 0x803050, emissiveIntensity: 0.5 }),
    stone: new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.9 }),
    redX: new THREE.MeshStandardMaterial({ color: 0xe0303a, emissive: 0x801010, emissiveIntensity: 0.6, roughness: 0.4 }),
  };
  return MM;
}
function makeSheep(seed) {
  const M = mats(), g = new THREE.Group(), r = rng(seed);
  for (let i = 0; i < 9; i++) g.add(mesh(new THREE.SphereGeometry(0.22 + r() * 0.06, 16, 12), M.wool, [(r() - 0.5) * 0.5, 0.62 + (r() - 0.5) * 0.18, (r() - 0.5) * 0.3]));
  g.add(mesh(new THREE.SphereGeometry(0.14, 16, 12), M.black, [-0.42, 0.72, 0], [0, 0, 0], [1.2, 1, 0.9]));
  for (const x of [-0.18, 0.18]) for (const z of [-0.12, 0.12]) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.45, 8), M.black, [x, 0.25, z]));
  return shadow(g);
}
let HG;
function makeHen(seed) {
  const M = mats(), g = new THREE.Group(), r = rng(seed);
  if (!HG) HG = { body: new THREE.SphereGeometry(0.22, 16, 12), head: new THREE.SphereGeometry(0.11, 14, 10), comb: new THREE.SphereGeometry(0.045, 8, 6), beak: new THREE.ConeGeometry(0.035, 0.09, 8), eye: new THREE.SphereGeometry(0.018, 6, 6), tail: new THREE.ConeGeometry(0.1, 0.22, 8), leg: new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6) };
  const feather = r() < 0.55 ? M.henW : M.henB;
  g.add(mesh(HG.body, feather, [0, 0.33, 0], [0, 0, 0], [1, 0.9, 1.25]));
  g.add(mesh(HG.head, feather, [0, 0.55, -0.22]));
  for (let k = 0; k < 3; k++) g.add(mesh(HG.comb, M.comb, [0, 0.66 - k * 0.012, -0.27 + k * 0.05]));
  g.add(mesh(HG.comb, M.comb, [0, 0.47, -0.31], [0, 0, 0], [0.7, 1.2, 0.7]));
  g.add(mesh(HG.beak, M.beak, [0, 0.53, -0.35], [-Math.PI / 2, 0, 0]));
  for (const x of [-0.06, 0.06]) g.add(mesh(HG.eye, M.black, [x, 0.58, -0.31]));
  g.add(mesh(HG.tail, feather, [0, 0.5, 0.25], [-0.6, 0, 0]));
  for (const x of [-0.07, 0.07]) g.add(mesh(HG.leg, M.beak, [x, 0.08, 0]));
  return shadow(g);
}
let EG;
function makeEgg() { if (!EG) EG = new THREE.SphereGeometry(0.075, 14, 10); const m = mesh(EG, mats().egg, [0, 0.09, 0], [0, 0, 0], [1, 1.3, 1]); return shadow(m); }
function tree(s = 1) { const M = mats(), g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 2.2 * s, 10), M.trunk, [0, 1.1 * s, 0])); for (const [x, y, z, r] of [[0, 2.9, 0, 1.3], [0.7, 2.5, 0.3, 0.9], [-0.6, 2.6, -0.2, 0.95], [0.1, 3.6, 0.1, 0.9]]) g.add(mesh(new THREE.IcosahedronGeometry(r * s, 2), M.leaf, [x * s, y * s, z * s])); return shadow(g); }
function avatarTex(w) { return canvasTex(512, 512, (g) => { g.drawImage(AV[w.av], 0, 0, 512, 512); }); }
function makeAvatar(w, ring) {   // round profile picture with a metal ring, facing -z
  const g = new THREE.Group();
  const face = mesh(new THREE.CircleGeometry(0.55, 48), new THREE.MeshStandardMaterial({ map: avatarTex(w), roughness: 0.5 }), [0, 0, -0.045], [0, Math.PI, 0]); g.add(face);
  g.add(mesh(new THREE.TorusGeometry(0.58, 0.06, 12, 48), ring));
  g.add(mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.08, 48), new THREE.MeshStandardMaterial({ color: 0x2c2733, roughness: 0.6 }), [0, 0, 0], [Math.PI / 2, 0, 0]));
  return shadow(g);
}
function nameCard(w, place) {
  return card(1.65, 0.525, (g, cv) => {
    roundRect(g, 6, 6, cv.width - 12, cv.height - 12, 60); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#2c2733'; g.stroke();
    g.fillStyle = '#2c2733'; g.font = 'bold 60px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w.user, cv.width / 2, 62, cv.width - 40);
    g.fillStyle = '#6a3fb5'; g.font = 'bold 40px sans-serif'; g.fillText(`${place} PLACE`, cv.width / 2, 124);
    g.fillStyle = '#5a5a66'; g.font = 'bold 34px sans-serif'; g.fillText(w.when, cv.width / 2, 172);
  });
}
function board() {
  return card(3.2, 2.2, (g, cv) => {
    roundRect(g, 8, 8, cv.width - 16, cv.height - 16, 50); g.fillStyle = '#f4ecd8'; g.fill(); g.lineWidth = 16; g.strokeStyle = '#2c2733'; g.stroke();
    g.fillStyle = '#6a3fb5'; g.font = 'bold 96px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText("TODAY'S PUZZLE", cv.width / 2, 120);
    g.fillStyle = '#2c2733'; g.font = 'bold 88px sans-serif'; DATA.question.forEach((q, i) => { g.fillStyle = i < 2 ? '#2c2733' : '#c0392b'; g.fillText(q, cv.width / 2, 290 + i * 140); });
  });
}
function bigText(txt, col, w = 1.4, h = 1.4) { return card(w, h, (g, cv) => { g.font = `bold ${cv.height * 0.8}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = cv.height * 0.06; g.strokeStyle = '#2c2733'; g.lineJoin = 'round'; g.strokeText(txt, cv.width / 2, cv.height * 0.55); g.fillStyle = col; g.fillText(txt, cv.width / 2, cv.height * 0.55); }, 0.25); }

function wallCard() {
  return card(WALL.w, WALL.h, (g, cv) => {
    const W = cv.width, H = cv.height, r = rng(3);
    g.fillStyle = '#b9643f'; g.fillRect(0, 0, W, H);
    const bh = 100, bw = 220;
    for (let row = 0; row * bh < H; row++) for (let x = -(row % 2) * bw / 2; x < W; x += bw) {
      const c = 150 + Math.floor(r() * 50); g.fillStyle = `rgb(${c + 40},${Math.floor(c * 0.52)},${Math.floor(c * 0.34)})`;
      g.fillRect(x + 6, row * bh + 6, bw - 12, bh - 12);
    }
    // measuring ruler on the left edge
    g.fillStyle = '#f7e9b8'; g.fillRect(20, 0, 170, H); g.lineWidth = 8; g.strokeStyle = '#2c2733'; g.strokeRect(20, -10, 170, H + 20);
    g.fillStyle = '#2c2733'; g.textAlign = 'left'; g.textBaseline = 'middle';
    for (let m = 0; m <= 10; m++) { const y = H - MY(m) * 400; g.fillRect(20, y - 5, m % 5 ? 70 : 110, 10); g.font = 'bold 64px sans-serif'; g.fillText(`${m}`, 100, y - (m === 0 ? 40 : 0)); }
  });
}
function makeSnail() {
  const g = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: 0x9fd16a, roughness: 0.5, emissive: 0x203a10, emissiveIntensity: 0.3 });
  const shellM = new THREE.MeshStandardMaterial({ color: 0xe0903a, roughness: 0.45, emissive: 0x402008, emissiveIntensity: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x8a4a1a, roughness: 0.5 });
  g.add(mesh(new THREE.SphereGeometry(0.12, 18, 14), body, [0, 0.05, 0], [0, 0, 0], [1, 3.0, 0.7]));
  g.add(mesh(new THREE.SphereGeometry(0.2, 24, 18), shellM, [0, -0.02, -0.13], [0, 0, 0], [1, 1, 0.75]));
  g.add(mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 32), dark, [0, -0.02, -0.28]));
  g.add(mesh(new THREE.TorusGeometry(0.045, 0.022, 8, 24), dark, [0.01, -0.01, -0.29]));
  for (const x of [-0.06, 0.06]) {
    g.add(mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.18, 8), body, [x, 0.44, -0.02], [0, 0, x * 3]));
    g.add(mesh(new THREE.SphereGeometry(0.045, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }), [x * 1.5, 0.54, -0.04]));
    g.add(mesh(new THREE.SphereGeometry(0.022, 10, 8), mats().black, [x * 1.5, 0.54, -0.083]));
  }
  g.scale.setScalar(1.35);
  return shadow(g);
}
const WALL = { z: 6, w: 3.0, h: 5.2 };
const MY = m => 0.1 + m * 0.5;                        // metres -> world height on the wall
// intro recap: up 3 ("three metres up every day"), down 2 ("two metres back down every night")
const CL0 = L[1] + 2.45, CL1 = L[1] + 3.6, SL0 = L[1] + 4.05, SL1 = L[1] + 5.4, NIGHT_T = L[1] + 3.9;
// explanation: 7 fast day/night cycles (+1 m each), then day 8 climbs 7 -> 10
const C0 = L[4] + 0.35, CD = 0.74, D8 = L[4] + 5.8, D0 = L[4] + 6.1, D1 = L[4] + 8.4;
const WRONG_T = L[2] + 0.2, X_T = L[2] + 1.5, NINE_T = L[3] + 0.75, QBIG_T = L[1] + 6.3;
const cyc = T => { const u = (T - C0) / CD, k = Math.floor(u); return { k, f: u - k }; };
function snailM(T) {
  if (T < L[2]) return T < CL0 ? 0 : T < CL1 ? 3 * easeInOut(range(T, CL0, CL1)) : T < SL0 ? 3 : 3 - 2 * easeInOut(range(T, SL0, SL1));
  if (T < C0) return 0;
  const { k, f } = cyc(T);
  if (k < 7) return f < 0.45 ? k + 3 * easeInOut(f / 0.45) : f < 0.55 ? k + 3 : k + 3 - 2 * easeInOut((f - 0.55) / 0.45);
  if (T < D0) return 7;
  return 7 + 3 * easeInOut(range(T, D0, D1));
}
function dayText(T) {
  if (T < L[2]) return T < NIGHT_T ? ['DAY 1', '#e0a020'] : ['NIGHT 1', '#2a3a7a'];
  if (T < C0) return ['DAY 1', '#e0a020'];
  const { k, f } = cyc(T);
  if (k < 7) return f < 0.5 ? [`DAY ${k + 1}`, '#e0a020'] : [`NIGHT ${k + 1}`, '#2a3a7a'];
  if (T < D8) return ['NIGHT 7', '#2a3a7a'];
  if (T < D1) return ['DAY 8', '#e0a020'];
  return ['DAY 8!', '#2f9f5a'];
}
const isNight = T => dayText(T)[0].startsWith('NIGHT');
const W3 = L[6] + 0.9, W2 = L[7] + 0.85, W1 = L[8] + 1.0, MORE_T = L[9] + 0.15;
const PODIUM = { x: -9, z: 6 };
function buildWorld(makeStage) {
  const scene = makeStage({ shadowSize: 14, sunDir: [-8, 14, -8], sun: 2.6 });
  scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  const M = mats();
  const ground = mesh(new THREE.PlaneGeometry(120, 120), M.grass, [0, 0, 0], [-Math.PI / 2, 0, 0]); ground.receiveShadow = true; scene.add(ground);
  for (const [x, z, s] of [[6, 11, 1.2], [-4, 14, 1.1], [3, 16, 1.0], [-14, 14, 1.2], [-5, 9, 0.9], [9, 6, 1.0], [-16, 4, 1.1]]) { const t = tree(s); t.position.set(x, 0, z); scene.add(t); }
  scene.add(shadow(mesh(new THREE.BoxGeometry(WALL.w, WALL.h, 0.5), new THREE.MeshStandardMaterial({ color: 0x9a4f32, roughness: 0.9 }), [0, WALL.h / 2, WALL.z + 0.27])));
  const wf = wallCard(); wf.position.set(0, WALL.h / 2, WALL.z); scene.add(wf);
  scene.add(shadow(mesh(new THREE.BoxGeometry(WALL.w + 0.2, 0.14, 0.7), M.stone, [0, WALL.h + 0.07, WALL.z + 0.25])));
  scene.add(shadow(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 8), M.wood, [-0.9, WALL.h + 0.6, WALL.z + 0.1])));
  const flag = card(0.8, 0.5, (g, cv) => { g.fillStyle = '#2f9f5a'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#fff'; g.font = 'bold 130px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TOP', cv.width / 2, cv.height / 2); }, 0.3);
  flag.position.set(-0.5, WALL.h + 0.85, WALL.z + 0.05); scene.add(flag);
  const b = board(); b.position.set(3.7, 2.3, 6.6); scene.add(b); scene.add(shadow(mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), M.wood, [3.7, 0.65, 6.65])));
  const snail = makeSnail(); scene.add(snail);
  const plus = bigText('+3 m', '#8cf05a', 1.2, 0.42), minus = bigText('-2 m', '#ff6a6a', 1.2, 0.42), plus1 = bigText('+1 m A DAY', '#8cf05a', 1.4, 0.3);
  scene.add(plus); scene.add(minus); scene.add(plus1);
  const dayCard = card(2.0, 0.52, () => {}); scene.add(dayCard);
  const dayTex = dayCard.material.map; let lastDay = '';
  const drawDay = (txt, col) => { if (txt === lastDay) return; lastDay = txt; const cv = dayTex.image, g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); roundRect(g, 6, 6, cv.width - 12, cv.height - 12, 70); g.fillStyle = col; g.fill(); g.lineWidth = 12; g.strokeStyle = '#2c2733'; g.stroke(); g.fillStyle = '#ffffff'; g.font = `bold ${txt.length > 8 ? 120 : 150}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, cv.width / 2, cv.height * 0.54); dayTex.needsUpdate = true; };
  const moon = glowSprite(0xbfd8ff, 2.2); moon.position.set(1.2, WALL.h + 1.6, WALL.z - 0.3); scene.add(moon);
  const farmer = makeHuman('greek', { cloth: 0x7a5a3a, hair: 0x5a3a22, limbSkin: true, belt: 0x3a2a1a, skin: 0xe8b48a });
  const hat = new THREE.Group(); hat.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.012, 32), M.straw, [0, 0.21, 0])); hat.add(mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.1, 24), M.straw, [0, 0.26, 0])); farmer.j.head.add(shadow(hat));
  farmer.root.position.set(-0.35, 0, 1.2); farmer.root.rotation.y = Math.PI + 0.15; scene.add(farmer.root);
  const wrong = bigText('DAY ' + DATA.wrong + '?', '#ffffff', 1.7, 0.48); wrong.position.set(-0.35, 2.55, 0.8); scene.add(wrong);
  const xmark = new THREE.Group(); for (const a of [0.7, -0.7]) xmark.add(mesh(new THREE.BoxGeometry(1.3, 0.2, 0.1), M.redX, [0, 0, 0], [0, 0, a])); xmark.position.set(-0.35, 2.55, 0.75); scene.add(shadow(xmark));
  const nine = bigText('DAY ' + DATA.answer, '#3ad06a', 1.7, 0.48); nine.position.set(-0.35, 2.55, 0.8); scene.add(nine);
  const qbig = bigText('WHICH DAY ?', '#ffd23a', 2.1, 0.32); qbig.position.set(3.4, 4.0, 6.4); scene.add(qbig);
  const burst2 = sparks(90, { speed: 3, spread: 1.2, gravity: -2, life: 1.2, color: [1, 0.85, 0.3], size: 0.1, seed: 9, dir: new THREE.Vector3(0, 1, -0.5) }); burst2.position.set(-0.35, 2.55, 0.7); scene.add(burst2);
  const burst = sparks(110, { speed: 3, spread: 1.2, gravity: -2, life: 1.3, color: [0.6, 1, 0.6], size: 0.11, seed: 4, dir: new THREE.Vector3(0, 1, -0.5) }); burst.position.set(-0.2, WALL.h + 0.5, WALL.z - 0.3); scene.add(burst);
  // podium
  const pod = new THREE.Group(); pod.position.set(PODIUM.x, 0, PODIUM.z); scene.add(pod);
  const steps = [[0, 1.6, M.gold, '1'], [1.7, 1.1, M.silver, '2'], [-1.7, 0.7, M.bronze, '3']];
  for (const [x, h, mt, n] of steps) { pod.add(shadow(mesh(new THREE.BoxGeometry(1.6, h, 1.4), mt, [x, h / 2, 0]))); const num = bigText(n, '#ffffff', 0.6, 0.6); num.position.set(x, h * 0.55, -0.72); pod.add(num); }
  const rings = [M.gold, M.silver, M.bronze];
  const avatars = DATA.winners.map((w, i) => { const a = makeAvatar(w, rings[i]); pod.add(a); return a; });
  const names = DATA.winners.map((w, i) => { const c = nameCard(w, ['1ST', '2ND', '3RD'][i]); pod.add(c); return c; });
  const crown = new THREE.Group(); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; crown.add(mesh(new THREE.ConeGeometry(0.08, 0.28, 6), M.gold, [Math.cos(a) * 0.3, 0.14, Math.sin(a) * 0.3])); } crown.add(mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 32), M.gold, [0, 0, 0], [Math.PI / 2, 0, 0])); pod.add(shadow(crown));
  const confetti = sparks(160, { speed: 3.5, spread: 1.0, gravity: -1.5, life: 3, color: [1, 0.8, 0.4], size: 0.09, seed: 8, dir: new THREE.Vector3(0, 1, 0) }); confetti.position.set(0, 3.4, 0); pod.add(confetti);
  const glows = [0, 1, 2].map(() => { const s = glowSprite(0xfff0b0, 2.4); s.material.opacity = 0; pod.add(s); return s; });
  const moreCard = card(3.0, 1.0, () => {}); const moreTex = moreCard.material.map; pod.add(moreCard); moreCard.position.set(0, 5.0, -0.3);
  { const cv = moreTex.image, g = cv.getContext('2d'); roundRect(g, 6, 6, cv.width - 12, cv.height - 12, 80); g.fillStyle = '#2f9f5a'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#2c2733'; g.stroke(); g.fillStyle = '#ffffff'; g.font = 'bold 110px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AND MANY MORE', cv.width / 2, cv.height * 0.32); g.fillText('GOT IT RIGHT!', cv.width / 2, cv.height * 0.69); moreTex.needsUpdate = true; }
  function update(T) {
    const cheer = T > NINE_T, point = T > L[1] && T < L[2] - 0.1, scratch = T > X_T && T < NINE_T;
    farmer.setPose({ lSh: [0.05, 0, 0.16], lEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], neck: [cheer ? -0.2 : point ? -0.3 : 0.05, 0, 0],
      rSh: cheer ? [-2.7, 0, -0.3 + Math.sin(T * 8) * 0.2] : scratch ? [-2.2, 0, -0.6] : point ? [-2.5, 0, -0.2] : [0.05, 0, -0.16], rEl: cheer ? [-0.3, 0, 0] : scratch ? [-2.0, 0, 0] : [-0.15, 0, 0], chest: [Math.sin(T * 1.6) * 0.012, 0, 0] });
    farmer.setMouth(0.05);
    const m = snailM(T);
    const climbing = T < L[2] ? (T > CL0 && T < CL1) : (T > C0 && T < D8 ? cyc(T).f < 0.45 : T > D0 && T < D1);
    const sliding = T < L[2] ? (T > SL0 && T < SL1) : (T > C0 && T < D8 && cyc(T).f > 0.55);
    snail.position.set(0.15, MY(m) + 0.25, WALL.z - 0.08);
    snail.rotation.set(0, 0, (climbing ? Math.sin(T * 14) * 0.06 : 0) + (sliding ? 0.25 : 0));
    snail.scale.set(1.35, 1.35 * (1 + (climbing ? Math.sin(T * 14) * 0.06 : 0)), 1.35);
    const intro = T < L[2];
    const kp = intro ? pop(T, CL0 + 0.2) * (T < SL0 - 0.1 ? 1 : 0) : pop(T, D0 + 0.1) * (T < L[5] - 0.1 ? 1 : 0);
    plus.scale.setScalar(Math.max(0.001, kp)); plus.visible = kp > 0.01; plus.position.set(-0.68, MY(m) + 0.45, WALL.z - 0.2);
    const km = pop(T, SL0 + 0.1) * (T < L[1] + 6.2 ? 1 : 0); minus.scale.setScalar(Math.max(0.001, km)); minus.visible = km > 0.01; minus.position.set(-0.68, MY(m) + 0.45, WALL.z - 0.2);
    const k1 = pop(T, C0 + 0.3) * (T < C0 + 7 * CD ? 1 : 0); plus1.scale.setScalar(Math.max(0.001, k1)); plus1.visible = k1 > 0.01; plus1.position.set(0.35, MY(m) + 2.0, WALL.z - 0.5);
    const [dt, dc] = dayText(T); drawDay(dt, dc);
    dayCard.position.set(T > D1 - 0.2 ? -0.1 : 0.35, MY(m) + 1.45, WALL.z - 0.5);
    const kd = (intro ? pop(T, CL0 - 0.3, 0.35) * (T < L[1] + 6.2 ? 1 : 0) : pop(T, C0 - 0.2, 0.35) * (T < L[5] - 0.1 ? 1 : 0)); dayCard.scale.setScalar(Math.max(0.001, kd * (T > D1 - 0.2 ? 0.8 : 1))); dayCard.visible = kd > 0.01;
    const night = isNight(T) && kd > 0.01; moon.material.opacity = night ? 0.9 : 0; moon.visible = night;
    const kq = pop(T, QBIG_T, 0.4) * (T < L[2] - 0.1 ? 1 : 0); qbig.scale.setScalar(Math.max(0.001, kq)); qbig.visible = kq > 0.01; qbig.rotation.z = Math.sin(T * 9) * 0.04;
    const kw = pop(T, WRONG_T) * (T < L[3] - 0.1 ? 1 : 0); wrong.scale.setScalar(Math.max(0.001, kw)); wrong.visible = kw > 0.01;
    const kx = pop(T, X_T) * (T < L[3] - 0.1 ? 1 : 0); xmark.scale.setScalar(Math.max(0.001, kx)); xmark.visible = kx > 0.01;
    const kn = pop(T, NINE_T, 0.45) * (T < L[4] - 0.1 ? 1 : 0); nine.scale.setScalar(Math.max(0.001, kn)); nine.visible = kn > 0.01; nine.rotation.z = Math.sin(T * 7) * 0.03;
    burst2.update(T - NINE_T);
    burst.update(T - D1);
    const tops = [1.6, 1.1, 0.7], xs = [0, 1.7, -1.7], tins = [W1, W2, W3];
    for (let i = 0; i < 3; i++) {
      const k = easeOut(range(T, tins[i], tins[i] + 0.5)), bounce = T > tins[i] + 0.5 ? Math.max(0, 1 - (T - tins[i] - 0.5) / 0.4) * Math.sin((T - tins[i] - 0.5) * 20) * 0.08 : 0;
      avatars[i].position.set(xs[i], tops[i] + 0.75 + (1 - k) * 4 + bounce, 0); avatars[i].visible = k > 0;
      avatars[i].rotation.y = (1 - k) * Math.PI * 2 + Math.sin(T * 1.5 + i) * 0.1;
      const kc = pop(T, tins[i] + 0.4); names[i].scale.setScalar(Math.max(0.001, kc)); names[i].visible = kc > 0.01; names[i].position.set(xs[i], tops[i] + 1.6, -0.4 - i * 0.05);
      glows[i].position.set(xs[i], tops[i] + 0.75, 0.3); glows[i].material.opacity = 0.5 * clamp((T - tins[i]) / 0.3) * Math.max(0.3, 1 - (T - tins[i]) / 2);
    }
    names[0].position.y = tops[0] + 1.95;
    crown.position.set(0, tops[0] + 1.45 + Math.sin(T * 3) * 0.04, 0); crown.visible = T > W1 + 0.4; crown.rotation.y = T;
    confetti.update(T - W1 - 0.2);
    const kmo = pop(T, MORE_T); moreCard.scale.setScalar(Math.max(0.001, kmo)); moreCard.visible = kmo > 0.01;
  }
  return { scene, update, farmer, pod, snailY: T => MY(snailM(T)) };
}

// ---------------------------------------------------------------- shots
function shot(camFn, fov = 44, opt = {}) {
  return ({ makeStage }) => { const W = buildWorld(makeStage), c = cam(fov); return { scene: W.scene, camera: c, update(t, T) { W.update(T); W.farmer.root.visible = !opt.noKid; const [p, l, r] = camFn(t, T, W); place(c, p, l); return r || { bloom: 0.4 }; } }; };
}
const P = PODIUM, WZ = WALL.z;
const KID = (T, amp) => { const s = shake(T, amp); return [[-0.35 + s[0], 1.95 + s[1], -2.7], [-0.35, 1.9, 1.2]]; };
const TRACK = (t, T, W) => { const y = W.snailY(T); return [[0.05, y + 1.0, WZ - 5.0], [0.05, y + 0.7, WZ]]; };
const SHOTS_DEF = [
  [0, shot((t) => [[0.3 - t * 0.05, 2.0, -2.8 + t * 0.2], [0.2, 2.4, 6.0]], 58)],                              // hook: kid + wall + snail + board
  [L[1] - 0.1, shot((t) => [[0.2, 2.9 - t * 0.1, WZ - 7.6 + t * 0.25], [0.0, 2.7, WZ]], 50, { noKid: true })],                 // the wall + ruler
  [L[1] + 2.2, shot(TRACK, 50, { noKid: true })],                                                                                // up 3, down 2
  [L[1] + 6.1, shot((t) => [[3.4, 2.9 - t * 0.05, WZ - 6.0 + t * 0.2], [3.3, 2.8, 6.6]], 50)],                 // board: which day?
  [L[2] - 0.1, shot((t, T) => KID(T, T > X_T && T < X_T + 0.4 ? 10 : 0.6), 54)],                              // DAY 10? + X
  [L[3] - 0.1, shot((t, T) => { const [p, l] = KID(T, T > NINE_T && T < NINE_T + 0.3 ? 4 : 0.4); p[2] -= 0.4 - t * 0.15; return [p, l]; }, 54)], // DAY 8
  [L[4] - 0.1, shot((t, T) => { const y = MY(7 * clamp((T - C0) / (7 * CD)) + 1.2); return [[0.1, y + 1.1, WZ - 6.0], [0.05, y + 0.6, WZ]]; }, 50, { noKid: true })],                                                                                // 7 fast days, +1 m each
  [D8 - 0.1, shot((t) => [[0.3, 3.0 + t * 0.15, WZ - 8.6 + t * 0.2], [0.0, 3.0 + t * 0.12, WZ]], 50, { noKid: true })],          // day 8: the last climb, whole wall
  [D1 - 0.15, shot((t, T) => { const s = shake(T, t < 0.3 ? 3 : 0.3); return [[0.1 + s[0], WALL.h + 0.6 + s[1], WZ - 4.6 + t * 0.1], [-0.1, WALL.h + 0.3, WZ]]; }, 50, { noKid: true })], // TOP! burst
  [L[5] - 0.1, shot((t) => [[P.x + 3.0 - t * 0.5, 3.2, P.z - 9.5], [P.x, 2.4, P.z]], 48)],                    // podium
  [L[6] - 0.1, shot((t) => [[P.x - 2.2, 2.2, P.z - 5.4 + t * 0.15], [P.x - 1.7, 1.65, P.z]], 42)],             // 3rd
  [L[7] - 0.1, shot((t) => [[P.x + 2.2, 2.6, P.z - 5.4 + t * 0.15], [P.x + 1.7, 2.05, P.z]], 42)],             // 2nd
  [L[8] - 0.1, shot((t, T) => { const s = shake(T, T > W1 && T < W1 + 0.5 ? 6 : 0.4); return [[P.x + 0.4 + s[0], 3.0 + s[1], P.z - 5.8 + t * 0.12], [P.x, 2.6, P.z]]; }, 44)], // 1st
  [L[9] - 0.1, shot((t) => [[P.x + 0.3, 3.4, P.z - 10.5 + t * 0.2], [P.x, 3.2, P.z]], 52)],                   // many more
  [L[10] - 0.1, shot((t) => [[lerp(P.x + 6, 1.5, easeInOut(range(t, 0, 4))), 3.4, -6.5], [lerp(P.x, 0.0, easeInOut(range(t, 0, 4))), 2.0, 5]], 58)], // CTA wide
];
export const SHOTS = SHOTS_DEF.map(([start, build], i) => ({ start, end: i + 1 < SHOTS_DEF.length ? SHOTS_DEF[i + 1][0] : TOTAL, build }));
