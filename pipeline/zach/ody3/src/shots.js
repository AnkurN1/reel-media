// THE ODYSSEY, PART 3 (final): Calypso's island (7 years) -> the gods free him, raft -> home after 20 years, palace full of suitors ->
// Athena disguises him as a beggar -> only the dog Argos knows him -> Penelope's bow test, arrow through 12 axe heads -> reveal,
// suitors flee (kid-safe), family together. "Which adventure next? Follow for Part 1." Homer (public domain), original 3D designs.
import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, bow, arrow } from './props.js';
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
function mats() {
  if (MM) return MM;
  const M = materials();
  const fab = fabricTexture(5);
  const wood = M.wood.clone(); wood.color = new THREE.Color(0xb98a5e);
  const woodDark = M.woodDark.clone(); woodDark.color = new THREE.Color(0x6a4a30);
  MM = {
    M, wood, woodDark,
    sea: new THREE.MeshStandardMaterial({ color: 0x0d4f7c, roughness: 0.22, metalness: 0.0, envMapIntensity: 0.5 }),
    seaStorm: new THREE.MeshStandardMaterial({ color: 0x0b2638, roughness: 0.25, metalness: 0.0, envMapIntensity: 0.3 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xe2c68e, roughness: 0.95, bumpMap: fab, bumpScale: 1.5 }),
    rock: new THREE.MeshStandardMaterial({ color: 0x7a736a, roughness: 0.95, bumpMap: fab, bumpScale: 4, flatShading: true }),
    rockDark: new THREE.MeshStandardMaterial({ color: 0x4a443e, roughness: 1, bumpMap: fab, bumpScale: 4, flatShading: true }),
    sail: null,
    red: new THREE.MeshStandardMaterial({ color: 0xa8322a, roughness: 0.6 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x2a5aa8, roughness: 0.6 }),
    gold: new THREE.MeshPhysicalMaterial({ color: 0xe0b040, metalness: 1, roughness: 0.28, clearcoat: 0.5 }),
    wool: new THREE.MeshStandardMaterial({ color: 0xf0ece2, roughness: 1, bumpMap: fab, bumpScale: 6 }),
    black: new THREE.MeshStandardMaterial({ color: 0x1d1a18, roughness: 0.7 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.4 }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x2b9fd0, roughness: 0.06, metalness: 0.0, clearcoat: 1, transparent: true, opacity: 0.9, emissive: 0x08324a, emissiveIntensity: 0.6 }),
    waterEye: new THREE.MeshBasicMaterial({ color: 0xdff8ff, toneMapped: false }),
    tentacle: new THREE.MeshStandardMaterial({ color: 0x8a3fc0, roughness: 0.45, envMapIntensity: 0.4 }),
    bolt: new THREE.MeshBasicMaterial({ color: 0xe6f2ff, toneMapped: false }),
  };
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = '#efe4cc'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#a8322a'; for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 64, 512);
  g.fillStyle = '#1d1a18'; g.beginPath(); g.arc(256, 256, 84, 0, 7); g.fill();
  g.fillStyle = '#e0b040'; g.beginPath(); g.arc(256, 256, 62, 0, 7); g.fill();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.save(); g.translate(256, 256); g.rotate(a); g.fillRect(70, -8, 40, 16); g.restore(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  MM.sail = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide, bumpMap: fab, bumpScale: 1 });
  return MM;
}
const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); return m; };

// ---------------------------------------------------------------- environment helpers
function setSky(scene, kind) {
  const u = scene.userData.sky.material.uniforms;
  if (kind === 'storm') { u.top.value.set(0x252b3a); u.mid.value.set(0x3b4456); u.horizon.value.set(0x6a7486); u.floorC.value.set(0x3b4456); }
  else if (kind === 'dusk') { u.top.value.set(0x2b4a8e); u.mid.value.set(0x6a7aae); u.horizon.value.set(0xf0b080); u.floorC.value.set(0x6a7aae); }
  else if (kind === 'cave') { u.top.value.set(0x0c0a0a); u.mid.value.set(0x120e0c); u.horizon.value.set(0x1a1410); u.floorC.value.set(0x0c0a0a); }
}
function hideGround(scene) { scene.traverse(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; }); }
function dimLights(scene, k, tint) { scene.traverse(c => { if (c.isLight) { c.intensity *= k; if (tint && !c.isHemisphereLight) c.color.set(tint); } }); }
export const waveH = (x, z, T, amp) => amp * (Math.sin(x * 0.45 + T * 1.3) * 0.6 + Math.sin(z * 0.6 - T * 1.1) * 0.5 + Math.sin((x + z) * 1.3 + T * 2.2) * 0.18);
function makeSea(scene, { storm = false, size = 140, seg = 180, amp = 0.25 } = {}) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const base = Float32Array.from(g.attributes.position.array);
  const m = new THREE.Mesh(g, storm ? mats().seaStorm : mats().sea); m.receiveShadow = true; scene.add(m);
  m.update = (T, a = amp) => {
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) p[i + 1] = waveH(base[i], base[i + 2], T, a);
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  };
  m.update(0);
  return m;
}
function makeRain(n = 2200, box = [-6, 6, -1, 9, -4, 10]) {
  const r = rng(3), geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 6), seeds = [];
  for (let i = 0; i < n; i++) seeds.push([box[0] + r() * (box[1] - box[0]), r(), box[4] + r() * (box[5] - box[4])]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const ls = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xbfd4ee, transparent: true, opacity: 0.28 })); ls.frustumCulled = false;
  ls.update = (T) => {
    const H = box[3] - box[2];
    for (let i = 0; i < n; i++) { const [x, o, z] = seeds[i], y = box[3] - ((o * H + T * 11) % H); pos.set([x, y, z, x - 0.06, y - 0.45, z], i * 6); }
    geo.attributes.position.needsUpdate = true;
  };
  ls.update(0);
  return ls;
}
function makeBolt(seed, from, to) {
  const r = rng(seed), pts = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector3(lerp(from[0], to[0], u) + (i && i < 14 ? (r() - 0.5) * 2.2 : 0), lerp(from[1], to[1], u), lerp(from[2], to[2], u) + (r() - 0.5) * 0.6)); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 80, 0.09, 6, false);
  const m = new THREE.Mesh(g, mats().bolt); m.visible = false; return m;
}
const flashAt = (t, times) => { let f = 0; for (const a of times) { const d = t - a; if (d >= 0 && d < 0.35) f = Math.max(f, d < 0.06 ? 1 : d < 0.12 ? 0.3 : d < 0.18 ? 0.8 : (0.35 - d) / 0.17 * 0.5); } return f; };

