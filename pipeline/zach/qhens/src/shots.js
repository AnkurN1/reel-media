// PUZZLE QUESTION REEL (08:00): question only, comment CTA, empty podium tease for tonight's 21:00 answer reel.
// (built from the answer-reel world): recap yesterday's question, wrong guess, reveal, then the fastest correct commenters
// on a 3D podium (3rd, 2nd, 1st with avatar + @username + time), "+N more got it right", CTA for tomorrow's puzzle.
// DATA below is made up for the sample; the real run fills it from the comments.
import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks } from './props.js';
import { fabricTexture, rng } from './textures.js';
import { lerp, easeOut, easeIn, easeInOut, range, clamp, cam, place, shake } from './anim.js';
import { L, TOTAL, CAPS } from './voenv.js';

export const DATA = {
  question: ['5 hens lay 5 eggs', 'in 5 days.', '100 hens, 100 eggs:', 'how many days?'],
  wrong: '100', answer: '5',
  winners: [   // empty seats for tonight
    { user: 'YOU?', when: 'be the fastest', color: '#e0a020', initials: '?' },
    { user: 'YOU?', when: 'comment now', color: '#8a8a9a', initials: '?' },
    { user: 'YOU?', when: 'comment now', color: '#b07a4a', initials: '?' },
  ],
  more: 47,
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
    g.fillStyle = w.color; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(256, 205, 92, 0, 7); g.fill(); g.beginPath(); g.ellipse(256, 470, 170, 150, 0, Math.PI, 0); g.fill();
    g.fillStyle = w.color; g.font = 'bold 84px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w.initials, 256, 210);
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
    g.fillStyle = '#2c2733'; g.font = 'bold 66px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w.user, cv.width / 2, 62);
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

const HEN_N = 100, FLOCK_T = L[2] + 1.6, EGG_T = L[1] + 0.9;
const WRONG_T = 1e9, X_T = L[2] + 2.0, RUN_T = 1e9, NINE_T = 1e9, QBIG_T = L[3] + 0.05;
const W3 = L[4] + 3.4, W2 = L[4] + 3.8, W1 = L[4] + 4.2, MORE_T = 1e9;
const PODIUM = { x: -9, z: 6 };
function buildWorld(makeStage) {
  const scene = makeStage({ shadowSize: 14, sunDir: [-8, 14, -8], sun: 2.6 });
  scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  const M = mats();
  const ground = mesh(new THREE.PlaneGeometry(120, 120), M.grass, [0, 0, 0], [-Math.PI / 2, 0, 0]); ground.receiveShadow = true; scene.add(ground);
  for (const [x, z, s] of [[6, 10, 1.2], [-4, 14, 1.1], [3, 16, 1.0], [-14, 14, 1.2], [-3, 9, 0.9], [9, 6, 1.0], [-16, 4, 1.1]]) { const t = tree(s); t.position.set(x, 0, z); scene.add(t); }
  for (let i = 0; i < 10; i++) { const x = -4 + i * 1.2; scene.add(shadow(mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), M.wood, [x, 0.45, 6.5]))); if (i < 9) { scene.add(shadow(mesh(new THREE.BoxGeometry(1.2, 0.08, 0.06), M.wood, [x + 0.6, 0.7, 6.5]))); scene.add(shadow(mesh(new THREE.BoxGeometry(1.2, 0.08, 0.06), M.wood, [x + 0.6, 0.35, 6.5]))); } }
  // question board on a post
  const b = board(); b.position.set(1.4, 2.4, 4.2); scene.add(b); scene.add(shadow(mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), M.wood, [1.4, 0.7, 4.25])));
  // farmer
  const farmer = makeHuman('greek', { cloth: 0x7a5a3a, hair: 0x5a3a22, beard: true, limbSkin: true, belt: 0x3a2a1a, skin: 0xe8b48a });
  const hat = new THREE.Group(); hat.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.012, 32), M.straw, [0, 0.21, 0])); hat.add(mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.1, 24), M.straw, [0, 0.26, 0])); farmer.j.head.add(shadow(hat));
  farmer.root.position.set(-1.6, 0, 2.6); farmer.root.rotation.y = Math.PI - 0.3; scene.add(farmer.root);
  // 5 hens up front + 95 more that drop in for "one hundred hens"
  const r = rng(11), hens = [], eggs = [];
  for (let i = 0; i < HEN_N; i++) {
    const h = makeHen(100 + i); let base;
    if (i < 5) base = [-1.9 + i * 0.75, 0, 2.7];
    else { let ok = false; while (!ok) { base = [-7 + r() * 14, 0, 3.4 + r() * 9]; ok = Math.abs(base[2] - 6.5) > 0.35 && !(base[0] > -4.2 && base[0] < 7 && Math.abs(base[2] - 6.5) < 0.4); } }
    h.position.set(...base); h.rotation.y = (r() - 0.5) * 1.2; scene.add(h);
    hens.push({ h, base, ry: h.rotation.y, tin: i < 5 ? -1 : FLOCK_T + (i - 5) / 95 * 1.6 + r() * 0.15 });
    if (i < 5) { const e = makeEgg(); e.position.set(base[0] + 0.32, 0, base[2] - 0.1); scene.add(e); eggs.push({ e, tin: EGG_T + i * 0.22 }); }
  }
  const qbig = bigText('? DAYS', '#ffd23a', 2.4, 0.62); qbig.position.set(-0.4, 1.7, 1.4); scene.add(qbig);
  const wrong = bigText(DATA.wrong + '?', '#ffffff'); wrong.position.set(0.0, 1.6, 1.5); scene.add(wrong);
  const xmark = new THREE.Group(); for (const a of [0.7, -0.7]) xmark.add(mesh(new THREE.BoxGeometry(1.5, 0.22, 0.12), M.redX, [0, 0, 0], [0, 0, a])); xmark.position.set(0.0, 1.6, 1.45); scene.add(shadow(xmark));
  const nine = bigText(DATA.answer, '#3ad06a', 2.0, 2.0); nine.position.set(0.0, 1.8, 1.6); scene.add(nine);
  const burst = sparks(90, { speed: 3, spread: 1.2, gravity: -2, life: 1.2, color: [1, 0.85, 0.3], size: 0.12, seed: 4, dir: new THREE.Vector3(0, 1, -0.5) }); burst.position.set(0.0, 1.8, 1.4); scene.add(burst);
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
  let lastMore = -1;
  const drawMore = (n) => { if (n === lastMore) return; lastMore = n; const cv = moreTex.image, g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); roundRect(g, 6, 6, cv.width - 12, cv.height - 12, 80); g.fillStyle = '#2f9f5a'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#2c2733'; g.stroke(); g.fillStyle = '#ffffff'; g.font = 'bold 92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`+${n} MORE GOT IT RIGHT`, cv.width / 2, cv.height * 0.42); g.font = 'bold 70px sans-serif'; g.fillText('(but a little later)', cv.width / 2, cv.height * 0.78); moreTex.needsUpdate = true; };
  function update(T) {
    // farmer: scratches head, then cheers
    const cheer = T > NINE_T;
    farmer.setPose({ lSh: [0.05, 0, 0.16], lEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], neck: [cheer ? -0.2 : 0.05, 0, 0],
      rSh: cheer ? [-2.7, 0, -0.3 + Math.sin(T * 8) * 0.2] : T > X_T ? [-2.2, 0, -0.6] : [0.05, 0, -0.16], rEl: cheer ? [-0.3, 0, 0] : T > X_T ? [-2.0, 0, 0] : [-0.25, 0, 0], chest: [Math.sin(T * 1.6) * 0.012, 0, 0] });
    farmer.setMouth(T > X_T && T < L[4] ? 0.35 : 0.05);
    // hens: peck and bob; the extra 95 drop in from the sky
    for (const hn of hens) {
      const { h, base, ry, tin } = hn;
      if (tin >= 0) { const k = clamp((T - tin) / 0.45); h.visible = k > 0; const y = (1 - easeIn(1 - (1 - k))) * 0; h.position.set(base[0], (1 - k) * (1 - k) * 6 + (k >= 1 ? Math.abs(Math.sin((T - tin - 0.45) * 12)) * 0.12 * Math.max(0, 1 - (T - tin - 0.45) / 0.5) : 0), base[2]); }
      const peck = Math.max(0, Math.sin(T * 3.1 + base[0] * 2.3 + base[2])) ** 6;
      h.rotation.set(peck * 0.45, ry + Math.sin(T * 0.8 + base[2]) * 0.2, 0);
    }
    for (const eg of eggs) { const k = pop(T, eg.tin, 0.3); eg.e.scale.set(Math.max(0.001, k), Math.max(0.001, k * 1.3), Math.max(0.001, k)); eg.e.visible = k > 0.01; }
    const kq = pop(T, QBIG_T, 0.4) * (T < L[4] - 0.2 ? 1 : 0); qbig.scale.setScalar(Math.max(0.001, kq)); qbig.visible = kq > 0.01; qbig.rotation.z = Math.sin(T * 9) * 0.04;
    const kw = pop(T, WRONG_T) * (T < RUN_T ? 1 : Math.max(0, 1 - (T - RUN_T) / 0.3)); wrong.scale.setScalar(Math.max(0.001, kw)); wrong.visible = kw > 0.01;
    const kx = pop(T, 1e9) * (T < RUN_T ? 1 : Math.max(0, 1 - (T - RUN_T) / 0.3)); xmark.scale.setScalar(Math.max(0.001, kx)); xmark.visible = kx > 0.01;
    const kn = pop(T, NINE_T, 0.45); nine.scale.setScalar(Math.max(0.001, kn)); nine.visible = kn > 0.01; nine.rotation.y = Math.PI + Math.sin(T * 2) * 0.12;
    burst.update(T - NINE_T);
    // podium reveals: 3rd, 2nd, 1st drop in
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
    const km = pop(T, MORE_T); moreCard.scale.setScalar(Math.max(0.001, km)); moreCard.visible = km > 0.01;
    drawMore(Math.round(DATA.more * clamp((T - MORE_T) / 1.5)));
  }
  return { scene, update, farmer, pod };
}

