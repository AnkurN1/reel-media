// PUZZLE ANSWER REEL 29 Dec: clock strikes (answer 11 seconds), top 3 commenters from the owner's screenshot, 'many more got it right' (never an exact count).
import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks } from './props.js';
import { fabricTexture, rng } from './textures.js';
import { lerp, easeOut, easeIn, easeInOut, range, clamp, cam, place, shake } from './anim.js';
import { L, TOTAL, CAPS } from './voenv.js';

export const DATA = {
  wrong: '10', answer: '11',
  winners: [   // 1st, 2nd, 3rd (comment order, oldest first) from the owner's screenshot 29 Dec 19:24
    { user: '@pebbeleon', when: 'answered "11 seconds"', initials: 'P', color: '#c0392b' },
    { user: '@sammysuisso', when: 'answered "11"', initials: 'S', color: '#2f8fd0' },
    { user: '@itsnotmeh.2', when: 'answered "11"', initials: 'I', color: '#6a3fb5' },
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
function avatarTex(w) {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = w.color; g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.font = 'bold 300px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w.initials, 256, 276);
  });
}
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

// ---------------------------------------------------------------- clock + strike board
const S1 = L[1] + 0.35, S6 = L[1] + 2.6;                 // six strikes over "...to strike six o'clock"
const Q12 = L[1] + 3.1;                                    // "How long ... twelve?"
const E1 = L[4], E2 = L[4] + 2.97, E3 = L[4] + 6.38;      // explanation sentences
const WRONG_T = L[2] + 0.2, X_T = L[2] + 1.6, NINE_T = L[3] + 0.9;
const W3 = L[6] + 0.9, W2 = L[7] + 0.85, W1 = L[8] + 1.0, MORE_T = L[9] + 0.15;
const PODIUM = { x: -9, z: 6 };
const TOWER = { x: -2.1, z: 7.2, h: 4.2 };
const BOARD = { x: 1.9, y: 2.3, z: 6.4 };
// strike times (for the bell shake + sfx): intro 6, explanation 6 then 12
const strikesIntro = [0, 1, 2, 3, 4, 5].map(i => S1 + i * (S6 - S1) / 5);
const strikesE1 = [0, 1, 2, 3, 4, 5].map(i => E1 + 0.2 + i * 0.4);
const strikesE3 = Array.from({ length: 12 }, (_, i) => E3 + 0.1 + i * 0.17);
export const STRIKES = [...strikesIntro, ...strikesE1, ...strikesE3];
function boardState(T) {
  // returns { title, sub, n (dots), gaps (how many gap labels lit), total }
  if (T < S1 - 0.1) return { title: "TODAY'S PUZZLE", n: 0, lines: ['A clock takes 5 s', 'to strike 6.', 'To strike 12 = ?'] };
  if (T < Q12) return { title: '6 STRIKES', n: strikesIntro.filter(s => T >= s).length, total: T >= S6 ? '= 5 SECONDS' : '' };
  if (T < L[2]) return { title: '12 STRIKES', n: 0, total: '= ? SECONDS', big: '?' };
  if (T < E1) return { title: "TODAY'S PUZZLE", n: 0, lines: ['A clock takes 5 s', 'to strike 6.', 'To strike 12 = ?'] };
  if (T < E2) return { title: '6 STRIKES', n: strikesE1.filter(s => T >= s).length, gaps: Math.max(0, Math.min(5, Math.floor((T - E1 - 0.6) / 0.4) + 1)), total: T > E1 + 2.4 ? '5 GAPS' : '' };
  if (T < E3) return { title: '5 GAPS = 5 SECONDS', n: 6, gaps: 5, each: true, total: '1 SECOND PER GAP' };
  const n = strikesE3.filter(s => T >= s).length;
  return { title: '12 STRIKES', n, gaps: Math.max(0, n - 1), each: true, total: n >= 12 && T > E3 + 2.0 ? '11 GAPS = 11 SECONDS!' : '', win: n >= 12 && T > E3 + 2.0 };
}
function drawBoard(g, cv, st) {
  const W = cv.width, H = cv.height;
  g.clearRect(0, 0, W, H);
  roundRect(g, 8, 8, W - 16, H - 16, 50); g.fillStyle = '#f4ecd8'; g.fill(); g.lineWidth = 16; g.strokeStyle = '#2c2733'; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#6a3fb5'; g.font = `bold ${st.title.length > 14 ? 92 : 110}px sans-serif`; g.fillText(st.title, W / 2, 130);
  if (st.lines) { g.font = 'bold 96px sans-serif'; st.lines.forEach((q, i) => { g.fillStyle = i < 2 ? '#2c2733' : '#c0392b'; g.fillText(q, W / 2, 330 + i * 150); }); return; }
  if (st.big) { g.fillStyle = '#c0392b'; g.font = 'bold 300px sans-serif'; g.fillText('?', W / 2, 440); }
  const N = st.n, slots = N > 6 || st.title.startsWith('12') ? 12 : 6;
  const x0 = 110, x1 = W - 110, y = 420, step = (x1 - x0) / (slots - 1), r = slots === 12 ? 34 : 52;
  // gap labels
  for (let i = 0; i < (st.gaps || 0); i++) {
    const xa = x0 + i * step, xb = x0 + (i + 1) * step;
    g.strokeStyle = '#2f9f5a'; g.lineWidth = 10; g.beginPath(); g.moveTo(xa + r, y + 110); g.quadraticCurveTo((xa + xb) / 2, y + 160, xb - r, y + 110); g.stroke();
    g.fillStyle = '#2f9f5a'; g.font = `bold ${slots === 12 ? 46 : 66}px sans-serif`; g.fillText(st.each ? '1s' : `${i + 1}`, (xa + xb) / 2, y + 200);
  }
  for (let i = 0; i < N; i++) {
    const x = x0 + i * step;
    g.fillStyle = '#f0b030'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c2733'; g.stroke();
    g.fillStyle = '#2c2733'; g.font = `bold ${slots === 12 ? 40 : 58}px sans-serif`; g.fillText(`${i + 1}`, x, y + 3);
  }
  if (st.total) { g.fillStyle = st.win ? '#2f9f5a' : '#c0392b'; g.font = `bold ${st.total.length > 16 ? 84 : 100}px sans-serif`; g.fillText(st.total, W / 2, H - 120); }
}
function clockFace() {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.lineWidth = 18; g.strokeStyle = '#2c2733'; g.stroke();
    g.fillStyle = '#2c2733'; g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let h = 1; h <= 12; h++) { const a = h / 12 * Math.PI * 2; g.fillText(`${h}`, 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190); }
  });
}
function buildWorld(makeStage) {
  const scene = makeStage({ shadowSize: 14, sunDir: [-8, 14, -8], sun: 2.6 });
  scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  const M = mats();
  const ground = mesh(new THREE.PlaneGeometry(120, 120), M.grass, [0, 0, 0], [-Math.PI / 2, 0, 0]); ground.receiveShadow = true; scene.add(ground);
  for (const [x, z, s] of [[6, 11, 1.2], [-4, 14, 1.1], [3, 16, 1.0], [-14, 14, 1.2], [-5.5, 9, 0.9], [9, 6, 1.0], [-16, 4, 1.1]]) { const t = tree(s); t.position.set(x, 0, z); scene.add(t); }
  // clock tower
  const tw = new THREE.Group(); tw.position.set(TOWER.x, 0, TOWER.z); scene.add(tw);
  const brick = new THREE.MeshStandardMaterial({ color: 0xc07a4a, roughness: 0.9 }), roof = new THREE.MeshStandardMaterial({ color: 0x5a3a7a, roughness: 0.7 });
  tw.add(shadow(mesh(new THREE.BoxGeometry(1.5, TOWER.h, 1.5), brick, [0, TOWER.h / 2, 0])));
  tw.add(shadow(mesh(new THREE.ConeGeometry(1.2, 1.2, 4), roof, [0, TOWER.h + 0.6, 0], [0, Math.PI / 4, 0])));
  const clock = new THREE.Group(); clock.position.set(0, TOWER.h - 0.85, -0.78); tw.add(clock);
  clock.add(mesh(new THREE.CircleGeometry(0.62, 48), new THREE.MeshStandardMaterial({ map: clockFace(), roughness: 0.5, emissive: 0x332a10, emissiveIntensity: 0.25 }), [0, 0, 0], [0, Math.PI, 0]));
  clock.add(shadow(mesh(new THREE.TorusGeometry(0.64, 0.06, 10, 48), M.gold)));
  const hourH = new THREE.Group(), minH = new THREE.Group(); clock.add(hourH); clock.add(minH);
  hourH.add(mesh(new THREE.BoxGeometry(0.07, 0.34, 0.03), M.black, [0, 0.15, -0.03])); minH.add(mesh(new THREE.BoxGeometry(0.045, 0.5, 0.03), M.black, [0, 0.23, -0.05]));
  // bell under an arch below the clock
  const bell = new THREE.Group(); bell.position.set(0, TOWER.h - 2.0, -0.8); tw.add(bell);
  bell.add(shadow(mesh(new THREE.CylinderGeometry(0.12, 0.38, 0.5, 24, 1, true), M.gold, [0, -0.25, 0])));
  bell.add(shadow(mesh(new THREE.SphereGeometry(0.13, 16, 12), M.gold, [0, 0.02, 0])));
  const ring = glowSprite(0xfff0b0, 1.8); ring.position.set(0, TOWER.h - 2.2, -1.0); tw.add(ring);
  // strike board
  const bd = card(3.4, 2.4, () => {}); bd.position.set(BOARD.x, BOARD.y, BOARD.z); scene.add(bd);
  scene.add(shadow(mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12), M.wood, [BOARD.x - 1.2, 0.6, BOARD.z + 0.05])));
  scene.add(shadow(mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12), M.wood, [BOARD.x + 1.2, 0.6, BOARD.z + 0.05])));
  const bdTex = bd.material.map; let lastKey = '';
  // kid (straw hat)
  const farmer = makeHuman('greek', { cloth: 0x7a5a3a, hair: 0x5a3a22, limbSkin: true, belt: 0x3a2a1a, skin: 0xe8b48a });
  const hat = new THREE.Group(); hat.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.012, 32), M.straw, [0, 0.21, 0])); hat.add(mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.1, 24), M.straw, [0, 0.26, 0])); farmer.j.head.add(shadow(hat));
  farmer.root.position.set(-0.35, 0, 1.2); farmer.root.rotation.y = Math.PI + 0.15; scene.add(farmer.root);
  const wrong = bigText(DATA.wrong + ' s?', '#ffffff', 1.7, 0.48); wrong.position.set(-0.35, 2.55, 0.8); scene.add(wrong);
  const xmark = new THREE.Group(); for (const a of [0.7, -0.7]) xmark.add(mesh(new THREE.BoxGeometry(1.3, 0.2, 0.1), M.redX, [0, 0, 0], [0, 0, a])); xmark.position.set(-0.35, 2.55, 0.75); scene.add(shadow(xmark));
  const nine = bigText(DATA.answer + ' SECONDS', '#3ad06a', 1.6, 0.28); nine.position.set(-0.35, 2.55, 0.8); scene.add(nine);
  const burst2 = sparks(90, { speed: 3, spread: 1.2, gravity: -2, life: 1.2, color: [1, 0.85, 0.3], size: 0.1, seed: 9, dir: new THREE.Vector3(0, 1, -0.5) }); burst2.position.set(-0.35, 2.55, 0.7); scene.add(burst2);
  const burst = sparks(110, { speed: 3, spread: 1.4, gravity: -2, life: 1.3, color: [0.6, 1, 0.6], size: 0.11, seed: 4, dir: new THREE.Vector3(0, 1, -0.5) }); burst.position.set(BOARD.x, BOARD.y + 1.0, BOARD.z - 0.3); scene.add(burst);
  const WIN_T = E3 + 2.0;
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
    // clock hands: 6 o'clock for the first half, sweep to 12 for the last part of the explanation
    const toTwelve = easeInOut(range(T, E3 - 0.6, E3));
    hourH.rotation.z = -Math.PI * (1 - toTwelve) * 1 - (T < E3 ? 0 : 0); minH.rotation.z = -toTwelve * Math.PI * 2;
    if (T < E3 - 0.6) hourH.rotation.z = Math.PI;  // hour hand points down (6)
    else hourH.rotation.z = Math.PI * (1 - toTwelve);
    // bell swing + glow on each strike
    let hit = 0; for (const s of STRIKES) { const d = T - s; if (d >= 0 && d < 0.35) hit = Math.max(hit, 1 - d / 0.35); }
    bell.rotation.z = Math.sin(T * 30) * 0.25 * hit; ring.material.opacity = 0.8 * hit; ring.visible = hit > 0.01;
    clock.rotation.z = Math.sin(T * 40) * 0.02 * hit;
    const st = boardState(T), key = JSON.stringify(st);
    if (key !== lastKey) { lastKey = key; drawBoard(bdTex.image.getContext('2d'), bdTex.image, st); bdTex.needsUpdate = true; }
    const kw = pop(T, WRONG_T) * (T < L[3] - 0.1 ? 1 : 0); wrong.scale.setScalar(Math.max(0.001, kw)); wrong.visible = kw > 0.01;
    const kx = pop(T, X_T) * (T < L[3] - 0.1 ? 1 : 0); xmark.scale.setScalar(Math.max(0.001, kx)); xmark.visible = kx > 0.01;
    const kn = pop(T, NINE_T, 0.45) * (T < L[4] - 0.1 ? 1 : 0); nine.scale.setScalar(Math.max(0.001, kn)); nine.visible = kn > 0.01; nine.rotation.z = Math.sin(T * 7) * 0.03;
    burst2.update(T - NINE_T);
    burst.update(T - WIN_T);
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
  return { scene, update, farmer, pod };
}