// ---------------------------------------------------------------- props
function makeShip() {
  const MM = mats(), g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MM.wood, [0, 0.95, 0], [0, 0, 0], [3.3, 1.0, 1.05]));
  g.add(mesh(new THREE.TorusGeometry(1, 0.05, 8, 96), MM.woodDark, [0, 0.92, 0], [Math.PI / 2, 0, 0], [3.3, 1.05, 1]));
  g.add(mesh(new THREE.TorusGeometry(1, 0.035, 8, 96), MM.red, [0, 0.62, 0], [Math.PI / 2, 0, 0], [3.05, 0.86, 1]));
  g.add(mesh(new THREE.CircleGeometry(1, 64), MM.woodDark, [0, 0.9, 0], [-Math.PI / 2, 0, 0], [3.2, 1.0, 1]));
  for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(0.55, 0.11, 10, 32, Math.PI * 1.15), MM.woodDark, [s * 3.05, 1.45, 0], [0, s > 0 ? Math.PI : 0, Math.PI * 0.35]));
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.6, 16), MM.woodDark, [0.1, 3.2, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 12), MM.woodDark, [0.1, 4.55, 0], [Math.PI / 2, 0, 0]));
  const sg = new THREE.PlaneGeometry(3.2, 2.8, 24, 16);
  { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 3.2 + 0.5, v = p.getY(i) / 2.8 + 0.5; p.setZ(i, 0.45 * Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.15 + 0.85 * v))); } sg.computeVertexNormals(); }
  g.add(mesh(sg, MM.sail, [0.22, 3.1, 0], [0, -Math.PI / 2, 0]));
  const cols = [MM.red, MM.blue, MM.gold];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const x = -2.2 + i * 0.85, zz = s * 1.02 * Math.sqrt(Math.max(0.05, 1 - (x / 3.3) ** 2));
    g.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24), cols[(i + (s > 0 ? 0 : 1)) % 3], [x, 0.98, zz], [Math.PI / 2, 0, 0]));
    g.add(mesh(new THREE.SphereGeometry(0.06, 12, 8), MM.gold, [x, 0.98, zz + s * 0.03]));
    g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 8), MM.woodDark, [x + 0.42, 0.55, zz + s * 0.8], [s * 1.0, 0, 0]));
  }
  for (const s of [-1, 1]) { g.add(mesh(new THREE.SphereGeometry(0.16, 16, 12), MM.white, [-2.85, 0.78, s * 0.52], [0, 0, 0], [0.4, 1, 1.4])); g.add(mesh(new THREE.SphereGeometry(0.08, 12, 8), MM.black, [-2.92, 0.78, s * 0.56], [0, 0, 0], [0.4, 1, 1])); }
  return shadow(g);
}
function makeHorse() {
  const MM = mats(), g = new THREE.Group(), w = MM.wood, d = MM.woodDark;
  g.add(mesh(new THREE.BoxGeometry(5.0, 0.35, 2.2), d, [0, 0.75, 0]));
  for (const x of [-1.9, 1.9]) for (const z of [-1.15, 1.15]) g.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 24), d, [x, 0.55, z], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.CapsuleGeometry(0.95, 2.6, 8, 24), w, [0, 3.6, 0], [0, 0, Math.PI / 2], [1, 1, 0.8]));
  for (const x of [-1.5, 1.5]) for (const z of [-0.55, 0.55]) g.add(mesh(new THREE.CylinderGeometry(0.24, 0.2, 2.6, 16), w, [x, 2.1, z]));
  g.add(mesh(new THREE.CapsuleGeometry(0.5, 1.7, 8, 16), w, [-1.95, 5.0, 0], [0, 0, -0.55]));
  g.add(mesh(new THREE.BoxGeometry(1.5, 0.65, 0.66), w, [-2.75, 6.0, 0], [0, 0, 0.35]));
  for (const z of [-0.2, 0.2]) g.add(mesh(new THREE.ConeGeometry(0.12, 0.45, 8), w, [-2.3, 6.55, z]));
  for (const z of [-0.34, 0.34]) g.add(mesh(new THREE.SphereGeometry(0.08, 12, 8), MM.black, [-3.05, 6.12, z]));
  for (let i = 0; i < 6; i++) g.add(mesh(new THREE.BoxGeometry(0.1, 0.3, 0.5), d, [-1.6 - i * 0.16, 5.4 + i * 0.12, 0], [0, 0, -0.5]));
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.18, 1.6, 10), d, [2.4, 3.0, 0], [0, 0, -0.5]));
  for (let i = 0; i < 7; i++) g.add(mesh(new THREE.BoxGeometry(0.04, 1.6, 1.4), d, [-1.6 + i * 0.5, 3.6, 0]));
  return shadow(g);
}
function lumpyRock(r, seed, mat) {
  const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position, rr = rng(seed), o = [rr() * 10, rr() * 10, rr() * 10];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 1 + 0.18 * Math.sin(x * 2.1 / r + o[0]) * Math.sin(y * 2.7 / r + o[1]) + 0.1 * Math.sin(z * 4.3 / r + o[2]);
    p.setXYZ(i, x * n, y * n, z * n);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
function makeCave() {
  const MM = mats(), g = new THREE.Group();
  const add = (r, p, s, seed, dark) => { const m = lumpyRock(r, seed, dark ? MM.rockDark : MM.rock); m.position.set(...p); m.scale.set(...s); g.add(m); };
  add(3.2, [-4.6, 3.0, 2.0], [1, 1.3, 1.2], 1); add(3.2, [4.6, 3.0, 2.0], [1, 1.3, 1.2], 2);
  add(4.2, [0, 8.4, 2.4], [1.6, 0.8, 1.1], 3); add(3.0, [-8, 4, 3], [1.2, 1.6, 1], 4); add(3.0, [8, 4, 3], [1.2, 1.6, 1], 5);
  add(5.5, [0, 6, 9], [1.6, 1.4, 1], 6, true);
  for (let i = 0; i < 8; i++) add(0.5 + (i % 3) * 0.3, [-6 + i * 1.7, 0.2, -1.2 - (i % 2)], [1, 0.6, 1], 10 + i);
  g.add(mesh(new THREE.PlaneGeometry(8, 9), new THREE.MeshBasicMaterial({ color: 0x0a0807 }), [0, 4, 4.5]));
  return shadow(g);
}
function makeSheep(seed) {
  const MM = mats(), g = new THREE.Group(), r = rng(seed);
  for (let i = 0; i < 9; i++) g.add(mesh(new THREE.SphereGeometry(0.22 + r() * 0.06, 16, 12), MM.wool, [(r() - 0.5) * 0.5, 0.62 + (r() - 0.5) * 0.18, (r() - 0.5) * 0.3]));
  g.add(mesh(new THREE.SphereGeometry(0.14, 16, 12), MM.black, [-0.42, 0.72, 0], [0, 0, 0], [1.2, 1, 0.9]));
  for (const x of [-0.18, 0.18]) for (const z of [-0.12, 0.12]) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.45, 8), MM.black, [x, 0.25, z]));
  return shadow(g);
}
function makeFire() {
  const g = new THREE.Group(), MM = mats();
  for (let i = 0; i < 5; i++) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 8), MM.woodDark, [0, 0.08, 0], [Math.PI / 2 - 0.2, i * 1.25, 0]));
  const glows = [glowSprite(0xff8a30, 1.6), glowSprite(0xffd070, 0.8), glowSprite(0xff5020, 2.6)];
  glows.forEach((s, i) => { s.position.y = 0.35 + i * 0.1; g.add(s); });
  const light = new THREE.PointLight(0xff9040, 30, 14, 1.6); light.position.y = 0.8; light.castShadow = true; light.shadow.mapSize.set(512, 512); g.add(light);
  const sp = sparks(40, { speed: 0.9, spread: 0.6, gravity: 0.6, life: 1.4, color: [1, 0.6, 0.2], size: 0.05, dir: new THREE.Vector3(0, 1, 0) }); g.add(sp);
  g.update = (T) => {
    const f = 0.85 + 0.15 * Math.sin(T * 17) * Math.sin(T * 7.3 + 1);
    light.intensity = 30 * f; glows[0].scale.setScalar(1.6 * f); glows[2].material.opacity = 0.5 * f;
    sp.update(T % 1.4);
  };
  return g;
}
function makeTrident() {
  const MM = mats(), g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 10), MM.gold, [0, 1.2, 0]));
  g.add(mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), MM.gold, [0, 2.4, 0]));
  for (const x of [-0.25, 0, 0.25]) g.add(mesh(new THREE.ConeGeometry(0.05, 0.45, 8), MM.gold, [x, 2.65, 0]));
  return g;
}
function makeTentacle(seed, base, height) {
  const MM = mats(), r = rng(seed), ph = r() * 6, g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BufferGeometry(), MM.tentacle); m.castShadow = true; g.add(m);
  g.update = (T, rise) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, h = height * Math.max(0.02, rise); pts.push(new THREE.Vector3(base[0] + Math.sin(u * 3 + T * 1.6 + ph) * 0.6 * u, -1 + u * (h + 1), base[2] + Math.cos(u * 2.4 + T * 1.3 + ph) * 0.5 * u)); }
    m.geometry.dispose();
    const curve = new THREE.CatmullRomCurve3(pts), N = 48, R = 14;
    const tg = new THREE.TubeGeometry(curve, N, 1, R, false);
    const p = tg.attributes.position, n = tg.attributes.normal, fr = curve.computeFrenetFrames(N, false);
    for (let i = 0; i <= N; i++) {
      const u = i / N, c = curve.getPointAt(u), rad = 0.42 * (1 - u * 0.85);
      for (let j = 0; j <= R; j++) {
        const k = i * (R + 1) + j, v = (j / R) * Math.PI * 2, cs = Math.cos(v), sn = Math.sin(v);
        const nx = cs * fr.normals[i].x + sn * fr.binormals[i].x, ny = cs * fr.normals[i].y + sn * fr.binormals[i].y, nz = cs * fr.normals[i].z + sn * fr.binormals[i].z;
        p.setXYZ(k, c.x + nx * rad, c.y + ny * rad, c.z + nz * rad);
      }
    }
    tg.computeVertexNormals(); m.geometry = tg;
  };
  g.update(0, 0);
  return g;
}

// ---------------------------------------------------------------- people + poses
const ODY_OPTS = { cloth: 0xa8322a, hair: 0x2a1a10, beard: true, limbSkin: true, belt: 0xc9a040 };
const CREW_OPTS = [
  { cloth: 0x3f6f9a, hair: 0x3a2a20, beard: true, limbSkin: true, belt: 0x5a3a22, skin: 0xc99067 },
  { cloth: 0x4f7f5a, hair: 0x1a1414, limbSkin: true, belt: 0x5a3a22 },
  { cloth: 0xc98a3a, hair: 0x7a4a2a, beard: true, limbSkin: true, belt: 0x5a3a22, skin: 0xe8b48a },
];
const ody = () => makeHuman('greek', ODY_OPTS);
const crew = (i) => makeHuman('greek', CREW_OPTS[i % 3]);
const idle = (t, k = 1) => Math.sin(t * 1.6) * 0.012 * k;
const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
function stand(h, t, extra = {}) { const p = { ...STAND, ...extra }; p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0]; h.setPose(p); }
function walk(h, t, speed = 1, extra = {}) {
  const a = Math.sin(t * 5.5 * speed), b = Math.abs(Math.cos(t * 5.5 * speed));
  h.setPose({ ...STAND, lHip: [a * 0.5, 0, 0.05], rHip: [-a * 0.5, 0, -0.05], lKn: [Math.max(0, -a) * 0.8, 0, 0], rKn: [Math.max(0, a) * 0.8, 0, 0],
    lSh: [-a * 0.45, 0, 0.14], rSh: [a * 0.45, 0, -0.14], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0], drop: -0.03 * b, chest: [0.06, 0, 0], ...extra });
}
function tiptoe(h, t, extra = {}) {
  const a = Math.sin(t * 3.2);
  h.setPose({ ...STAND, lHip: [a * 0.35 - 0.25, 0, 0.05], rHip: [-a * 0.35 - 0.25, 0, -0.05], lKn: [0.5 + Math.max(0, -a) * 0.5, 0, 0], rKn: [0.5 + Math.max(0, a) * 0.5, 0, 0],
    lSh: [-0.6, 0, 0.5], rSh: [-0.6, 0, -0.5], lEl: [-1.3, 0, 0], rEl: [-1.3, 0, 0], chest: [0.35, 0, 0], neck: [0.1, 0, 0], drop: -0.12, ...extra });
}
const WAVE = (t) => ({ rSh: [-2.6, 0, -0.3 + Math.sin(t * 9) * 0.25], rEl: [-0.4, 0, 0] });
const SCARED = { lSh: [-0.4, 0, 0.9], rSh: [-0.4, 0, -0.9], lEl: [-1.6, 0, 0], rEl: [-1.6, 0, 0], chest: [-0.12, 0, 0], neck: [-0.15, 0, 0] };
function blink(h, t, seed = 0, closed = 0) {
  const ph = ((t + seed * 1.7) % 3.3), b = closed > 0 ? closed : ph < 0.12 ? 1 - Math.abs(ph - 0.06) / 0.06 : 0;
  for (const s of [-1, 1]) { const lid = h.parts['lid' + s]; if (lid) lid.rotation.x = Math.max(lid.rotation.x, 0.25 + b * 1.45); }
}
function talk(h, who, T, extra = 0) { h.setMouth(Math.min(1, env(who, T) * 0.9 + extra)); }

