// THE ODYSSEY, PART 1: animated recap of Homer's Odyssey (public domain), original 3D designs.
// Storm hook -> Trojan horse -> Cyclops cave -> "my name is Nobody" -> escape while he sleeps -> real name shouted ->
// Poseidon rises -> storm -> sea-monster cliffhanger "follow so you don't miss Part 2".
import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks } from './props.js';
import { materials } from './materials.js';
import { fabricTexture, rng } from './textures.js';
import { lerp, easeOut, range, cam, place, shake } from './anim.js';
import { ENV, L, TOTAL, CAPS } from './voenv.js';

export const DURATION = TOTAL;
export const CAPTIONS = CAPS;
export const FADES = [[L[6] - 0.25, L[6] - 0.12, L[6] - 0.05, L[6] + 0.1]];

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

// ================================================================= SHOTS (update(t local, T global))
function s1({ makeStage }) {   // storm wide + lightning
  const { scene, sea, ship } = seaScene(makeStage, { storm: true });
  const P = [ody(), crew(0), crew(1)]; onDeck(ship, P, -0.3);
  const rain = makeRain(2600, [-9, 9, -1, 10, -6, 12]); scene.add(rain);
  const bolt = makeBolt(7, [6, 22, 26], [3, 0, 24]); scene.add(bolt);
  const c = cam(40);
  return { scene, camera: c, update(t, T) {
    sea.update(T, 0.55); bobShip(ship, T, 0.55, 0, 2, -0.35);
    P.forEach((h, i) => { stand(h, T + i, SCARED); h.setMouth(0.3); blink(h, T, i); });
    rain.update(T);
    const f = flashAt(T, [0.3, 2.2]); bolt.visible = f > 0.5;
    const sh = shake(T, 4);
    place(c, [5.8 - t * 0.25 + sh[0], 2.0 + sh[1], -8.5 + t * 0.4], [0, 1.9, 2]);
    return { exposure: 0.8 + f * 1.6, bloom: 0.5 + f };
  } };
}
function s2({ makeStage }) {   // Odysseus CU in the rain
  const { scene, sea, ship } = seaScene(makeStage, { storm: true });
  const o = ody(); o.root.position.set(-1.7, 0.9, -0.3); o.root.rotation.y = -0.9; ship.add(o.root);
  const rain = makeRain(1500, [-3, 3, 0, 5, -3, 3]); scene.add(rain);
  const c = cam(30);
  return { scene, camera: c, update(t, T) {
    sea.update(T, 0.55); bobShip(ship, T, 0.55, 0, 2, -0.35);
    stand(o, T, { neck: [0.05, -0.15, 0], head: [-0.05, -0.2, 0.05] }); o.setMouth(0.05 + 0.05 * Math.sin(T * 3)); blink(o, T);
    rain.update(T);
    const hd = headPos(scene, o), sh = shake(T, 3);
    place(c, [hd.x - 1.25 + sh[0], hd.y + 0.08 + sh[1], hd.z - 1.3 + t * 0.08], [hd.x, hd.y + 0.04, hd.z]);
    const f = flashAt(T, [4.4]);
    return { exposure: 0.85 + f * 1.2, dof: { focus: 1.85, aperture: 0.004, maxblur: 0.01 } };
  } };
}
function s3({ makeStage }) {   // Troy beach: the wooden horse
  const scene = makeStage({ shadowSize: 10, sunDir: [-8, 12, -6], sun: 2.6 });
  hideGround(scene); setSky(scene, 'dusk');
  const sea = makeSea(scene, { amp: 0.12 });
  const beach = mesh(new THREE.CylinderGeometry(30, 32, 1, 64), mats().sand, [0, 0.05, 22]); beach.receiveShadow = true; scene.add(beach);
  const horse = makeHorse(); horse.position.set(1.0, 0.55, 18); horse.rotation.y = 0.55; scene.add(horse);
  const ship = makeShip(); scene.add(ship);
  const o = ody(); o.root.position.set(1.4, 0.9, 0.2); o.root.rotation.y = 2.6; ship.add(o.root);
  const c = cam(42);
  return { scene, camera: c, update(t, T) {
    sea.update(T, 0.12); bobShip(ship, T, 0.12, -1.5, 6.5, 0.4);
    stand(o, T, { rSh: [-1.6, 0.3, -0.4], rEl: [-0.3, 0, 0] }); blink(o, T);
    place(c, [-6.5 + t * 0.5, 2.0 + t * 0.15, -1.5], [0.5, 3.2, 16]);
    return { bloom: 0.35 };
  } };
}
function s4({ makeStage }) {   // Odysseus proud grin, sunny
  const { scene, sea, ship } = seaScene(makeStage, {});
  const o = ody(); o.root.position.set(-1.7, 0.9, 0.0); o.root.rotation.y = -0.9; ship.add(o.root);
  const c = cam(30);
  return { scene, camera: c, update(t, T) {
    sea.update(T, 0.15); bobShip(ship, T, 0.15, 0, 2, -0.3);
    stand(o, T, { lSh: [0.1, 0, 0.6], lEl: [-1.5, 0.6, 0], rSh: [0.1, 0, -0.6], rEl: [-1.5, -0.6, 0], chest: [-0.06, 0, 0], head: [-0.06, -0.1, 0] });
    o.setMouth(0.35 + 0.05 * Math.sin(T * 2)); blink(o, T, 1);
    const hd = headPos(scene, o);
    place(c, [hd.x - 1.2, hd.y - 0.05, hd.z - 1.25 + t * 0.07], [hd.x, hd.y - 0.02, hd.z]);
    return { dof: { focus: 1.75, aperture: 0.004, maxblur: 0.01 } };
  } };
}
function s5({ makeStage }) {   // island: crew walks into the cave
  const { scene, sea } = caveOutside(makeStage);
  const P = [ody(), crew(0), crew(1), crew(2)]; P.forEach(h => scene.add(h.root));
  const c = cam(44);
  return { scene, camera: c, update(t, T) {
    sea.update(T, 0.12);
    P.forEach((h, i) => { const z = -3 + t * 1.35 - (i % 2) * 0.8 - (i > 1 ? 1.2 : 0); h.root.position.set(-1.2 + i * 0.8, 0.55, z); h.root.rotation.y = 0; walk(h, T + i * 0.3); blink(h, T, i); });
    place(c, [4.5 - t * 0.4, 2.4 + t * 0.2, -10.5 + t * 0.3], [0, 2.6, 6]);
    return { bloom: 0.3 };
  } };
}
function s6({ makeStage }) {   // inside: fire, sheep, the giant
  const { scene, fire } = caveInside(makeStage);
  const P = [ody(), crew(0), crew(1)]; P.forEach((h, i) => { h.root.position.set(-1.9 + i * 0.75, 0, -0.6 - (i % 2) * 0.4); scene.add(h.root); });
  const cy = cyclops(); cy.root.position.set(0.6, 0, 6.2); cy.root.rotation.y = Math.PI; scene.add(cy.root);
  const c = cam(44);
  return { scene, camera: c, update(t, T) {
    fire.update(T);
    P.forEach((h, i) => { stand(h, T + i, { neck: [-0.35, 0, 0], head: [-0.25, 0, 0], ...(t > 1.2 ? SCARED : {}) }); h.setMouth(t > 1.2 ? 0.6 : 0); blink(h, T, i); });
    stand(cy, T, { ...SIT, chest: [0.15, 0, 0], neck: [0.2, 0, 0] }); cy.setMouth(0); blink(cy, T, 3);
    place(c, [1.6, 1.0, -7.2 + t * 0.3], [0.0, 3.0, 4.5]);
    return { exposure: 1.1, bloom: 0.7 };
  } };
}
function s7({ makeStage }) {   // Cyclops CU: "Who are you, little man?"
  const { scene, fire } = caveInside(makeStage);
  const cy = cyclops(); cy.root.position.set(0.6, 0, 6.2); cy.root.rotation.y = Math.PI; scene.add(cy.root);
  const c = cam(36);
  return { scene, camera: c, update(t, T) {
    fire.update(T);
    stand(cy, T, { ...SIT, chest: [0.35, 0, 0], neck: [0.25, 0, 0], head: [0.15, 0, 0] }); talk(cy, 'cyclops', T); blink(cy, T, 3);
    const hd = headPos(scene, cy);
    place(c, [hd.x - 0.6, hd.y - 1.3 + t * 0.1, hd.z - 3.6 + t * 0.25], [hd.x, hd.y + 0.45, hd.z]);
    return { exposure: 1.15, bloom: 0.6, dof: { focus: 3.8, aperture: 0.002, maxblur: 0.008 } };
  } };
}
function s8({ makeStage }) {   // Odysseus: "My name... is Nobody."
  const { scene, fire } = caveInside(makeStage);
  const o = ody(); o.root.position.set(-0.4, 0, 0.8); o.root.rotation.y = 0.3; scene.add(o.root);
  const c = cam(30);
  return { scene, camera: c, update(t, T) {
    fire.update(T);
    stand(o, T, { neck: [-0.3, 0.1, 0], head: [-0.15, 0, 0.05] }); talk(o, 'odys', T, 0.12); blink(o, T, 2);
    const hd = headPos(scene, o);
    place(c, [hd.x + 0.55, hd.y - 0.1, hd.z + 1.5 - t * 0.06], [hd.x, hd.y + 0.02, hd.z]);
    return { exposure: 1.2, bloom: 0.6, dof: { focus: 1.6, aperture: 0.004, maxblur: 0.01 } };
  } };
}
function s9({ makeStage }) {   // the giant sleeps; crew tiptoes out
  const { scene, fire } = caveInside(makeStage);
  const cy = cyclops(); cy.root.position.set(0.6, 0, 6.2); cy.root.rotation.y = Math.PI; scene.add(cy.root);
  const P = [ody(), crew(0), crew(1), crew(2)]; P.forEach(h => scene.add(h.root));
  const c = cam(44);
  return { scene, camera: c, update(t, T) {
    fire.update(T);
    stand(cy, T, { ...SIT, chest: [0.75, 0, 0.1], neck: [0.45, 0, 0.2], head: [0.3, 0, 0.25], lSh: [0.3, 0, 0.2], rSh: [0.3, 0, -0.2], lEl: [-1.4, 0, 0], rEl: [-1.4, 0, 0] });
    cy.setMouth(0.15 + 0.1 * Math.sin(T * 1.5)); blink(cy, T, 0, 1);
    P.forEach((h, i) => { const z = 2.6 - t * 0.8 - i * 0.6; h.root.position.set(0.9 + i * 0.5, 0, z); h.root.rotation.y = Math.PI; tiptoe(h, T + i * 0.4); blink(h, T, i); });
    place(c, [6.0 - t * 0.2, 2.6, -4.5], [-0.4, 1.6, 3.0]);
    c.fov = 60;
    return { exposure: 1.1, bloom: 0.7 };
  } };
}
function s10({ makeStage }) {   // the Cyclops roars at the cave mouth; the ship escapes
  const { scene, sea } = caveOutside(makeStage);
  const cy = cyclops(); cy.root.position.set(0, 0.55, 8.6); cy.root.rotation.y = Math.PI; scene.add(cy.root);
  const ship = makeShip(); scene.add(ship);
  const c = cam(46);
  return { scene, camera: c, update(t, T) {
    sea.update(T, 0.12); bobShip(ship, T, 0.12, 5.5 + t * 1.0, -7, 0.1);
    stand(cy, T, { lSh: [-2.2, 0, 0.5 + Math.sin(T * 6) * 0.1], rSh: [-2.2, 0, -0.5 - Math.sin(T * 6) * 0.1], lEl: [-0.5, 0, 0], rEl: [-0.5, 0, 0], chest: [-0.2, 0, 0], neck: [-0.25, 0, 0] });
    cy.setMouth(0.75 + 0.25 * Math.sin(T * 9)); blink(cy, T, 2);
    const sh = shake(T, 3);
    place(c, [-3.5 + sh[0], 2.0 + sh[1], -15 + t * 0.4], [0.5, 4.2, 6]);
    return { bloom: 0.3 };
  } };
}
function s11({ makeStage }) {   // Odysseus shouts his real name from the stern
  const { scene, sea, ship } = seaScene(makeStage, {});
  const isl = lumpyRock(12, 70, mats().rock); isl.position.set(10, -3, 40); isl.scale.set(1.6, 0.9, 1); scene.add(isl);
  const o = ody(); o.root.position.set(2.2, 0.9, 0); o.root.rotation.y = Math.PI * 0.55; ship.add(o.root);
  const c = cam(34);
  return { scene, camera: c, update(t, T) {
    sea.update(T, 0.18); bobShip(ship, T, 0.18, 0, 0, 0.0);
    stand(o, T, { ...WAVE(T), chest: [-0.1, 0, 0], head: [-0.12, 0, 0] }); o.setMouth(0.7 + 0.3 * Math.sin(T * 8)); blink(o, T, 1);
    const hd = headPos(scene, o);
    place(c, [hd.x - 2.2, hd.y - 0.4, hd.z - 2.6 + t * 0.1], [hd.x + 0.4, hd.y - 0.2, hd.z + 0.5]);
    return { bloom: 0.35, dof: { focus: 3.3, aperture: 0.002, maxblur: 0.008 } };
  } };
}
function s12({ makeStage }) {   // Poseidon rises from the storm
  const { scene, sea, ship } = seaScene(makeStage, { storm: true });
  const P = [ody(), crew(0), crew(1)]; onDeck(ship, P, Math.PI);
  const G = poseidon(); G.root.rotation.y = Math.PI; scene.add(G.root);
  const rain = makeRain(2000, [-10, 10, -1, 12, -8, 14]); scene.add(rain);
  const bolt = makeBolt(9, [-8, 30, 34], [-4, 0, 30]); scene.add(bolt);
  const c = cam(48);
  return { scene, camera: c, update(t, T) {
    sea.update(T, 0.5); bobShip(ship, T, 0.5, 0, 0, 0.3);
    P.forEach((h, i) => { stand(h, T + i, { ...SCARED, neck: [-0.4, 0, 0] }); h.setMouth(0.6); blink(h, T, i); });
    const rise = easeOut(range(t, 0.6, 3.8));
    G.root.position.set(0, -26 + rise * 13, 34);
    stand(G, T * 0.6, { rSh: [-2.3, 0, -0.4], rEl: [-0.3, 0, 0], lSh: [-0.6, 0, 0.6], lEl: [-0.8, 0, 0], neck: [0.25, 0, 0], head: [0.1, 0, 0] });
    G.setMouth(rise > 0.95 ? 0.5 : 0.1);
    rain.update(T);
    const f = flashAt(T, [L[6] + 4.2, L[6] + 6.6]); bolt.visible = f > 0.5;
    const sh = shake(T, 2);
    place(c, [3.5 + sh[0], 1.6 + sh[1], -9.5 + t * 0.2], [0, 6 + rise * 6, 20]);
    return { exposure: 0.85 + f * 1.4, bloom: 0.5 + f };
  } };
}
function s13({ makeStage }) {   // storm: huge waves
  const { scene, sea, ship } = seaScene(makeStage, { storm: true });
  const P = [ody(), crew(0), crew(1)]; onDeck(ship, P, -0.2);
  const rain = makeRain(2600, [-8, 8, -1, 10, -6, 10]); scene.add(rain);
  const bolt = makeBolt(11, [4, 24, 22], [2, 0, 20]); scene.add(bolt);
  const c = cam(44);
  return { scene, camera: c, update(t, T) {
    sea.update(T, 0.85); bobShip(ship, T, 0.85, 0, 2, -0.4);
    P.forEach((h, i) => { stand(h, T + i, SCARED); h.setMouth(0.7); blink(h, T, i); });
    rain.update(T);
    const f = flashAt(T, [L[7] + 0.1, L[7] + 2.0]); bolt.visible = f > 0.5;
    const sh = shake(T, 6);
    place(c, [4.5 + sh[0], 0.9 + sh[1] + waveH(4.5, -5, T, 0.85) * 0.6, -6.5], [0, 1.6, 2]);
    return { exposure: 0.85 + f * 1.4, bloom: 0.5 + f };
  } };
}
function s14({ makeStage }) {   // tentacles rise around the ship (cliffhanger)
  const { scene, sea, ship } = seaScene(makeStage, { storm: true });
  const P = [ody(), crew(0), crew(1)]; onDeck(ship, P, -0.4);
  const tents = [makeTentacle(1, [2.6, 0, -3.6], 6.0), makeTentacle(2, [-3.4, 0, -1.6], 6.5), makeTentacle(3, [0.6, 0, 3.6], 7.5), makeTentacle(4, [-2.6, 0, 2.8], 7)];
  tents.forEach(g => scene.add(g));
  const rain = makeRain(2000, [-8, 8, -1, 10, -6, 10]); scene.add(rain);
  const c = cam(46);
  return { scene, camera: c, update(t, T) {
    sea.update(T, 0.6); bobShip(ship, T, 0.6, 0, 1, -0.3);
    P.forEach((h, i) => { stand(h, T + i, { ...SCARED, neck: [-0.2, 0.4 * Math.sin(T * 2 + i), 0] }); h.setMouth(0.9); blink(h, T, i); });
    tents.forEach((g, i) => g.update(T, easeOut(range(t, 0.3 + i * 0.35, 1.6 + i * 0.35))));
    rain.update(T);
    const sh = shake(T, 3);
    place(c, [5.5 + sh[0] - t * 0.15, 2.2 + sh[1], -8.5 + t * 0.25], [-0.5, 2.8, 1]);
    return { exposure: 0.95, bloom: 0.45 };
  } };
}

const T0 = [0, 2.8, L[1] - 0.15, L[1] + 2.35, L[2] - 0.1, L[2] + 2.6, L[3] - 0.1, L[4] - 0.1, L[5] - 0.1, L[5] + 3.4, L[6] - 0.1, L[6] + 2.9, L[7] + 0.8, L[7] + 3.4, TOTAL];
const FN = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14];
export const SHOTS = FN.map((build, i) => ({ start: T0[i], end: T0[i + 1], build }));