// ---------------------------------------------------------------- shots
function shot(camFn, fov = 44, opt = {}) {
  return ({ makeStage }) => { const W = buildWorld(makeStage), c = cam(fov); return { scene: W.scene, camera: c, update(t, T) { W.update(T); W.farmer.root.visible = !opt.noKid; const [p, l, r] = camFn(t, T, W); place(c, p, l); return r || { bloom: 0.4 }; } }; };
}
const P = PODIUM, TX = TOWER.x, TZ = TOWER.z, CY = TOWER.h - 1.3, B = BOARD;
const KID = (T, amp) => { const s = shake(T, amp); return [[-0.35 + s[0], 1.95 + s[1], -2.7], [-0.35, 1.9, 1.2]]; };
const BRD = (dx = 0) => (t) => [[B.x + dx - t * 0.04, B.y + 0.15, B.z - 7.0 + t * 0.12], [B.x, B.y + 0.05, B.z]];
const SHOTS_DEF = [
  [0, shot((t) => [[0.0 - t * 0.05, 2.2, -2.8 + t * 0.2], [0.0, 2.5, 6.0]], 58)],                                 // hook: kid + tower + board
  [L[1] - 0.1, shot((t) => [[TX + 0.3, CY + 0.2, TZ - 4.6 + t * 0.15], [TX, CY, TZ]], 48, { noKid: true })],       // tower: clock + bell strike 6
  [S6 + 0.15, shot(BRD(0.2), 50, { noKid: true })],                                                                 // board: 6 strikes = 5 s, 12 = ?
  [L[2] - 0.1, shot((t, T) => KID(T, T > X_T && T < X_T + 0.4 ? 10 : 0.6), 54)],                                   // 10 s? + X
  [L[3] - 0.1, shot((t, T) => { const [p, l] = KID(T, T > NINE_T && T < NINE_T + 0.3 ? 4 : 0.4); p[2] -= 0.4 - t * 0.15; return [p, l]; }, 54)], // 11 SECONDS
  [L[4] - 0.1, shot(BRD(-0.2), 50, { noKid: true })],                                                               // 6 strikes, 5 gaps
  [E3 - 0.7, shot((t) => [[TX - 0.2, CY + 0.3, TZ - 4.2 + t * 0.1], [TX, CY + 0.2, TZ]], 48, { noKid: true })],     // hands to 12
  [E3 + 0.05, shot(BRD(0.15), 50, { noKid: true })],                                                                // 12 strikes, 11 gaps
  [L[5] - 0.1, shot((t) => [[P.x + 3.0 - t * 0.5, 3.2, P.z - 9.5], [P.x, 2.4, P.z]], 48)],                         // podium
  [L[6] - 0.1, shot((t) => [[P.x - 2.2, 2.2, P.z - 5.4 + t * 0.15], [P.x - 1.7, 1.65, P.z]], 42)],                  // 3rd
  [L[7] - 0.1, shot((t) => [[P.x + 2.2, 2.6, P.z - 5.4 + t * 0.15], [P.x + 1.7, 2.05, P.z]], 42)],                  // 2nd
  [L[8] - 0.1, shot((t, T) => { const s = shake(T, T > W1 && T < W1 + 0.5 ? 6 : 0.4); return [[P.x + 0.4 + s[0], 3.0 + s[1], P.z - 5.8 + t * 0.12], [P.x, 2.6, P.z]]; }, 44)], // 1st
  [L[9] - 0.1, shot((t) => [[P.x + 0.3, 3.4, P.z - 10.5 + t * 0.2], [P.x, 3.2, P.z]], 52)],                        // many more
  [L[10] - 0.1, shot((t) => [[lerp(P.x + 6, 0.5, easeInOut(range(t, 0, 4))), 3.4, -6.5], [lerp(P.x, 0.0, easeInOut(range(t, 0, 4))), 2.2, 5]], 58)], // CTA wide
];
export const SHOTS = SHOTS_DEF.map(([start, build], i) => ({ start, end: i + 1 < SHOTS_DEF.length ? SHOTS_DEF[i + 1][0] : TOTAL, build }));