// ---------------------------------------------------------------- shared sets
function seaScene(makeStage, { storm = false, sky = null } = {}) {
  const scene = makeStage({ shadowSize: 7, sunDir: [-6, 10, -4], sun: storm ? 1.1 : 2.4 });
  hideGround(scene); setSky(scene, sky || (storm ? 'storm' : null));
  if (storm) dimLights(scene, 0.55, 0xb8c8e8);
  const sea = makeSea(scene, { storm, amp: storm ? 0.55 : 0.18 });
  const ship = makeShip(); scene.add(ship);
  return { scene, sea, ship };
}
function bobShip(ship, T, amp, x = 0, z = 0, yaw = 0) {
  ship.position.set(x, waveH(x, z, T, amp) - 0.35, z);
  ship.rotation.set(amp * 0.35 * Math.sin(T * 1.2 + 0.5), yaw, amp * 0.25 * Math.sin(T * 1.0 + 1.3));
}
function onDeck(ship, list, yaw) { list.forEach((h, i) => { h.root.position.set(-0.6 + i * 0.9, 0.9, (i - 1) * 0.35); h.root.rotation.y = yaw; ship.add(h.root); }); }
function caveOutside(makeStage) {
  const scene = makeStage({ shadowSize: 12, sunDir: [-8, 12, -6], sun: 2.6 });
  hideGround(scene);
  const sea = makeSea(scene, { amp: 0.12, size: 160 });
  const beach = mesh(new THREE.CylinderGeometry(26, 28, 1, 64), mats().sand, [0, 0.05, 6]); beach.receiveShadow = true; scene.add(beach);
  const cave = makeCave(); cave.position.set(0, 0.5, 10); scene.add(cave);
  return { scene, sea, cave };
}
function caveInside(makeStage) {
  const scene = makeStage({ shadowSize: 8, sunDir: [-2, 8, -10], sun: 0.25 });
  hideGround(scene); setSky(scene, 'cave'); dimLights(scene, 0.12);
  const MM = mats();
  const floor = mesh(new THREE.PlaneGeometry(40, 40), MM.rockDark, [0, 0, 0], [-Math.PI / 2, 0, 0]); floor.receiveShadow = true; scene.add(floor);
  for (let i = 0; i < 9; i++) { const r = lumpyRock(3 + (i % 3), 30 + i, i % 2 ? MM.rock : MM.rockDark); const a = (i / 9) * Math.PI * 1.3 + 0.9; r.position.set(Math.cos(a) * 9, 2.5, Math.sin(a) * 9 + 2); r.scale.set(1, 1.6, 1); scene.add(shadow(r)); }
  const roof = lumpyRock(10, 50, MM.rockDark); roof.position.set(0, 13, 3); roof.scale.set(1.2, 0.5, 1.2); scene.add(roof);
  const fire = makeFire(); fire.position.set(-1.6, 0, 3.2); scene.add(fire);
  for (let i = 0; i < 4; i++) { const s = makeSheep(60 + i); s.position.set(2.2 + (i % 2) * 1.1, 0, 3.5 + i * 0.7); s.rotation.y = 0.5 + i; scene.add(s); }
  const exit = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), new THREE.MeshBasicMaterial({ color: 0xcfe8ff, toneMapped: false })); exit.position.set(0, 2.6, -9.5); scene.add(exit);
  const eg = glowSprite(0xbfe0ff, 9); eg.position.set(0, 2.6, -9.3); eg.material.opacity = 0.5; scene.add(eg);
  return { scene, fire };
}
function cyclops() {
  const h = makeHuman('greek', { cloth: 0x6a4a2a, skin: 0xb8b87a, hair: 0x2a1e14, beard: true, limbSkin: true, belt: 0x3a2a1a, oneEye: true });
  h.root.scale.setScalar(3.2); return h;
}
const SIT = { lHip: [-1.45, 0, 0.25], rHip: [-1.45, 0, -0.25], lKn: [1.55, 0, 0], rKn: [1.55, 0, 0], lSh: [-0.2, 0, 0.3], rSh: [-0.2, 0, -0.3], lEl: [-0.6, 0, 0], rEl: [-0.6, 0, 0], drop: -0.5 };
function poseidon() {
  const MM = mats(), h = makeHuman('greek', { beard: true, limbSkin: true });
  h.root.traverse(c => { if (c.isMesh) { const eye = c.material.isMeshPhysicalMaterial && c.material.clearcoat === 1 && (c.geometry.parameters?.radius ?? 1) < 0.02; c.material = eye ? MM.waterEye : MM.water; c.castShadow = false; } });
  const crown = new THREE.Group();
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; crown.add(mesh(new THREE.ConeGeometry(0.018, 0.08, 6), MM.gold, [Math.cos(a) * 0.085, 0.24, Math.sin(a) * 0.085])); }
  crown.add(mesh(new THREE.TorusGeometry(0.088, 0.012, 8, 32), MM.gold, [0, 0.205, 0], [Math.PI / 2, 0, 0]));
  h.j.head.add(crown);
  const tri = makeTrident(); tri.scale.setScalar(0.55); tri.position.set(0, -0.12, 0.02); tri.rotation.x = -Math.PI / 2; h.j.rWr.add(tri);
  h.root.scale.setScalar(14);
  return h;
}
const headPos = (scene, h) => { scene.updateMatrixWorld(true); return h.j.head.getWorldPosition(new THREE.Vector3()); };