// ---------------------------------------------------------------- shots
function shot(camFn, fov = 44) {
  return ({ makeStage }) => { const W = buildWorld(makeStage), c = cam(fov); return { scene: W.scene, camera: c, update(t, T) { W.update(T); const [p, l, r] = camFn(t, T); place(c, p, l); return r || { bloom: 0.4 }; } }; };
}
const P = PODIUM;
const QMARK_T = L[3] + 0.1;
const SHOTS_DEF = [
  [0, shot((t) => [[1.0 - t * 0.08, 1.9, -2.8 + t * 0.25], [0.9, 1.6, 3.6]], 58)],                        // hook: board + 5 hens
  [L[1] - 0.1, shot((t) => [[-0.4 + t * 0.1, 1.2, -1.6 + t * 0.15], [-0.4, 0.4, 2.7]], 54)],             // the 5 hens, eggs pop
  [L[2] - 0.1, shot((t) => [[1.4, 2.4, -1.5 + t * 0.15], [1.4, 2.4, 4.2]], 46)],                          // board: 100 hens 100 eggs
  [L[2] + 1.45, shot((t) => [[3.0 - t * 0.2, 4.2 + t * 0.15, -5.2], [0.0, 0.6, 6.5]], 56)],                // 95 hens rain in
  [L[3] - 0.1, shot((t, T) => { const s = shake(T, T < QBIG_T + 0.3 ? 2 : 0.4); return [[-0.4 + s[0], 1.8 + s[1], -3.6 + t * 0.3], [-0.4, 1.5, 2.5]]; }, 50)], // ? DAYS
  [L[4] - 0.1, shot((t) => [[P.x + 0.3, 3.2, P.z - 10.5 + t * 0.2], [P.x, 2.8, P.z]], 50)],              // empty podium
  [L[5] - 0.1, shot((t) => [[lerp(P.x + 6, 2, easeInOut(range(t, 0, 3))), 3.4, -7.5], [lerp(P.x, 0.5, easeInOut(range(t, 0, 3))), 1.6, 5]], 56)], // CTA wide
];
export const SHOTS = SHOTS_DEF.map(([start, build], i) => ({ start, end: i + 1 < SHOTS_DEF.length ? SHOTS_DEF[i + 1][0] : TOTAL, build }));