// ================================================================= PART 2 additions
const MAT2 = {};
function m2() {
  if (MAT2.leather) return MAT2;
  const fab = fabricTexture(5);
  Object.assign(MAT2, {
    leather: new THREE.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.75, bumpMap: fab, bumpScale: 3 }),
    rope: new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.9, bumpMap: fab, bumpScale: 4 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x5f9e47, roughness: 1, bumpMap: fab, bumpScale: 3, flatShading: true }),
    pink: new THREE.MeshStandardMaterial({ color: 0xf2a0a8, roughness: 0.6 }),
    pinkD: new THREE.MeshStandardMaterial({ color: 0xd9707e, roughness: 0.6 }),
    wax: new THREE.MeshStandardMaterial({ color: 0xf2d04a, roughness: 0.4, emissive: 0x6a5010, emissiveIntensity: 0.4 }),
    herb: new THREE.MeshStandardMaterial({ color: 0x4fc060, emissive: 0x2a8a3a, emissiveIntensity: 1.2 }),
    flower: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.5 }),
    scylla: new THREE.MeshStandardMaterial({ color: 0x4f7a6a, roughness: 0.45, envMapIntensity: 0.4 }),
    eyeY: new THREE.MeshBasicMaterial({ color: 0xffe060, toneMapped: false }),
    tooth: new THREE.MeshStandardMaterial({ color: 0xf6f1e4, roughness: 0.3 }),
    cow: new THREE.MeshStandardMaterial({ color: 0xf2c060, roughness: 0.5, metalness: 0.2, emissive: 0x8a5a10, emissiveIntensity: 0.5 }),
    table: new THREE.MeshStandardMaterial({ color: 0x6a4a30, roughness: 0.7 }),
    marble: new THREE.MeshStandardMaterial({ color: 0xf1ece2, roughness: 0.5 }),
  });
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(256, 256, 10, 256, 256, 256); gr.addColorStop(0, '#02101c'); gr.addColorStop(0.35, '#0a3550'); gr.addColorStop(1, '#2a7aa0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(230,245,255,0.85)'; g.lineWidth = 7;
  for (let k = 0; k < 6; k++) { g.beginPath(); for (let a = 0; a < 9; a += 0.05) { const r = 18 + a * 26, th = a + k * Math.PI / 3; const x = 256 + Math.cos(th) * r, y = 256 + Math.sin(th) * r; a === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  MAT2.whirl = new THREE.MeshStandardMaterial({ map: t, roughness: 0.2, transparent: true });
  const nv = document.createElement('canvas'); nv.width = 128; nv.height = 128; const n = nv.getContext('2d');
  n.fillStyle = '#ffd860'; n.font = 'bold 110px serif'; n.textAlign = 'center'; n.textBaseline = 'middle'; n.fillText('\u266A', 64, 70);
  const nt = new THREE.CanvasTexture(nv); nt.colorSpace = THREE.SRGBColorSpace;
  MAT2.note = new THREE.SpriteMaterial({ map: nt, transparent: true, toneMapped: false, depthWrite: false });
  return MAT2;
}
function makeIthaca() { const g = new THREE.Group(); const r = lumpyRock(9, 81, m2().grass); r.scale.set(2.2, 0.55, 1.3); g.add(r); const r2 = lumpyRock(5, 82, mats().rock); r2.position.set(-6, 1, 2); r2.scale.set(1.2, 0.9, 1); g.add(r2); return g; }
function makeBag() {
  const M2 = m2(), g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  body.add(mesh(new THREE.SphereGeometry(0.32, 32, 24), M2.leather, [0, 0.3, 0], [0, 0, 0], [1, 0.9, 1]));
  const neck = mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.16, 20), M2.leather, [0, 0.62, 0]); body.add(neck);
  body.add(mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 24), mats().gold, [0, 0.6, 0], [Math.PI / 2, 0, 0]));
  const top = mesh(new THREE.ConeGeometry(0.11, 0.14, 16), M2.leather, [0, 0.76, 0]); body.add(top);
  const glow = glowSprite(0x9fd8ff, 1.2); glow.position.y = 0.35; glow.material.opacity = 0; g.add(glow);
  g.set = (puff, open) => { const s = 1 + puff; body.scale.set(s, s * (1 + 0.05 * Math.sin(puff * 40)), s); top.visible = open < 0.5; glow.material.opacity = Math.min(0.9, puff * 2 + open); };
  g.set(0, 0); return shadow(g);
}
function makePig() {
  const M2 = m2(), g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(0.32, 24, 16), M2.pink, [0, 0.42, 0], [0, 0, 0], [0.95, 0.85, 1.25]));
  const hd = new THREE.Group(); hd.position.set(0, 0.55, 0.36); g.add(hd);
  hd.add(mesh(new THREE.SphereGeometry(0.2, 24, 16), M2.pink));
  hd.add(mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.08, 20), M2.pinkD, [0, -0.03, 0.2], [Math.PI / 2, 0, 0]));
  for (const s of [-1, 1]) { hd.add(mesh(new THREE.SphereGeometry(0.015, 8, 6), mats().black, [s * 0.03, -0.03, 0.245])); hd.add(mesh(new THREE.ConeGeometry(0.07, 0.13, 4), M2.pinkD, [s * 0.12, 0.17, 0.02], [0.3, 0, s * -0.4])); hd.add(mesh(new THREE.SphereGeometry(0.03, 12, 8), mats().black, [s * 0.08, 0.06, 0.17])); }
  for (const x of [-0.16, 0.16]) for (const z of [-0.22, 0.22]) g.add(mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.22, 10), M2.pink, [x, 0.11, z]));
  g.add(mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 16, Math.PI * 1.6), M2.pinkD, [0, 0.5, -0.4]));
  g.hd = hd; return shadow(g);
}
function makeHerb() { const M2 = m2(), g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.16, 6), M2.herb, [0, 0.08, 0])); for (let i = 0; i < 4; i++) g.add(mesh(new THREE.SphereGeometry(0.025, 10, 6), M2.herb, [Math.cos(i * 1.6) * 0.025, 0.06 + i * 0.022, Math.sin(i * 1.6) * 0.025], [0, 0, 0], [1.4, 0.35, 0.8])); g.add(mesh(new THREE.SphereGeometry(0.022, 12, 8), M2.flower, [0, 0.17, 0])); const gl = glowSprite(0x9fffb0, 0.5); gl.position.y = 0.15; g.add(gl); return g; }
function makeCirce() {
  const h = makeHuman('greek', { cloth: 0x6a2a8a, hair: 0x1a1010, limbSkin: true, belt: 0xe0b040, skin: 0xeec09a });
  const M = mats();
  const hair = M.M.hair.clone(); hair.color.set(0x1a1010);
  h.j.head.add(shadow(mesh(new THREE.SphereGeometry(0.07, 20, 14), hair, [0, 0.1, -0.08])));
  h.j.head.add(shadow(mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 32), M.gold, [0, 0.09, 0], [Math.PI / 2 + 0.25, 0, 0])));
  const staff = new THREE.Group(); staff.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 1.5, 10), M.gold, [0, 0.35, 0])); const gem = glowSprite(0xd080ff, 0.6); gem.position.y = 1.1; staff.add(gem); staff.add(mesh(new THREE.SphereGeometry(0.04, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe8b0ff, toneMapped: false }), [0, 1.1, 0]));
  staff.rotation.x = -Math.PI / 2; staff.position.set(0, -0.1, 0.02); h.j.rWr.add(staff); h.gem = gem;
  return h;
}
function makeSiren(i) {
  const h = makeHuman('greek', { cloth: [0x2a9a8a, 0x3a7ac0, 0x8a4ab0][i % 3], hair: [0xe0b050, 0xa0402a, 0x1a1010][i % 3], limbSkin: true, belt: 0xe0b040, skin: 0xe8c0a0 });
  const hair = mats().M.hair.clone(); hair.color.set([0xe0b050, 0xa0402a, 0x1a1010][i % 3]);
  h.j.head.add(shadow(mesh(new THREE.SphereGeometry(0.11, 20, 14), hair, [0, 0.0, -0.06], [0, 0, 0], [1.05, 1.15, 0.9])));
  return h;
}
function makeNotes(n, seed) {
  const g = new THREE.Group(), r = rng(seed), list = [];
  for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(m2().note.clone()); sp.scale.setScalar(0.6); g.add(sp); list.push([r() * 3, (r() - 0.5) * 2, (r() - 0.5) * 2, 0.5 + r() * 0.6]); }
  g.update = (T) => { g.children.forEach((sp, i) => { const [ph, dx, dz, sc] = list[i]; const u = ((T * 0.45 + ph) % 3) / 3; sp.position.set(dx + Math.sin(T * 2 + ph) * 0.4 + u * 3, u * 4.5, dz); sp.material.opacity = Math.sin(u * Math.PI); sp.scale.setScalar(sc); }); };
  return g;
}
function makeNeck(seed, base, height) {   // Scylla: a long neck with a toothy head
  const M2 = m2(), r = rng(seed), ph = r() * 6, g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BufferGeometry(), M2.scylla); m.castShadow = true; g.add(m);
  const head = new THREE.Group(); g.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.55, 24, 16), M2.scylla, [0, 0, 0.2], [0, 0, 0], [0.9, 0.75, 1.4]));
  for (const s of [-1, 1]) head.add(mesh(new THREE.SphereGeometry(0.11, 12, 8), M2.eyeY, [s * 0.3, 0.2, 0.55]));
  for (let k = 0; k < 6; k++) head.add(mesh(new THREE.ConeGeometry(0.05, 0.18, 6), M2.tooth, [-0.25 + k * 0.1, -0.3, 0.75], [Math.PI, 0, 0]));
  shadow(head);
  g.update = (T, rise) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, h = height * Math.max(0.05, rise); pts.push(new THREE.Vector3(base[0] + Math.sin(u * 2.5 + T * 1.4 + ph) * 0.9 * u, base[1] + u * h, base[2] + Math.cos(u * 2 + T * 1.1 + ph) * 0.7 * u - u * u * 2.0)); }
    m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.32, 12, false);
    head.position.copy(pts[10]); head.lookAt(pts[10].clone().add(new THREE.Vector3(Math.sin(T + ph) * 0.5, -0.4, -1)));
  };
  g.update(0, 0); return g;
}
function makeCow() {
  const M2 = m2(), g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.55, 0.5, 1.1), M2.cow, [0, 0.75, 0])); g.add(mesh(new THREE.BoxGeometry(0.36, 0.36, 0.42), M2.cow, [0, 0.95, 0.68]));
  for (const s of [-1, 1]) g.add(mesh(new THREE.ConeGeometry(0.04, 0.22, 8), mats().white, [s * 0.18, 1.2, 0.62], [0, 0, s * -0.9]));
  for (const x of [-0.2, 0.2]) for (const z of [-0.4, 0.4]) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 10), M2.cow, [x, 0.27, z]));
  const gl = glowSprite(0xffd060, 2.0); gl.position.y = 0.8; gl.material.opacity = 0.35; g.add(gl);
  return shadow(g);
}
function addWax(h) { for (const s of [-1, 1]) h.j.head.add(mesh(new THREE.SphereGeometry(0.03, 12, 8), m2().wax, [s * 0.105, 0.0, 0.0])); }
const ROW = (T, ph = 0) => { const a = Math.sin(T * 3.2 + ph); return { lSh: [-1.2 + a * 0.5, 0, 0.25], rSh: [-1.2 + a * 0.5, 0, -0.25], lEl: [-0.5 - a * 0.3, 0, 0], rEl: [-0.5 - a * 0.3, 0, 0], chest: [0.25 + a * 0.15, 0, 0], ...SIT }; };
const ROWP = (T, ph) => { const r = ROW(T, ph); const a = Math.sin(T * 3.2 + ph); return { ...SIT, lSh: [-1.2 + a * 0.5, 0, 0.25], rSh: [-1.2 + a * 0.5, 0, -0.25], lEl: [-0.5 - a * 0.3, 0, 0], rEl: [-0.5 - a * 0.3, 0, 0], chest: [0.25 + a * 0.15, 0, 0] }; };
const SLEEP = { ...SIT, chest: [0.25, 0, 0.1], neck: [0.15, 0, 0.35], head: [0.05, 0, 0.25], lSh: [0.2, 0, 0.3], rSh: [0.2, 0, -0.3], lEl: [-1.2, 0, 0], rEl: [-1.2, 0, 0] };
const REACH = (t) => ({ rSh: [-1.3, 0, -0.2], rEl: [-0.3 - 0.2 * Math.sin(t * 4), 0, 0], lSh: [-0.6, 0, 0.4], lEl: [-0.9, 0, 0], chest: [0.05, 0, 0], neck: [-0.1, 0, 0] });
const STRAIN = (T) => ({ lSh: [0.25, 0, 0.12], rSh: [0.25, 0, -0.12], lEl: [-0.1, 0, 0], rEl: [-0.1, 0, 0], chest: [0.12 + 0.08 * Math.sin(T * 5), 0.15 * Math.sin(T * 3.3), 0], neck: [-0.05, 0.25 * Math.sin(T * 3.3), 0] });
const CHEER2 = (t) => ({ lSh: [-2.7, 0, 0.35 + Math.sin(t * 8) * 0.15], rSh: [-2.7, 0, -0.35 - Math.sin(t * 8) * 0.15], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0], chest: [-0.12, 0, 0] });
// key times
const OPEN = L[3] + 0.2, PIGS = L[4] + 4.4, UNPIG = L[6] + 2.4, STRIKE = L[9] + 7.6;

// shared ship deck set (sunny), used by the bag shots
function deckSet(makeStage, { storm = false } = {}) {
  const { scene, sea, ship } = seaScene(makeStage, { storm });
  const ith = makeIthaca(); ith.position.set(-25, -1.5, 70); scene.add(ith);
  const o = ody(); o.root.position.set(1.6, 0.9, 0.25); o.root.rotation.y = -1.9; ship.add(o.root);
  const C = [crew(0), crew(1), crew(2)];
  C.forEach((h, i) => { h.root.position.set(-0.9 + i * 0.55, 0.9, [-0.45, 0.45, -0.1][i]); h.root.rotation.y = [0.6, 2.6, 1.5][i]; ship.add(h.root); });
  const bag = makeBag(); bag.position.set(-0.4, 0.9, 0.0); ship.add(bag);
  const wind = sparks(260, { speed: 9, spread: 1.4, gravity: 0, life: 1.6, color: [0.75, 0.9, 1.0], size: 0.3, seed: 41, dir: new THREE.Vector3(0, 1, 0) }); bag.add(wind); wind.position.y = 0.7;
  function update(T) {
    sea.update(T, storm ? 0.7 : 0.15); bobShip(ship, T, storm ? 0.7 : 0.15, 0, 2, 0);
    stand(o, T, SLEEP); blink(o, T, 0, 1); o.setMouth(0.1 + 0.05 * Math.sin(T * 1.5));
    const opened = T >= OPEN;
    C.forEach((h, i) => { if (opened) { stand(h, T + i, SCARED); h.setMouth(0.8); } else if (i === 0 && T > L[2] - 0.3) { stand(h, T, REACH(T)); talk(h, 'crew', T); } else { stand(h, T + i, { neck: [0.35, 0, 0], chest: [0.2, 0, 0], lSh: [-0.5, 0, 0.3], rSh: [-0.5, 0, -0.3], lEl: [-1.4, 0, 0], rEl: [-1.4, 0, 0] }); h.setMouth(0.15 + 0.15 * Math.max(0, Math.sin(T * 4 + i * 2))); } blink(h, T, i); });
    const puff = T < OPEN ? 0.04 * Math.max(0, Math.sin(T * 3)) + (T > L[1] ? 0.06 * Math.max(0, Math.sin(T * 9)) : 0) : 0.25 * Math.exp(-(T - OPEN) * 3);
    bag.set(puff, opened ? 1 : 0); wind.update(T - OPEN);
  }
  return { scene, sea, ship, o, C, bag, update };
}
function circeSet(makeStage) {
  const scene = makeStage({ shadowSize: 6, sunDir: [-4, 9, -6], sun: 2.2 });
  hideGround(scene); setSky(scene, 'dusk');
  const M2 = m2();
  const floor = mesh(new THREE.CylinderGeometry(9, 9, 0.3, 48), M2.marble, [0, -0.15, 2]); floor.receiveShadow = true; scene.add(floor);
  for (let i = 0; i < 6; i++) { const a = -0.3 + i * 0.75; scene.add(shadow(mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.5, 20), M2.marble, [Math.sin(a) * 6.5, 2.25, 2 + Math.cos(a) * 6.5]))); }
  for (const [x, z] of [[-7, 9], [7, 9], [-9, 3], [9, 4]]) { const t = lumpyRock(1.6, 90 + x, M2.grass); t.position.set(x, 1.4, z); scene.add(t); }
  const table = new THREE.Group(); table.add(mesh(new THREE.BoxGeometry(2.4, 0.08, 1.0), M2.table, [0, 0.75, 0])); for (const x of [-1.05, 1.05]) for (const z of [-0.4, 0.4]) table.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 8), M2.table, [x, 0.37, z]));
  for (let i = 0; i < 5; i++) table.add(mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.14, 12), mats().gold, [-0.9 + i * 0.45, 0.86, 0.15 * (i % 2 ? 1 : -1)]));
  table.position.set(0, 0, 2.4); scene.add(shadow(table));
  const ci = makeCirce(); ci.root.position.set(0, 0, 3.6); ci.root.rotation.y = Math.PI; scene.add(ci.root);
  const C = [crew(0), crew(1), crew(2)]; const CP = [[-0.8, 1.3], [0.0, 1.2], [0.8, 1.3]];
  C.forEach((h, i) => { h.root.position.set(CP[i][0], 0, CP[i][1]); h.root.rotation.y = 0; scene.add(h.root); });
  const pigs = C.map((h, i) => { const p = makePig(); p.position.set(CP[i][0], 0, CP[i][1] + 0.1); p.rotation.y = [0.5, -0.2, -0.6][i]; scene.add(p); return p; });
  const o = ody(); o.root.position.set(-1.9, 0, 0.6); o.root.rotation.y = 0.7; scene.add(o.root);
  const herb = makeHerb(); herb.position.set(0, -0.06, 0.03); herb.rotation.x = Math.PI; o.j.rWr.add(herb);
  const poof = sparks(150, { speed: 2.2, spread: 2, gravity: 0.5, life: 1.0, color: [0.85, 0.6, 1.0], size: 0.4, seed: 51, dir: new THREE.Vector3(0, 1, 0) }); poof.position.set(0, 0.8, 1.3); scene.add(poof);
  const poof2 = sparks(150, { speed: 2.2, spread: 2, gravity: 0.5, life: 1.0, color: [0.7, 1.0, 0.75], size: 0.4, seed: 52, dir: new THREE.Vector3(0, 1, 0) }); poof2.position.set(0, 0.8, 1.3); scene.add(poof2);
  function update(T) {
    const pig = T >= PIGS && T < UNPIG;
    C.forEach((h, i) => { h.root.visible = !pig; if (T >= UNPIG) stand(h, T + i, CHEER2(T + i)); else stand(h, T + i, { lSh: [-0.6, 0, 0.3], rSh: [-0.6, 0, -0.3], lEl: [-1.0, 0, 0], rEl: [-1.0, 0, 0], neck: [0.1, 0.2 * Math.sin(T + i), 0] }); h.setMouth(T >= UNPIG ? 0.6 : 0.2 + 0.2 * Math.max(0, Math.sin(T * 5 + i))); blink(h, T, i); });
    pigs.forEach((p, i) => { p.visible = pig; const hop = Math.max(0, Math.sin(T * 6 + i * 2)) * 0.05; p.position.y = hop; p.hd.rotation.set(0.15 * Math.sin(T * 3 + i), 0.3 * Math.sin(T * 2 + i), 0); });
    const casting = T >= PIGS - 1.0 && T < PIGS + 0.5;
    stand(ci, T, casting || (T >= L[6] && T < UNPIG) ? { rSh: [-2.2, 0, -0.3], rEl: [-0.2, 0, 0], chest: [-0.05, 0, 0] } : { rSh: [-0.6, 0, -0.2], rEl: [-0.6, 0, 0], lSh: [-0.3, 0, 0.3], lEl: [-1.2, 0, 0] });
    ci.setMouth(casting ? 0.4 : 0.15); blink(ci, T, 4); ci.gem.scale.setScalar(0.6 + (casting ? 0.6 * Math.abs(Math.sin(T * 10)) : 0.1 * Math.sin(T * 3)));
    const brave = T >= L[6] - 0.2;
    o.root.visible = T >= L[6] - 0.2;
    stand(o, T, brave ? { rSh: [-1.6, 0, -0.1], rEl: [-0.25, 0, 0], chest: [-0.06, 0, 0], neck: [0, 0.3, 0] } : {}); o.setMouth(0.1); blink(o, T, 1);
    poof.update(T - PIGS); poof2.update(T - UNPIG);
  }
  return { scene, ci, C, pigs, o, update };
}
function sirenSet(makeStage) {
  const { scene, sea, ship } = seaScene(makeStage, {});
  setSky(scene, 'dusk');
  const rocks = [], S = [];
  for (let i = 0; i < 3; i++) { const r = lumpyRock(1.6, 100 + i, mats().rock); r.position.set(-4 + i * 3.2, -0.3, 9 + (i % 2) * 1.5); scene.add(shadow(r)); rocks.push(r); const s = makeSiren(i); s.root.position.set(r.position.x, 1.45, r.position.z); s.root.rotation.y = Math.PI + (i - 1) * 0.3; scene.add(s.root); S.push(s); }
  const notes = makeNotes(14, 7); notes.position.set(-5, 1.5, 9); scene.add(notes);
  const o = ody(); o.root.position.set(0.42, 0.9, 0); o.root.rotation.y = Math.PI / 2; ship.add(o.root);
  for (const y of [1.0, 1.4]) ship.add(mesh(new THREE.TorusGeometry(0.21, 0.025, 8, 24), m2().rope, [0.3, 0.9 + y, 0], [Math.PI / 2, 0, 0], [1.3, 1, 1]));
  const C = [crew(0), crew(1), crew(2)]; C.forEach((h, i) => { addWax(h); h.root.position.set(-2.0 + i * 0.8, 0.9, (i % 2 ? 0.35 : -0.35)); h.root.rotation.y = -Math.PI / 2; ship.add(h.root); });
  function update(T) {
    sea.update(T, 0.15); bobShip(ship, T, 0.15, 1.5 - (T - L[7]) * 0.5, 2, Math.PI);
    S.forEach((s, i) => { stand(s, T + i, { ...SIT, drop: -0.35, lSh: [-1.0, 0, 0.6 + 0.2 * Math.sin(T * 2 + i)], rSh: [-1.0, 0, -0.6 - 0.2 * Math.sin(T * 2 + i)], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0], neck: [-0.1, 0.2 * Math.sin(T + i), 0] }); s.setMouth(0.35 + 0.25 * Math.sin(T * 6 + i)); blink(s, T, i); });
    notes.update(T);
    const yell = T >= L[8] - 0.1 && T < L[9];
    stand(o, T, STRAIN(T * (yell ? 1.6 : 0.6))); talk(o, 'odys', T, 0.05); blink(o, T, 2);
    C.forEach((h, i) => { stand(h, T, ROWP(T, i * 0.3)); h.setMouth(0); blink(h, T, i + 3); });
  }
  return { scene, ship, o, C, S, update };
}
const hp = (scene, h) => headPos(scene, h);
function frontCam(scene, h, dist, side = 0, dy = 0) {   // a point in front of h's face (dist), shifted sideways (side) and up (dy)
  const hd = headPos(scene, h), q = h.root.getWorldQuaternion(new THREE.Quaternion());
  const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q); f.y = 0; f.normalize(); const sd = new THREE.Vector3(f.z, 0, -f.x);
  return { pos: [hd.x + f.x * dist + sd.x * side, hd.y + dy, hd.z + f.z * dist + sd.z * side], hd };
}

// ================================================================= PART 3 sets
const DISGUISE = L[4] + 1.4, ARGOS = L[4] + 4.2, PICK = L[7] + 1.9, SHOT = L[8] + 0.35, REVEAL = L[9] - 0.25, FLEE = L[10] + 0.3;
function noFacialHair(h) { h.j.head.traverse(c => { const p = c.geometry && c.geometry.parameters; if (c.isMesh && p && ((c.geometry.type === 'SphereGeometry' && (Math.abs(p.radius - 0.02) < 1e-4 || Math.abs(p.radius - 0.071) < 1e-4)) || (c.geometry.type === 'CapsuleGeometry' && Math.abs(p.radius - 0.0055) < 1e-4))) c.visible = false; }); return h; }
function makePen() {   // Penelope
  const h = makeHuman('greek', { cloth: 0x2a6a9a, hair: 0x3a2214, limbSkin: true, belt: 0xe0b040, skin: 0xeec09a, noBeard: true });
  const M = mats(), hair = M.M.hair.clone(); hair.color.set(0x3a2214);
  h.j.head.add(shadow(mesh(new THREE.SphereGeometry(0.1, 20, 14), hair, [0, -0.03, -0.06], [0, 0, 0], [1.05, 1.7, 0.8])));
  h.j.head.add(shadow(mesh(new THREE.TorusGeometry(0.1, 0.01, 8, 32), M.gold, [0, 0.165, 0.0], [Math.PI / 2, 0, 0], [1.05, 1.05, 1])));
  return h;
}
function makeCalypso() {
  const h = makeHuman('greek', { cloth: 0x3aa08a, hair: 0xd8a040, limbSkin: true, belt: 0xf0e0a0, skin: 0xeec8a8, noBeard: true });
  const M = mats(), hair = M.M.hair.clone(); hair.color.set(0xd8a040);
  h.j.head.add(shadow(mesh(new THREE.SphereGeometry(0.1, 20, 14), hair, [0, -0.02, -0.07], [0, 0, 0], [1.05, 1.6, 0.75])));
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; h.j.head.add(mesh(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshStandardMaterial({ color: [0xff7aa0, 0xffffff, 0xffd060][i % 3], emissive: 0x442222, emissiveIntensity: 0.3 }), [Math.cos(a) * 0.1, 0.11, Math.sin(a) * 0.1])); }
  return h;
}
function makeBeggar() {
  const h = makeHuman('greek', { cloth: 0x7a6a58, hair: 0xb8b0a4, beard: true, limbSkin: true, belt: 0x4a3a2a, skin: 0xd8a880 });
  const M = mats(), hood = new THREE.MeshStandardMaterial({ color: 0x6a5a48, roughness: 1 });
  h.j.head.add(shadow(mesh(new THREE.SphereGeometry(0.13, 24, 12, Math.PI * 0.85, Math.PI * 1.3, 0, Math.PI * 0.62), hood, [0, 0.02, 0.015], [-0.2, 0, 0], [1, 1.1, 1.1])));
  const stick = mesh(new THREE.CylinderGeometry(0.012, 0.014, 1.3, 8), M.woodDark, [0, -0.35, 0.02]); h.j.lWr.add(stick); h.stick = stick;
  return h;
}
function makeDog() {
  const M = mats(), g = new THREE.Group(), fur = new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 1 }), dark = new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 1 });
  g.add(mesh(new THREE.CapsuleGeometry(0.14, 0.42, 6, 16), fur, [0, 0.36, 0], [Math.PI / 2, 0, 0]));
  const head = new THREE.Group(); head.position.set(0, 0.52, -0.33); g.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.13, 20, 14), fur));
  head.add(mesh(new THREE.CapsuleGeometry(0.06, 0.1, 4, 10), fur, [0, -0.03, -0.12], [Math.PI / 2, 0, 0]));
  head.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), M.black, [0, -0.01, -0.22]));
  for (const s of [-1, 1]) { head.add(mesh(new THREE.SphereGeometry(0.06, 12, 8), dark, [s * 0.1, 0.05, 0.02], [0, 0, s * 0.5], [0.5, 1.4, 0.8])); head.add(mesh(new THREE.SphereGeometry(0.02, 10, 8), M.black, [s * 0.05, 0.04, -0.11])); }
  for (const x of [-0.08, 0.08]) for (const z of [-0.2, 0.2]) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.26, 8), fur, [x, 0.13, z]));
  const tail = new THREE.Group(); tail.position.set(0, 0.45, 0.33); g.add(tail);
  tail.add(mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.28, 8), fur, [0, 0.12, 0.04], [0.5, 0, 0]));
  return { g: shadow(g), head, tail };
}
function makeAxe() {
  const M = mats(), g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.02, 0.022, 1.0, 8), M.woodDark, [0, 0.5, 0]));
  const blade = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 24, 1, false, 0, Math.PI), M.M.steel || M.gold, [0, 1.0, 0], [Math.PI / 2, 0, Math.PI / 2]); g.add(blade);
  const ring = mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 20), M.gold, [0, 1.06, 0]); g.add(ring); g.ring = ring;
  return shadow(g);
}
function beachSet(makeStage) {
  const scene = makeStage({ shadowSize: 10, sunDir: [-8, 12, -6], sun: 2.6 });
  hideGround(scene);
  const sea = makeSea(scene, { amp: 0.12, size: 160 });
  const beach = mesh(new THREE.CylinderGeometry(22, 24, 1, 64), mats().sand, [0, 0.05, 14]); beach.receiveShadow = true; scene.add(beach);
  const palms = [];
  for (const [x, z, k] of [[-5, 10, 1.1], [4.5, 12, 1.25], [-9, 16, 1.0], [8, 17, 1.2]]) {
    const g = new THREE.Group(), pts = []; for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector3(Math.sin(i / 8 * 1.2) * 0.8 * k, i / 8 * 4.5 * k, 0));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.16 * k, 10), mats().woodDark));
    const top = pts[8]; for (let q = 0; q < 7; q++) { const a = q / 7 * Math.PI * 2; g.add(mesh(new THREE.PlaneGeometry(2.4 * k, 0.5 * k), new THREE.MeshStandardMaterial({ color: 0x3f9a4a, roughness: 0.8, side: THREE.DoubleSide }), [top.x + Math.cos(a) * 1.0 * k, top.y - 0.35 * k, Math.sin(a) * 1.0 * k], [0.5, -a, -0.45])); }
    g.position.set(x, 0.55, z); scene.add(shadow(g)); palms.push(g);
  }
  const plank = mesh(new THREE.BoxGeometry(1.6, 0.1, 0.35), mats().wood, [0.9, 0.6, 3.3], [0, 0.4, 0]); scene.add(shadow(plank));
  const rock = lumpyRock(0.55, 7, mats().rock); rock.position.set(0.6, 0.65, 4.4); rock.scale.set(1.2, 0.7, 1); scene.add(shadow(rock));
  const o = ody(); scene.add(o.root);
  const ca = noFacialHair(makeCalypso()); ca.root.position.set(-1.6, 0.55, 6.2); ca.root.rotation.y = 2.6; scene.add(ca.root);
  const sparkle = sparks(60, { speed: 0.6, spread: 1.2, gravity: 0.2, life: 2.0, color: [0.8, 1.0, 0.9], size: 0.12, seed: 61, dir: new THREE.Vector3(0, 1, 0) }); sparkle.position.set(-1.6, 1.5, 6.2); scene.add(sparkle);
  function update(T) {
    sea.update(T, 0.12);
    if (T < L[1] - 0.1) {   // washed up on the sand
      o.root.position.set(0.0, 0.62, 3.0); o.root.rotation.set(-Math.PI / 2 + 0.08, 0.3, 0);
      stand(o, T, { lSh: [-2.6, 0, 0.4], rSh: [-0.3, 0, -0.4], neck: [-0.3, 0.3, 0] }); blink(o, T, 0, T < 2.5 ? 1 : 0); o.setMouth(0.15);
    } else {                // sitting on the rock, staring at the sea (faces -z = the sea)
      o.root.position.set(0.6, 1.0, 4.4); o.root.rotation.set(0, Math.PI, 0);
      stand(o, T, { ...SIT, drop: -0.38, lSh: [-0.5, 0, 0.3], rSh: [-0.5, 0, -0.3], lEl: [-1.5, 0, 0], rEl: [-1.5, 0, 0], chest: [0.25, 0, 0], neck: [0.1, 0, 0] }); blink(o, T, 0); o.setMouth(0.05);
    }
    stand(ca, T, { rSh: [-1.2, 0, -0.4], rEl: [-0.6, 0, 0], lSh: [-0.2, 0, 0.3], lEl: [-1.0, 0, 0], neck: [0.05, 0.2 * Math.sin(T * 0.6), 0] }); ca.setMouth(0.15); blink(ca, T, 3);
    sparkle.update((T % 2.0));
  }
  return { scene, o, ca, update };
}
function makeRaft() {
  const M = mats(), g = new THREE.Group();
  for (let i = 0; i < 7; i++) g.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.4, 10), M.wood, [-0.66 + i * 0.22, 0.1, 0], [Math.PI / 2, 0, 0]));
  for (const z of [-0.8, 0.8]) g.add(mesh(new THREE.BoxGeometry(1.7, 0.05, 0.1), M.woodDark, [0, 0.22, z]));
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.6, 10), M.woodDark, [0, 1.4, 0.3]));
  const sg = new THREE.PlaneGeometry(1.4, 1.5, 12, 10); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 1.4 + 0.5, v = p.getY(i) / 1.5 + 0.5; p.setZ(i, 0.25 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v)); } sg.computeVertexNormals(); }
  g.add(mesh(sg, M.sail, [0, 1.75, 0.36], [0, Math.PI, 0]));
  return shadow(g);
}
function raftSet(makeStage) {
  const scene = makeStage({ shadowSize: 6, sunDir: [-6, 10, -4], sun: 2.4 });
  hideGround(scene); setSky(scene, 'dusk');
  const sea = makeSea(scene, { amp: 0.2 });
  const raft = makeRaft(); scene.add(raft);
  const o = ody(); o.root.position.set(-0.3, 0.22, -0.4); o.root.rotation.y = Math.PI; raft.add(o.root);
  const ith = makeIthaca(); ith.position.set(8, -1.5, -70); scene.add(ith);
  function update(T) { sea.update(T, 0.2); const z = -(T - L[2]) * 0.8; raft.position.set(0, waveH(0, z, T, 0.2) - 0.05, z); raft.rotation.set(0.08 * Math.sin(T * 1.2), 0, 0.06 * Math.sin(T * 1.0)); stand(o, T, { rSh: [-1.4, 0, -0.2], rEl: [-1.8, 0, 0], neck: [-0.05, 0, 0] }); blink(o, T, 1); o.setMouth(0.05); }
  return { scene, raft, o, update };
}
// the palace hall: suitors at the feast table, Penelope, the beggar, Argos, the bow and the 12 axes
const AXZ = 4.2, AX0 = -2.75, AXD = 0.5;
function palaceSet(makeStage) {
  const scene = makeStage({ shadowSize: 8, sunDir: [-4, 9, -6], sun: 2.2 });
  hideGround(scene); setSky(scene, 'dusk');
  const M2 = m2();
  const floor = mesh(new THREE.BoxGeometry(22, 0.3, 18), M2.marble, [0, -0.15, 4]); floor.receiveShadow = true; scene.add(floor);
  for (let i = 0; i < 8; i++) { const x = -7 + (i % 4) * 4.66, z = i < 4 ? 9 : -1; if (z < 0) continue; scene.add(shadow(mesh(new THREE.CylinderGeometry(0.32, 0.36, 5, 20), M2.marble, [x, 2.5, z]))); }
  scene.add(shadow(mesh(new THREE.BoxGeometry(22, 5, 0.4), new THREE.MeshStandardMaterial({ color: 0xc8a878, roughness: 0.8 }), [0, 2.5, 11])));
  scene.add(shadow(mesh(new THREE.BoxGeometry(2.4, 2.4, 0.1), mats().red, [0, 2.6, 10.75])));
  const table = new THREE.Group(); table.add(mesh(new THREE.BoxGeometry(3.4, 0.08, 1.0), M2.table, [0, 0.75, 0])); for (const x of [-1.5, 1.5]) for (const z of [-0.4, 0.4]) table.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 8), M2.table, [x, 0.37, z]));
  for (let i = 0; i < 7; i++) table.add(mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.14, 12), mats().gold, [-1.3 + i * 0.43, 0.86, 0.15 * (i % 2 ? 1 : -1)]));
  for (let i = 0; i < 3; i++) table.add(mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: [0xd8a040, 0xc04030, 0x8ac050][i], roughness: 0.6 }), [-0.8 + i * 0.8, 0.86, 0]));
  table.position.set(0, 0, 7.2); scene.add(shadow(table));
  const SU = [crew(0), crew(1), crew(2), crew(0)]; const SP = [[-1.2, 6.5], [-0.3, 6.4], [0.6, 6.5], [1.5, 6.6]];
  SU.forEach((h, i) => { h.root.position.set(SP[i][0], 0, SP[i][1]); h.root.rotation.y = Math.PI; scene.add(h.root); });
  const pen = noFacialHair(makePen()); pen.root.position.set(2.6, 0, 4.6); pen.root.rotation.y = -Math.PI / 2 - 0.3; scene.add(pen.root);
  const o = ody(); const bg = makeBeggar(); scene.add(o.root); scene.add(bg.root);
  const dog = makeDog(); dog.g.position.set(-3.6, 0, 2.6); dog.g.rotation.y = -0.9; scene.add(dog.g);
  const axes = []; for (let i = 0; i < 12; i++) { const a = makeAxe(); a.position.set(AX0 + i * AXD, 0, AXZ); a.rotation.y = Math.PI / 2; scene.add(a); axes.push(a); }
  const theBow = bow(); scene.add(theBow);
  const arr = arrow(); arr.scale.setScalar(2.2); scene.add(arr); arr.visible = false;
  const trail = sparks(120, { speed: 0.4, spread: 0.3, gravity: 0, life: 0.6, color: [1, 0.9, 0.5], size: 0.06, seed: 71, dir: new THREE.Vector3(1, 0, 0) }); scene.add(trail);
  const poof = sparks(160, { speed: 2.0, spread: 2, gravity: 0.4, life: 1.1, color: [1.0, 0.85, 0.5], size: 0.14, seed: 72, dir: new THREE.Vector3(0, 1, 0) }); scene.add(poof);
  const poof2 = sparks(160, { speed: 2.0, spread: 2, gravity: 0.4, life: 1.1, color: [0.75, 0.85, 1.0], size: 0.14, seed: 73, dir: new THREE.Vector3(0, 1, 0) }); scene.add(poof2);
  const glows = axes.map(a => { const gl = glowSprite(0xffe080, 0.6); gl.material.opacity = 0; gl.position.set(a.position.x, 1.06, AXZ); scene.add(gl); return gl; });
  const v = new THREE.Vector3();
  function update(T) {
    // hero position: enters at the door (front), stands by the axes
    const disguised = T >= DISGUISE && T < REVEAL;
    const heroP = [-3.1, 0, 3.0];
    o.root.position.set(...heroP); bg.root.position.set(...heroP);
    o.root.rotation.y = 1.0; bg.root.rotation.y = 1.0;
    o.root.visible = !disguised; bg.root.visible = disguised;
    if (T >= REVEAL) { o.root.rotation.y = lerp(1.0, 0.2, easeInOut(range(T, REVEAL, REVEAL + 1))); }
    const shooting = T >= PICK && T < REVEAL + 0.2;
    const H = disguised ? bg : o;
    if (shooting) stand(H, T, { lSh: [-1.6, 0.0, 0.1], lEl: [-0.05, 0, 0], rSh: [-1.5, 0, -0.3], rEl: [-2.0 + 0.8 * clamp((T - PICK) / 1.0), 0, 0], neck: [0, -0.5, 0] });
    else if (T >= FLEE) stand(H, T, { lSh: [-1.2, 0, 0.6], lEl: [-0.8, 0, 0], rSh: [-0.6, 0, -0.3] });
    else stand(H, T, disguised ? { chest: [0.25, 0, 0], neck: [0.15, 0, 0], lSh: [-0.6, 0, 0.2], lEl: [-0.4, 0, 0] } : { neck: [-0.05, 0, 0] });
    talk(o, 'odys', T, 0.02); bg.setMouth(0.05); blink(o, T, 1); blink(bg, T, 1);
    // suitors: feasting, laughing; one strains with the bow; then they flee
    SU.forEach((h, i) => {
      if (T >= FLEE) { const u = T - FLEE - i * 0.12; h.root.rotation.y = 0.0; h.root.position.set(SP[i][0] + (i - 1.5) * 0.4 * Math.max(0, u), 0, SP[i][1] + Math.max(0, u) * 2.6); walk(h, T * 2 + i, 2.2, { lSh: [-2.6, 0, 0.6], rSh: [-2.6, 0, -0.6] }); h.setMouth(0.8); }
      else if (i === 1 && T >= L[6] - 0.6 && T < PICK - 0.4) { h.root.position.set(-1.0, 0, 3.4); h.root.rotation.y = 1.3; stand(h, T, { rSh: [-1.35, 0, -0.15], rEl: [-0.25, 0, 0], lSh: [-1.25, 0, 0.35 + 0.08 * Math.sin(T * 14)], lEl: [-1.1, 0, 0], chest: [0.1, 0.1 * Math.sin(T * 9), 0], neck: [0.05, 0, 0] }); talk(h, 'crew', T, 0.1); }
      else { h.root.position.set(SP[i][0], 0, SP[i][1]); h.root.rotation.y = Math.PI + (T >= L[5] - 0.2 ? (i - 1.5) * 0.35 : 0); stand(h, T + i, T >= SHOT ? SCARED : { rSh: [-1.4 + 0.3 * Math.sin(T * 3 + i), 0, -0.3], rEl: [-1.2, 0, 0], chest: [-0.1, 0, 0] }); h.setMouth(T >= SHOT ? 0.8 : 0.25 + 0.25 * Math.max(0, Math.sin(T * 5 + i))); }
      blink(h, T, i + 2);
    });
    // Penelope
    const presenting = T >= L[5] - 0.2 && T < L[6] - 0.6;
    if (T >= FLEE + 0.5) { const u = easeInOut(range(T, FLEE + 0.5, FLEE + 2.5)); pen.root.position.set(lerp(2.6, -2.4, u), 0, lerp(4.6, 3.2, u)); pen.root.rotation.y = lerp(-Math.PI / 2 - 0.3, -1.9, u); if (u > 0 && u < 1) walk(pen, T, 1); else stand(pen, T, u >= 1 ? { lSh: [-1.0, 0, 0.5], lEl: [-0.6, 0, 0] } : {}); }
    else { pen.root.position.set(2.6, 0, 4.6); pen.root.rotation.y = -Math.PI / 2 - 0.3; stand(pen, T, presenting ? { rSh: [-1.3, 0, -0.2], rEl: [-0.4, 0, 0] } : T >= REVEAL ? { lSh: [-1.2, 0, 0.5], rSh: [-1.2, 0, -0.5], lEl: [-2.0, 0, 0], rEl: [-2.0, 0, 0] } : { lSh: [-0.3, 0, 0.3], lEl: [-1.2, 0, 0] }); }
    pen.setMouth(0.1); blink(pen, T, 5);
    axes.forEach(a => { a.visible = T >= L[5] - 0.2; });
    // Argos: lies by the wall, lifts his head and wags at the beggar
    const wag = T >= ARGOS ? Math.sin(T * 18) * 0.6 : Math.sin(T * 2) * 0.1;
    dog.tail.rotation.set(0.3, wag, 0); dog.head.rotation.set(T >= ARGOS ? -0.3 : 0.2, T >= ARGOS ? -0.4 : 0, 0);
    // the bow: Penelope holds it, then the suitor, then the hero
    scene.updateMatrixWorld(true);
    let holder = T >= PICK ? H : T >= L[6] - 0.6 ? SU[1] : presenting ? pen : null;
    if (holder) { holder.j[holder === H ? 'lWr' : 'rWr'].getWorldPosition(v); theBow.position.copy(v); theBow.rotation.set(0, holder.root.rotation.y + Math.PI / 2, holder === H ? 0 : 0.3); }
    else { theBow.position.set(2.0, 0.85, 5.6); theBow.rotation.set(0, 0, Math.PI / 2); }
    theBow.update(holder === H ? clamp((T - PICK) / 1.0) * (T < SHOT ? 1 : 0) : holder === SU[1] ? 0.15 + 0.1 * Math.sin(T * 9) : 0);
    // the arrow: flies along the row of axe rings
    const fly = range(T, SHOT, SHOT + 0.8);
    arr.visible = T >= PICK + 0.6 && fly < 1;
    if (T < SHOT) { theBow.localToWorld(v.copy(theBow.nock)); arr.position.copy(v); arr.rotation.set(0, -Math.PI / 2, 0); }
    else { arr.position.set(lerp(AX0 - 0.7, AX0 + 12 * AXD + 0.8, fly), 1.06, AXZ); arr.rotation.set(0, -Math.PI / 2, 0); }
    if (holder === H && T < SHOT) { arr.position.set(H.root.position.x + 0.2, 1.06, AXZ); }
    trail.position.copy(arr.position); trail.update(T >= SHOT && fly < 1 ? (T * 3) % 0.6 : -1);
    glows.forEach((gl, i) => { const ti = SHOT + 0.8 * (i + 1.4) / 13.5; gl.material.opacity = T >= ti ? 0.9 * Math.exp(-(T - ti) * 1.5) : 0; });
    poof.position.set(heroP[0], 1.0, heroP[2]); poof.update(T - DISGUISE);
    poof2.position.set(heroP[0], 1.0, heroP[2]); poof2.update(T - REVEAL);
  }
  return { scene, o, bg, pen, SU, dog, axes, theBow, arr, update, heroH: (T) => (T >= DISGUISE && T < REVEAL ? bg : o) };
}
// ================================================================= SHOTS
function sWash({ makeStage }) {   // hook: washed up on a magical island
  const B = beachSet(makeStage), c = cam(46);
  return { scene: B.scene, camera: c, update(t, T) { B.update(T); place(c, [2.4 - t * 0.15, 1.5 + t * 0.1, -0.4 + t * 0.12], [-0.75, 0.45, 3.1]); return { bloom: 0.4 }; } };
}
function sYears({ makeStage }) {  // crane up: the island, the empty sea
  const B = beachSet(makeStage), c = cam(50);
  return { scene: B.scene, camera: c, update(t, T) { B.update(T); const u = easeInOut(range(t, 0, 2.5)); place(c, [lerp(2, 6, u), lerp(2, 9, u), lerp(-2, -8, u)], [0, 0.5, lerp(3.4, 6, u)]); return { bloom: 0.4 }; } };
}
function sCalypso({ makeStage }) { // Calypso by the palms, Odysseus on the rock staring at the sea
  const B = beachSet(makeStage), c = cam(50);
  return { scene: B.scene, camera: c, update(t, T) { B.update(T); place(c, [-0.5 + t * 0.1, 1.9, -1.8], [-0.5, 1.2, 5.2]); return { bloom: 0.4 }; } };
}
function sStare({ makeStage }) {   // CU: he stares at the sea, missing home
  const B = beachSet(makeStage), c = cam(30);
  return { scene: B.scene, camera: c, update(t, T) { B.update(T); const F = frontCam(B.scene, B.o, 1.3 + t * 0.05, 0.3, 0.05); place(c, F.pos, [F.hd.x, F.hd.y - 0.02, F.hd.z]); return { bloom: 0.35, dof: { focus: 1.35, aperture: 0.004, maxblur: 0.01 } }; } };
}
function sRaft({ makeStage }) {    // the raft sails for home
  const R = raftSet(makeStage), c = cam(44);
  return { scene: R.scene, camera: c, update(t, T) { R.update(T); const p = R.raft.position; place(c, [p.x + 3.0 - t * 0.15, 1.5, p.z - 3.6], [p.x - 0.2, 1.1, p.z]); return { bloom: 0.45 }; } };
}
function sHall({ makeStage }) {    // the palace full of rude suitors
  const P = palaceSet(makeStage), c = cam(48);
  return { scene: P.scene, camera: c, update(t, T) { P.update(T); place(c, [0.6 - t * 0.1, 1.9, 1.6 + t * 0.1], [0, 1.1, 6.8]); return { bloom: 0.35 }; } };
}
function sPen({ makeStage }) {     // Penelope
  const P = palaceSet(makeStage), c = cam(34);
  return { scene: P.scene, camera: c, update(t, T) { P.update(T); const F = frontCam(P.scene, P.pen, 2.3, 0.5, 0.05); place(c, F.pos, [F.hd.x, F.hd.y - 0.25, F.hd.z]); return { bloom: 0.35, dof: { focus: 2.3, aperture: 0.003, maxblur: 0.01 } }; } };
}
function sDisguise({ makeStage }) { // Athena's sparkle: he becomes an old beggar
  const P = palaceSet(makeStage), c = cam(36);
  return { scene: P.scene, camera: c, update(t, T) { P.update(T); const F = frontCam(P.scene, P.heroH(T), 2.2, 0.5, 0.0); place(c, F.pos, [F.hd.x, F.hd.y - 0.35, F.hd.z]); return { bloom: 0.5 }; } };
}
function sArgos({ makeStage }) {   // only the old dog knows him
  const P = palaceSet(makeStage), c = cam(40);
  return { scene: P.scene, camera: c, update(t, T) { P.update(T); place(c, [-2.4 - t * 0.1, 0.9, 1.0], [-3.4, 0.6, 2.9]); return { bloom: 0.35, dof: { focus: 2.2, aperture: 0.002, maxblur: 0.008 } }; } };
}
function sAxes({ makeStage }) {    // Penelope's challenge: the bow and twelve axe heads
  const P = palaceSet(makeStage), c = cam(44);
  return { scene: P.scene, camera: c, update(t, T) { P.update(T); place(c, [AX0 - 1.6 + t * 0.4, 1.4, AXZ - 2.6], [AX0 + 2.5, 1.0, AXZ]); return { bloom: 0.4 }; } };
}
function sStrain({ makeStage }) {  // "It won't even bend!"
  const P = palaceSet(makeStage), c = cam(32);
  return { scene: P.scene, camera: c, update(t, T) { P.update(T); const F = frontCam(P.scene, P.SU[1], 2.6, -0.3, -0.2); place(c, F.pos, [F.hd.x, F.hd.y - 0.45, F.hd.z]); return { bloom: 0.35 }; } };
}
function sPick({ makeStage }) {    // the old beggar picks it up
  const P = palaceSet(makeStage), c = cam(36);
  return { scene: P.scene, camera: c, update(t, T) { P.update(T); const F = frontCam(P.scene, P.heroH(T), 2.0, -0.8, 0.1); place(c, F.pos, [F.hd.x + 0.2, F.hd.y - 0.3, F.hd.z]); return { bloom: 0.4 }; } };
}
function sShot({ makeStage }) {    // the arrow flies through all twelve
  const P = palaceSet(makeStage), c = cam(40);
  return { scene: P.scene, camera: c, update(t, T) { P.update(T); const sh = shake(T, 0.6); place(c, [AX0 - 1.7 + sh[0], 1.22 + sh[1], AXZ - 0.4], [AX0 + 6, 1.04, AXZ]); return { bloom: 0.7 }; } };
}
function sReveal({ makeStage }) {  // "Penelope. I'm home."
  const P = palaceSet(makeStage), c = cam(32);
  return { scene: P.scene, camera: c, update(t, T) { P.update(T); const F = frontCam(P.scene, P.o, 1.5, 0.3, 0.05); place(c, F.pos, [F.hd.x, F.hd.y - 0.03, F.hd.z]); return { bloom: 0.5, dof: { focus: 1.5, aperture: 0.003, maxblur: 0.01 } }; } };
}
function sFlee({ makeStage }) {    // the suitors run; the family together
  const P = palaceSet(makeStage), c = cam(50);
  return { scene: P.scene, camera: c, update(t, T) { P.update(T); place(c, [-1.5 + t * 0.05, 1.6, -0.7 - t * 0.1], [-2.8, 1.1, 3.6]); return { bloom: 0.4 }; } };
}
function endCard() {
  const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 560; const g = cv.getContext('2d');
  g.fillStyle = 'rgba(20,18,30,0.78)'; g.beginPath(); g.roundRect(10, 10, 1180, 540, 60); g.fill(); g.lineWidth = 12; g.strokeStyle = '#e0b040'; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e0b040'; g.font = 'bold 150px serif'; g.fillText('THE END', 600, 190);
  g.fillStyle = '#ffffff'; g.font = 'bold 74px sans-serif'; g.fillText('Which adventure next?', 600, 360); g.font = 'bold 58px sans-serif'; g.fillText('Comment below \u2193', 600, 460);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.87), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
}
function sEnd({ makeStage }) {     // CTA: sunset over Ithaca's sea
  const R = raftSet(makeStage), c = cam(46);
  R.raft.visible = false; const card = endCard(); R.scene.add(card);
  return { scene: R.scene, camera: c, update(t, T) { R.update(T); R.raft.visible = false; place(c, [0, 2.2 + t * 0.1, 6 - t * 0.3], [6, 1.0, -60]); const k = clamp(t / 0.4); card.position.copy(c.position).add(new THREE.Vector3().subVectors(new THREE.Vector3(6, 1.0, -60), c.position).normalize().multiplyScalar(9)); card.position.y += 1.6; card.lookAt(c.position); card.scale.setScalar(Math.max(0.001, k)); return { bloom: 0.5 }; } };
}
const T0 = [0, 2.6, L[1] - 0.1, L[1] + 2.6, L[2] - 0.1, L[3] - 0.1, L[3] + 3.4, L[4] - 0.1, ARGOS - 0.6, L[5] - 0.1, L[6] - 0.3, L[7] - 0.1, L[8] - 0.1, L[9] - 0.35, L[10] - 0.1, L[11] - 0.1, TOTAL];
const FN = [sWash, sYears, sCalypso, sStare, sRaft, sHall, sPen, sDisguise, sArgos, sAxes, sStrain, sPick, sShot, sReveal, sFlee, sEnd];
export const SHOTS = FN.map((build, i) => ({ start: T0[i], end: T0[i + 1], build }));
