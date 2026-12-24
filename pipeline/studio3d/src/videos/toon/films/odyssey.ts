// "THE ODYSSEY in 60 seconds": animated recap of Homer's Odyssey (public domain), original character designs
// (not based on any film's look). Kid-friendly retelling: storm hook, wooden horse, Cyclops "my name is Nobody" (escape while
// he sleeps, no blinding), real name shouted -> Poseidon's revenge, storms/monster/sirens, tied to the mast, beggar in the palace,
// Penelope's bow test, arrow through twelve axe heads, "Penelope. I'm home." CTA: which movie next?
// VISUAL_FX: #1 emissive fire bowls / siren glow + bloom, #3 procedural textures (sea, sand, rock, marble, sail), #5 displaced
// animated ocean patch, #9 curl-flow particles (rain, spray, embers, sparkles), #10 god rays (palace + reunion).
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, q, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, person, blob, lidAt, Who } from "../cast";
import { Pen, Outfit, Expr, MouthK, townsfolk } from "../toon";
import { fxZzz } from "../critters";
import { boxGeo, V, lam } from "../build";
import { ctex } from "../paint";
import { Flow } from "../fx/particles";
import { GodRays } from "../fx/godrays";
import VO from "./data/odyssey.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const L = VO.lines.map((l) => l.start);
const F = (t: number) => Math.round(t * FPS);

// ---------------- locations ----------------
const SHIP = { x: 0, z: 6, deck: 0.9 };           // ship at sea (bow toward -x = screen right)
const ISL = { x: 40, z: 6 };                       // Cyclops island, cave mouth at z = 12
const PAL = { x: 80, z: 4 };                       // palace hall
const DECK = D0 + SHIP.deck, LAND = D0 + 0.3;

// shot list: [id, start time]; ends at the next start
const ST: [number, number][] = [
  [1, 0], [2, 2.8], [3, L[1] - 0.15], [4, L[1] + 2.4], [5, L[2] - 0.1], [6, L[2] + 2.6], [7, L[3] - 0.1], [8, L[4] - 0.1],
  [9, L[5] - 0.1], [10, L[5] + 3.4], [11, L[6] - 0.1], [12, L[6] + 2.9], [13, L[7] - 0.1], [14, L[7] + 1.25], [15, L[7] + 2.5],
  [16, L[8] - 0.1], [17, L[8] + 1.7], [18, L[9] - 0.1], [19, L[10] - 0.1], [20, L[10] + 3.1], [21, L[11] - 0.1], [22, L[11] + 2.6],
  [23, L[12] - 0.15], [24, L[13] - 0.1],
];
const GOLD = new Set([23, 24]);
const SHOTS: ShotDef[] = ST.map(([id, t0], i) => ({ id, a: F(t0), b: i + 1 < ST.length ? F(ST[i + 1][1]) : TOTAL, light: GOLD.has(id) ? "golden" : "day",
  ...(GOLD.has(id) ? { sunAz: 150, sunEl: 26 } : {}) }));
const SA: Record<number, number> = {}; for (const s of SHOTS) SA[s.id] = s.a;
const XFADE: Record<number, number> = { 3: 8, 18: 10, 24: 10 };
const STORM = (id: number) => id === 1 || id === 2 || id === 12 || id === 13 || id === 14;
const FLASH = [F(0.25), F(3.6), F(L[6] + 4.2), F(L[7] + 0.1)];

// ---------------- drawing ----------------
type P2 = [number, number];
const INK = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, px: number, col = "#2c2733") => {
  const g = p.g; g.font = `bold ${px}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y);
};
const fxHorse = (p: Pen) => {   // 500 x 500 wooden horse on wheels
  const w = "#b07a42", d = "#8a5a2e";
  p.poly([[90, 300], [380, 300], [380, 380], [90, 380]], w, 7);
  for (let k = 0; k < 4; k++) p.stroke([[100 + k * 80, 305], [100 + k * 80, 375]], 4, d);
  for (const x of [120, 350]) { p.poly([[x - 18, 380], [x + 18, 380], [x + 18, 440], [x - 18, 440]], w, 6); }
  for (const x of [110, 200, 290, 370]) p.ell(x, 465, 26, 26, d, 6);
  p.poly([[330, 310], [400, 140], [450, 150], [400, 320]], w, 7);
  p.poly([[380, 160], [470, 110], [480, 170], [420, 200]], w, 7);
  p.ell(445, 140, 7, 7, INK, 0); p.poly([[390, 150], [395, 110], [410, 145]], w, 5);
  p.stroke([[90, 310], [50, 360]], 12, d);
};
type CyS = "talk" | "sleep" | "shout";
const fxCyclops = (p: Pen, st: CyS, m: number, blink: number) => {   // 600 x 700, sitting
  const skin = "#9fc48a", tunic = "#7a5a3a";
  p.ell(300, 560, 230, 150, tunic, 8);
  for (const sd of [-1, 1]) { p.ell(300 + sd * 230, 520, 60, 110, skin, 7); p.ell(300 + sd * 150, 670, 80, 34, skin, 7); }
  p.ell(300, 270, 200, 190, skin, 8);
  p.poly([[130, 180], [180, 60], [240, 130], [300, 40], [360, 130], [420, 60], [470, 180]], "#3a2416", 7);
  const ey = 230;
  if (st === "sleep" || blink > 0.5) { const pts: P2[] = []; for (let i = 0; i <= 10; i++) { const u = i / 10 - 0.5; pts.push([300 + u * 140, ey + (1 - 4 * u * u) * 18]); } p.stroke(pts, 10, INK); }
  else { p.ell(300, ey, 80, 70, "#ffffff", 8); p.ell(300, ey + 8, 40, 42, "#6a3a1a", 0); p.ell(300, ey + 8, 20, 22, INK, 0); p.ell(284, ey - 8, 10, 10, "#ffffff", 0); }
  const by = st === "shout" ? ey - 100 : ey - 95;
  p.stroke([[220, by + (st === "shout" ? 28 : 0)], [380, by + (st === "shout" ? 28 : 0)]], 14, INK);
  if (st === "shout") { p.stroke([[220, by], [300, by + 30]], 14, INK); p.stroke([[380, by], [300, by + 30]], 14, INK); }
  p.ell(300, 330, 22, 16, "#7fa86c", 5);
  const open = st === "shout" ? 1 : st === "sleep" ? 0 : m;
  if (open > 0.15) p.ell(300, 395, 70 * (0.6 + 0.4 * open), 40 * open + 8, "#5a1a20", 7);
  else p.stroke([[240, 395], [300, 405], [360, 395]], 8, INK);
};
const fxPoseidon = (p: Pen, k: number) => {   // 800 x 800 sea god formed from the storm
  const g = p.g; g.globalAlpha = Math.min(1, k);
  p.ell(400, 330, 230, 250, "#3f8fa8", 8);
  for (let i = 0; i < 9; i++) { const x = 190 + i * 52; p.poly([[x - 40, 470], [x + 40, 470], [x + 10 * Math.sin(i), 760 - (i % 3) * 30]], i % 2 ? "#e8f6fa" : "#bfe6ef", 6); }
  p.poly([[230, 140], [270, 40], [320, 120], [400, 20], [480, 120], [530, 40], [570, 140]], "#ffcf3a", 7);
  for (const sd of [-1, 1]) {
    p.ell(400 + sd * 85, 300, 46, 30, "#ffffff", 6); p.ell(400 + sd * 80, 304, 18, 18, "#0d3b52", 0);
    p.stroke([[400 + sd * 30, 245], [400 + sd * 140, 225]], 16, "#0d3b52");
  }
  p.stroke([[650, 760], [700, 120]], 16, "#ffcf3a"); for (const dx of [-40, 0, 40]) p.stroke([[700 + dx, 160], [700 + dx * 1.2, 80]], 12, "#ffcf3a");
  g.globalAlpha = 1;
};
const fxTentacle = (p: Pen, ph: number) => {   // 200 x 600
  const pts: P2[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([100 + Math.sin(u * 4 + ph) * 50 * u, 600 - u * 560]); }
  p.stroke(pts, 70, INK); p.stroke(pts, 58, "#8a4fc0");
  for (let i = 3; i < 15; i += 2) p.ell(pts[i][0] - 12, pts[i][1], 9, 9, "#e0b8ff", 3);
};
const fxSiren = (p: Pen, ph: number, hair: string) => {   // 300 x 500, sitting singer on a rock
  p.ell(150, 330, 70, 110, "#3fb8a8", 7);
  p.poly([[110, 420], [190, 420], [230, 490], [70, 490]], "#2f9a8c", 6);
  p.ell(150, 170, 62, 66, "#f5d0b0", 7);
  const hp: P2[] = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; hp.push([150 + Math.cos(a) * 78, 160 + Math.sin(a) * 80]); }
  p.poly([...hp, [228, 300], [200, 330], [100, 330], [72, 300]], hair, 6); p.ell(150, 180, 54, 56, "#f5d0b0", 0);
  for (const sd of [-1, 1]) p.stroke([[150 + sd * 22, 165], [150 + sd * 22, 175]], 8, INK);
  p.ell(150, 212, 12, 10 + 5 * Math.abs(Math.sin(ph)), "#8a2040", 4);
  p.stroke([[85, 300], [40, 240 + 10 * Math.sin(ph)]], 12, "#f5d0b0");
};
const fxNote = (p: Pen) => { p.ell(70, 150, 40, 30, "#fff2a0", 6, 0, 360, -0.4); p.stroke([[105, 140], [105, 30], [160, 50]], 12, "#fff2a0"); };
const fxCloud = (p: Pen, dark: number) => {   // 600 x 300
  const c = dark > 0.5 ? "#4a4f6a" : "#7a809a";
  for (const [x, y, r] of [[150, 190, 110], [300, 150, 140], [450, 190, 110], [230, 220, 100], [380, 220, 100]] as number[][]) p.ell(x, y, r, r * 0.8, c, 0);
};
const fxRope = (p: Pen) => { for (const y of [80, 150, 220]) p.stroke([[20, y], [180, y + 20]], 16, "#c9a050"); };   // 200 x 300
const fxAxe = (p: Pen) => {   // 200 x 300 axe head on a handle stuck in the floor, with the ring hole
  p.stroke([[100, 300], [100, 120]], 18, "#8a5a2e");
  p.poly([[40, 30], [160, 30], [175, 140], [25, 140]], "#c8ccd4", 7);
  p.ell(100, 85, 30, 30, "#2c2733", 6);
};
const fxArrow = (p: Pen) => { p.stroke([[20, 30], [260, 30]], 8, "#8a5a2e"); p.poly([[260, 14], [295, 30], [260, 46]], "#c8ccd4", 4); p.poly([[20, 30], [0, 12], [40, 16]], "#e0303a", 3); p.poly([[20, 30], [0, 48], [40, 44]], "#e0303a", 3); };
const fxBow = (p: Pen, pull: number) => {   // 200 x 400
  const pts: P2[] = []; for (let i = 0; i <= 12; i++) { const u = i / 12 - 0.5; pts.push([110 - (1 - 4 * u * u) * 60, 200 + u * 360]); }
  p.stroke(pts, 16, "#6b4a2a"); p.stroke([[110, 20], [110 + 50 * pull, 200], [110, 380]], 4, "#f4ecd8");
};
const fxBurst = (p: Pen, u: number) => {
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2, r0 = 40 + 90 * u, r1 = r0 + 50 * (1 - u);
    p.stroke([[150 + r0 * Math.cos(a), 150 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 150 + r1 * Math.sin(a)]], 14 * (1 - 0.6 * u), "#ffd34a");
  }
};
const fxHeart = (p: Pen) => { const g = p.g; g.fillStyle = "#ff4a6a"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(100, 170); g.bezierCurveTo(-10, 90, 30, 10, 100, 60); g.bezierCurveTo(170, 10, 210, 90, 100, 170); g.fill(); g.stroke(); };

// ---------------- set + VISUAL_FX ----------------
type Ship = { g: THREE.Group };
type FxSet = { sea: THREE.Mesh; base: Float32Array; seaTex: THREE.Texture; ship: Ship; rain: Flow; spray: Flow; embers: Flow; spark: Flow; rays: GodRays };
const SETS: FxSet[] = [];
const build = (root: THREE.Group) => {
  const add = (gm: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = root) => { const me = new THREE.Mesh(gm, m); me.castShadow = true; me.receiveShadow = true; parent.add(me); return me; };
  // far ocean + displaced animated patch
  const seaTex = ctex("seaT", 256, 256, (g) => {
    g.fillStyle = "#2f86b8"; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 4;
    for (let y = 16; y < 256; y += 32) for (let x = (y / 32) % 2 ? 0 : 32; x < 256; x += 64) { g.beginPath(); g.arc(x + 16, y, 14, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  });
  seaTex.wrapS = seaTex.wrapT = THREE.RepeatWrapping; seaTex.repeat.set(60, 60);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ map: seaTex, color: new THREE.Color("#7fb8d8") }));
  far.rotation.x = -Math.PI / 2; far.position.set(0, D0 + 0.02, 0); far.receiveShadow = true; root.add(far);
  const pg = new THREE.PlaneGeometry(56, 56, 112, 112); pg.rotateX(-Math.PI / 2);
  const patchTex = seaTex.clone(); patchTex.needsUpdate = true; patchTex.repeat.set(6, 6);
  const sea = new THREE.Mesh(pg, new THREE.MeshLambertMaterial({ map: patchTex, color: new THREE.Color("#8cc4e0") }));
  sea.position.set(0, D0 + 0.08, 12); sea.receiveShadow = true; root.add(sea);
  const base = Float32Array.from(pg.attributes.position.array as Float32Array);
  // Troy beach far behind the ship
  const sand = lam("sandT", () => ({ map: ctex("sandTex", 128, 128, (g, r) => { g.fillStyle = "#e9cf94"; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 400; k++) { g.fillStyle = r() < 0.5 ? "rgba(180,140,80,0.35)" : "rgba(255,255,255,0.3)"; g.fillRect(r() * 128, r() * 128, 2, 2); } }) }));
  add(boxGeo(V(-30, D0, 20), V(30, D0 + 0.5, 34), 1), sand);
  // island + cave
  const rock = lam("rockT", () => ({ map: ctex("rockTex", 128, 128, (g, r) => { g.fillStyle = "#8a8478"; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(40,30,30,${0.1 + r() * 0.2})`; g.beginPath(); g.arc(r() * 128, r() * 128, 4 + r() * 10, 0, 7); g.fill(); } }) }));
  add(boxGeo(V(ISL.x - 14, D0, ISL.z - 8), V(ISL.x + 14, LAND, ISL.z + 18), 1), sand);
  add(boxGeo(V(ISL.x - 9, LAND, 12), V(ISL.x - 2.2, LAND + 7, 20), 1), rock);
  add(boxGeo(V(ISL.x + 2.2, LAND, 12), V(ISL.x + 9, LAND + 7, 20), 1), rock);
  add(boxGeo(V(ISL.x - 9, LAND + 5.6, 12), V(ISL.x + 9, LAND + 9, 20), 1), rock);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5.8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#1a1420") }));
  dark.position.set(ISL.x, LAND + 2.9, 15.5); dark.rotation.y = Math.PI; root.add(dark);
  for (const [dx, h] of [[0, 0.7], [0.18, 0.45], [-0.16, 0.5]]) {
    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.16, h, 8), new THREE.MeshStandardMaterial({ color: "#ffb040", emissive: new THREE.Color("#ff7a1a"), emissiveIntensity: 2.5 }));
    fire.position.set(ISL.x - 1.4 + dx, LAND + h / 2, 13.6); root.add(fire);
  }
  // sirens' rocks
  add(boxGeo(V(-7.6, D0, 9.0), V(-5.4, D0 + 1.1, 10.6), 1), rock);
  add(boxGeo(V(-10.4, D0, 10.2), V(-8.4, D0 + 1.4, 11.6), 1), rock);
  // palace hall
  const marble = lam("marbleT", () => ({ map: ctex("marbleTex", 256, 256, (g) => { g.fillStyle = "#efe8dc"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(120,110,100,0.35)"; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke(); } }) }));
  const wall = lam("palWallT", () => ({ map: ctex("palWall", 256, 128, (g) => { g.fillStyle = "#b8553a"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#2c2733"; g.fillRect(0, 96, 256, 32); g.fillStyle = "#f0c860"; for (let x = 0; x < 256; x += 32) { g.fillRect(x, 104, 20, 4); g.fillRect(x + 16, 104, 4, 16); g.fillRect(x + 4, 116, 16, 4); } }) }));
  add(boxGeo(V(PAL.x - 10, D0, PAL.z - 6), V(PAL.x + 10, LAND, PAL.z + 16), 1), marble);
  add(boxGeo(V(PAL.x - 10, LAND, PAL.z + 14), V(PAL.x + 10, LAND + 6, PAL.z + 15), 1), wall);
  for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) add(boxGeo(V(PAL.x + sd * 4 - 0.35, LAND, PAL.z + 1 + k * 3.4 - 0.35), V(PAL.x + sd * 4 + 0.35, LAND + 5, PAL.z + 1 + k * 3.4 + 0.35), 1), marble);
  for (const sd of [-1, 1]) {
    add(boxGeo(V(PAL.x + sd * 2.6 - 0.3, LAND, PAL.z + 12.6), V(PAL.x + sd * 2.6 + 0.3, LAND + 1.0, PAL.z + 13.2), 1), marble);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), new THREE.MeshStandardMaterial({ color: "#ffa040", emissive: new THREE.Color("#ff8a2a"), emissiveIntensity: 2.4 }));
    bowl.position.set(PAL.x + sd * 2.6, LAND + 1.2, PAL.z + 12.9); root.add(bowl);
  }
  // ship (moved/bobbed in pose)
  const g = new THREE.Group(); root.add(g);
  const hullM = lam("hullT", () => ({ map: ctex("hullTex", 256, 64, (c) => { c.fillStyle = "#8a5a2e"; c.fillRect(0, 0, 256, 64); for (let y = 0; y < 64; y += 13) { c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, y, 256, 3); } c.fillStyle = "#e8c45a"; c.fillRect(0, 4, 256, 5); }) }));
  add(boxGeo(V(-2.6, -0.4, -0.75), V(2.6, SHIP.deck, 0.75), 1), hullM, g);
  add(boxGeo(V(1.9, SHIP.deck, -0.75), V(2.9, SHIP.deck + 0.6, 0.75), 1), hullM, g);
  add(boxGeo(V(-3.2, 0.2, -0.3), V(-2.6, 1.3, 0.3), 1), hullM, g);
  add(boxGeo(V(-0.07, SHIP.deck, 0.25), V(0.07, SHIP.deck + 4.2, 0.39), 1), hullM, g);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.4), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: ctex("sailT", 256, 200, (c) => {
    c.fillStyle = "#f4ecd8"; c.fillRect(0, 0, 256, 200); c.fillStyle = "#c0392b"; for (let x = 0; x < 256; x += 64) c.fillRect(x, 0, 32, 200);
    c.fillStyle = "#2c2733"; c.beginPath(); c.arc(128, 100, 34, 0, 7); c.fill(); c.fillStyle = "#f0c860"; c.beginPath(); c.arc(128, 100, 24, 0, 7); c.fill(); }) }));
  sail.position.set(0, SHIP.deck + 2.7, 0.45); sail.rotation.y = Math.PI; g.add(sail);
  const ship: Ship = { g };
  const rain = new Flow({ seed: 3, n: 420, box: [-8, 8, 0.5, 9, -2, 14], life: 1.1, speed: 0.2, drift: [0.6, -9, 0], size: 0.05, color: "#cfe6ff", glow: 1.0 });
  const spray = new Flow({ seed: 7, n: 160, box: [-4, 4, D0, D0 + 1.6, 4, 8], life: 1.4, speed: 0.6, drift: [0, 0.8, 0], size: 0.07, color: "#ffffff", glow: 1.2 });
  const embers = new Flow({ seed: 8, n: 140, box: [PAL.x - 4, PAL.x + 4, LAND + 0.8, LAND + 4, PAL.z + 11, PAL.z + 13.5], life: 3, speed: 0.2, drift: [0, 0.5, 0], size: 0.05, color: "#ffb060", glow: 2.0 });
  const spark = new Flow({ seed: 9, n: 160, box: [PAL.x - 2, PAL.x + 2, LAND + 0.5, LAND + 3.5, PAL.z + 1, PAL.z + 14], life: 2, speed: 0.4, drift: [0, 0.3, 0], size: 0.05, color: "#fff2b0", glow: 2.4 });
  root.add(rain.pts, spray.pts, embers.pts, spark.pts);
  const rays = new GodRays(V(PAL.x + 4, LAND + 9, PAL.z + 13), V(PAL.x, LAND + 0.5, PAL.z + 2), { n: 6, width: 1.4, opacity: 0.3, spread: 0.6, color: "#ffe2a8" }); root.add(rays.group);
  SETS.push({ sea, base, seaTex: patchTex, ship, rain, spray, embers, spark, rays });
};
/** ship position per shot (x, z) and heel */
const shipAt = (id: number, t: number): [number, number] => {
  if (id === 10 || id === 11) return [ISL.x - 1 + Math.max(0, t - (id === 11 ? L[6] - 0.1 : L[5] + 3.4)) * -0.6, 3.0];
  return [SHIP.x, SHIP.z];
};
const pose = (id: number, t: number) => {
  const storm = STORM(id) ? 1 : 0;
  const amp = 0.08 + 0.22 * storm;
  for (const S of SETS) {
    const pa = S.sea.geometry.attributes.position as THREE.BufferAttribute, arr = pa.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = S.base[i], z = S.base[i + 2];
      arr[i + 1] = amp * (Math.sin(x * 0.7 + t * 1.6) + 0.6 * Math.sin(z * 0.9 - t * 1.3) + 0.3 * Math.sin((x + z) * 1.7 + t * 2.4));
    }
    pa.needsUpdate = true; S.sea.geometry.computeVertexNormals();
    S.seaTex.offset.set(t * 0.02, t * 0.035);
    const [sx, sz] = shipAt(id, t);
    S.ship.g.position.set(sx, D0 + 0.08 + amp * 0.8 * Math.sin(t * 1.6), sz);
    S.ship.g.rotation.set(amp * 0.6 * Math.sin(t * 1.3), 0, amp * 0.5 * Math.sin(t * 1.1 + 1));
    S.ship.g.visible = id <= 4 || (id >= 10 && id <= 17);
    S.rain.update(t, storm);
    S.spray.update(t, storm * 0.8);
    S.embers.update(t, id >= 18 ? 1 : 0);
    S.spark.update(t, id === 22 ? clamp01((t - (L[11] + 4.0)) / 0.3) : id >= 23 ? 0.8 : 0);
    S.rays.update(t, id >= 23 ? 0.7 : id >= 18 ? 0.3 : 0);
  }
};

// ---------------- cameras ----------------
const DY = DECK;   // deck height for people
const P_ODY: V3 = [0.6, DY, SHIP.z - 0.1];
const odyEye = (): V3 => [P_ODY[0], DY + 1.72, P_ODY[2]];
const CYC: V3 = [ISL.x, LAND, 14.2];                 // Cyclops sits in the cave mouth (card centre computed in stage)
const CYC_EYE: V3 = [ISL.x, LAND + 3.2, 14.2];
const P_BEG: V3 = [PAL.x + 0.6, LAND, PAL.z + 2.0];  // beggar / archer
const P_PEN: V3 = [PAL.x - 1.4, LAND, PAL.z + 4.2];
const begEye = (): V3 => [P_BEG[0], LAND + 1.6, P_BEG[2]], penEye = (): V3 => [P_PEN[0], LAND + 1.58, P_PEN[2]];
const CU = (e: V3, f: number, f0: number, punch = 0, dx = 0) => dolly([e[0] + dx, e[1] + 0.03, e[2] - 1.6], e, pushK(f, f0, 0.002, punch, 18), { fov: 36 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: SA[1], s: (f) => dolly([3.5, 1.6, -5.5], [0, 1.8, 6], pushK(f, SA[1], 0.0012), { fov: 58 }) }],
  2: [{ f: SA[2], s: (f) => CU(odyEye(), f, SA[2], 0.006) }],
  3: [{ f: SA[3], s: (f) => dolly([2.6, 2.0, -5.0], [1.6, 3.0, 23], pushK(f, SA[3], 0.0008), { fov: 56 }) }],
  4: [{ f: SA[4], s: (f) => CU(odyEye(), f, SA[4]) }],
  5: [{ f: SA[5], s: (f) => dolly([ISL.x + 1.5, 2.2, -4.0], [ISL.x, 3.2, 14], pushK(f, SA[5], 0.0012), { fov: 58 }) }],
  6: [{ f: SA[6], s: (f) => dolly([ISL.x + 0.4, LAND + 1.2, 6.8], [ISL.x, LAND + 2.6, 14], pushK(f, SA[6], 0.0016), { fov: 60 }) }],
  7: [{ f: SA[7], s: (f) => dolly([CYC_EYE[0], CYC_EYE[1] - 0.6, CYC_EYE[2] - 4.2], CYC_EYE, pushK(f, SA[7], 0.002, 0.008, 14), { fov: 40 }) }],
  8: [{ f: SA[8], s: (f) => CU([ISL.x + 0.6, LAND + 1.6, 11.0], f, SA[8], 0, -0.05) }],
  9: [{ f: SA[9], s: (f) => dolly([ISL.x + 1.0, LAND + 1.6, 2.5], [ISL.x + 0.8, LAND + 2.2, 14], pushK(f, SA[9], 0.0010), { fov: 62 }) }],
  10: [{ f: SA[10], s: (f) => dolly([ISL.x + 3.0, 2.0, -6.0], [ISL.x + 0.5, 3.4, 12], pushK(f, SA[10], 0.0010), { fov: 60 }) }],
  11: [{ f: SA[11], s: (f) => { const [sx, sz] = shipAt(11, T(f)); const e: V3 = [sx + 0.6, DY + 1.6, sz - 0.1]; return dolly([e[0] + 0.5, e[1] + 0.1, e[2] - 1.9], e, pushK(f, SA[11], 0.0018), { fov: 38 }); } }],
  12: [{ f: SA[12], s: (f) => dolly([2.0, 1.4, -7.5], [0, 5.5, 18], pushK(f, SA[12], 0.0010), { fov: 64 }) }],
  13: [{ f: SA[13], s: (f) => dolly([3.0, 1.8, -5.0], [0, 1.9, 6], pushK(f, SA[13], 0.0016, 0.01, 12), { fov: 56 }) }],
  14: [{ f: SA[14], s: (f) => dolly([1.5, 1.6, -4.5], [-1.5, 2.0, 8], pushK(f, SA[14], 0.0016), { fov: 56 }) }],
  15: [{ f: SA[15], s: (f) => dolly([-3.0, 1.6, 2.0], [-8.0, 1.8, 10.5], pushK(f, SA[15], 0.0016), { fov: 48 }) }],
  16: [{ f: SA[16], s: (f) => dolly([0.15, DY + 1.7, SHIP.z - 2.0], [0.15, DY + 1.55, SHIP.z + 0.3], pushK(f, SA[16], 0.0018, 0.006, 16), { fov: 40 }) }],
  17: [{ f: SA[17], s: (f) => dolly([-1.5, 2.2, -5.0], [-3.5, 2.0, 8], pushK(f, SA[17], 0.0012), { fov: 58 }) }],
  18: [{ f: SA[18], s: (f) => dolly([PAL.x + 0.8, LAND + 1.6, PAL.z - 5.0], [PAL.x, LAND + 2.0, PAL.z + 10], pushK(f, SA[18], 0.0014), { fov: 56 }) }],
  19: [{ f: SA[19], s: (f) => CU(penEye(), f, SA[19], 0, 0.1) }],
  20: [{ f: SA[20], s: (f) => dolly([PAL.x + 0.2, LAND + 1.6, PAL.z - 1.8], [PAL.x + 0.6, LAND + 1.4, PAL.z + 7.5], pushK(f, SA[20], 0.0014), { fov: 52 }) }],
  21: [{ f: SA[21], s: (f) => dolly([PAL.x - 0.2, LAND + 1.6, PAL.z - 2.6], [PAL.x + 0.6, LAND + 1.3, PAL.z + 5.0], pushK(f, SA[21], 0.0014), { fov: 52 }) }],
  22: [{ f: SA[22], s: (f) => dolly([PAL.x + 0.85, LAND + 1.6, PAL.z - 0.6], [PAL.x - 0.15, LAND + 1.1, PAL.z + 12], pushK(f, SA[22], 0.0008), { fov: 46 }) }],
  23: [{ f: SA[23], s: (f) => dolly([PAL.x + 0.15, LAND + 1.6, PAL.z - 1.4], [PAL.x + 0.15, LAND + 1.5, PAL.z + 2.3], pushK(f, SA[23], 0.0016), { fov: 44 }) }],
  24: [{ f: SA[24], s: (f) => dolly([PAL.x + 0.3, LAND + 1.9, PAL.z - 5.5], [PAL.x - 0.3, LAND + 1.8, PAL.z + 6], pushK(f, SA[24], 0.0012), { fov: 56 }) }],
};
const KICKS: [number, number][] = [[0.25, 0.6], [3.6, 0.5], [L[3], 0.4], [L[5] + 3.4, 0.5], [L[6] + 4.2, 0.6], [L[7] + 0.1, 0.6], [L[11] + 4.0, 0.5]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: SA[1], cInf: 0 }, { f: SA[2], cInf: 13, focus: odyEye }, { f: SA[3], cInf: 0 }, { f: SA[4], cInf: 13, focus: odyEye }, { f: SA[5], cInf: 0 },
  { f: SA[6], cInf: 0 }, { f: SA[7], cInf: 8, focus: () => CYC_EYE }, { f: SA[8], cInf: 13, focus: () => [ISL.x + 0.6, LAND + 1.6, 11.0] }, { f: SA[9], cInf: 0 },
  { f: SA[10], cInf: 0 }, { f: SA[11], cInf: 12, focus: () => { const [sx, sz] = shipAt(11, L[6]); return [sx + 0.6, DY + 1.6, sz - 0.1]; } }, { f: SA[12], cInf: 0 },
  { f: SA[13], cInf: 0 }, { f: SA[14], cInf: 0 }, { f: SA[15], cInf: 0 }, { f: SA[16], cInf: 12, focus: () => [0.15, DY + 1.55, SHIP.z + 0.3] }, { f: SA[17], cInf: 0 },
  { f: SA[18], cInf: 0 }, { f: SA[19], cInf: 13, focus: penEye }, { f: SA[20], cInf: 0 }, { f: SA[21], cInf: 0 }, { f: SA[22], cInf: 6, focus: () => [PAL.x, LAND + 1.3, PAL.z + 8] },
  { f: SA[23], cInf: 10, focus: () => [PAL.x + 0.15, LAND + 1.5, PAL.z + 2.3] }, { f: SA[24], cInf: 0 },
];

// ---------------- cast ----------------
const ODY: Outfit = { jacket: "#b5452f", pants: "#e8b48a", boots: "#6b4a2a", hat: "hair", hair: "#2a1d14", moustache: "#2a1d14", skin: "#e8b48a", belt: "#e8c45a" };
const BEG: Outfit = { jacket: "#7a6248", pants: "#6b563e", boots: "#5a3b2a", hat: "hair", hair: "#8a7458", moustache: "#9a9a9a", skin: "#e8b48a" };
const PEN: Outfit = { jacket: "#3d6fc4", pants: "#3d6fc4", boots: "#e8c45a", hat: "hair", hair: "#3a2416", dress: "#3d6fc4", skin: "#f0c6a0" };
const CREW = (i: number): Outfit => ({ jacket: ["#c98a3a", "#4f7f5a", "#7a5aa0", "#3f6f9a"][i % 4], pants: "#e0b088", boots: "#6b4a2a", hat: "hair", hair: ["#3a2a20", "#5a3b2a", "#1a1414", "#7a4a2a"][i % 4], skin: ["#e8b48a", "#c99067", "#f5c9a0", "#d9a070"][i % 4] });
const SUITOR = (i: number): Outfit => ({ ...townsfolk(i * 2), hat: "hair", hair: ["#3a2a20", "#c9a050", "#1a1414"][i % 3], jacket: ["#d4a020", "#8a2f5a", "#2f8a7a"][i % 3] });
const mouthFor = (who: string, t: number, rest: MouthK): MouthK => { const a = talkAt(VV, who, t); return a < 0.18 ? rest : a < 0.55 ? "o" : "O"; };
const W = (i: number, o: Outfit, k: string) => ({ i, o, okey: k } as Who);
const FR = { side: false, mirror: false };
const stage = (id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const add = (who: Who, p: V3, expr: Expr, mouth: MouthK, facing: -1 | 0 | 1, extra: Record<string, unknown> = {}, sc = 1) => {
    out.places.push(person(cam, who, p[0], p[1], p[2], FR, { mode: "stand", expr, mouth, blink: lidAt(t, who.i), facing, ...extra }, {}, sc));
    blob(out, p[0], p[1], p[2], sc);
  };
  const storm = STORM(id);
  // ---- ship scenes ----
  if (id <= 4 || (id >= 12 && id <= 17) || id === 11) {
    const [sx, sz] = shipAt(id, t);
    const bob = (STORM(id) ? 0.3 : 0.08) * 0.8 * Math.sin(t * 1.6);
    const y = DY + bob;
    const tied = id === 16 || id === 17;
    const oEx: Expr = storm ? "nervous" : id === 4 ? "grin" : id === 11 ? "laugh" : tied ? "pained" : "neutral";
    add(W(1, ODY, "ody"), [sx + (tied ? 0.15 : 0.6), y, sz + (tied ? 0.15 : -0.1)], oEx, mouthFor("odys", t, oEx === "grin" || oEx === "laugh" ? "grin" : storm ? "wave" : "dash"), -1,
      id === 11 ? { wave: q(0.9, 20) } : {});
    if (tied) out.fx.push({ key: "rope", cw: 200, ch: 300, draw: fxRope, x: sx + 0.15, y: y + 1.0, z: sz + 0.05, w: 0.55, h: 0.8 });
    for (let k = 0; k < 3; k++) add(W(2 + k, CREW(k), `crew${k}`), [sx - 1.6 + k * 0.9 + (k > 0 ? 0.3 : 0), y, sz + 0.2 - (k % 2) * 0.35], storm ? "shock" : tied ? "nervous" : "neutral", storm ? "O" : "dash", k % 2 ? 1 : -1, {}, 0.95);
  }
  // storm clouds / Poseidon / monster / sirens
  if (storm) for (let k = 0; k < 5; k++) out.fx.push({ key: `cloud1`, cw: 600, ch: 300, draw: (p) => fxCloud(p, 1), x: -10 + k * 5 + 0.3 * Math.sin(t * 0.4 + k), y: 9 + (k % 2) * 1.5, z: 22, w: 9, h: 4.5 });
  if (id === 12) { const k = q(clamp01((t - (L[6] + 3.6)) / 0.8), 12); if (k > 0) out.fx.push({ key: `pos${k}`, cw: 800, ch: 800, draw: (p) => fxPoseidon(p, k), x: 0, y: 2 + 6 * k, z: 20, w: 12, h: 12 }); }
  if (id === 14) for (let k = 0; k < 3; k++) { const ph = q(t * 2 + k, 6); const rise = clamp01((t - (L[7] + 1.25) - k * 0.15) / 0.5); out.fx.push({ key: `ten${ph}`, cw: 200, ch: 600, draw: (p) => fxTentacle(p, ph), x: -2.5 - k * 1.4, y: D0 + 1.5 * rise, z: 9 + k * 0.6, w: 1.0, h: 3.0 }); }
  if (id === 15 || id === 17 || id === 16) {
    const ph = q(t * 5, 3);
    out.fx.push({ key: `siren1|${ph}`, cw: 300, ch: 500, draw: (p) => fxSiren(p, ph, "#ff8a3a"), x: -6.5, y: D0 + 1.1 + 0.75, z: 9.6, w: 0.9, h: 1.5 });
    out.fx.push({ key: `siren2|${ph}`, cw: 300, ch: 500, draw: (p) => fxSiren(p, ph + 1, "#d84a8a"), x: -9.4, y: D0 + 1.4 + 0.75, z: 10.8, w: 0.9, h: 1.5 });
    for (let k = 0; k < 6; k++) { const u = ((t * 0.5 + k / 6) % 1); out.fx.push({ key: "note", cw: 200, ch: 200, draw: fxNote, x: -7 - (k % 2) * 2.6 + u * 2.5, y: D0 + 2.6 + u * 1.6, z: 10 - u * 2, w: 0.35, h: 0.35 }); }
  }
  // ---- Troy horse ----
  if (id === 3) out.fx.push({ key: "horse", cw: 500, ch: 500, draw: fxHorse, x: 4.2, y: D0 + 0.5 + 3.6, z: 23, w: 7.2, h: 7.2 });
  // ---- island ----
  if (id >= 5 && id <= 10) {
    const st: "talk" | "sleep" | "shout" = id === 9 && t < L[5] + 3.4 ? "sleep" : id === 10 || (id === 9 && t >= L[5] + 2.2) ? "shout" : "talk";
    const m = q(talkAt(VV, "cyclops", t), 4), bl = q(lidAt(t, 50), 2);
    if (id !== 8 || true) out.fx.push({ key: `cyc|${st}|${m}|${bl}`, cw: 600, ch: 700, draw: (p) => fxCyclops(p, st, m, bl), x: CYC[0], y: LAND + 2.45, z: CYC[2], w: 4.2, h: 4.9 });
    if (st === "sleep") { const u = q(((t) * 0.6) % 1, 24); out.fx.push({ key: `zzz${u}`, cw: 200, ch: 200, draw: (p) => fxZzz(p, u), x: CYC[0] - 1.8, y: LAND + 4.6, z: CYC[2] - 0.3, w: 1.3, h: 1.3 }); }
    if (id <= 9) {
      // crew walking in (5,6), facing the giant (7,8), sneaking out (9)
      const walk = id === 5 || id === 6 ? clamp01((t - L[2]) / 4.2) : 1;
      const zz = 5.5 + 5.0 * walk, ox = id === 9 ? 3.0 * clamp01((t - L[5]) / 4.0) : 0;
      const oEx: Expr = id === 8 ? "smile" : id === 9 ? "nervous" : id === 7 ? "shock" : "neutral";
      add(W(1, ODY, "ody"), [ISL.x + 0.6 + ox, LAND, zz + 0.5], oEx, mouthFor("odys", t, oEx === "smile" ? "smirk" : "dash"), 1, { mode: (walk > 0 && walk < 1) || (ox > 0 && ox < 3.0) ? "stroll" : "stand", phase: t * 2 });
      if (id !== 8) for (let k = 0; k < 3; k++) add(W(2 + k, CREW(k), `crew${k}`), [ISL.x - 1.0 + k * 0.7 + ox, LAND, zz - 0.4 - (k % 2) * 0.5], id >= 7 ? "shock" : "neutral", id >= 7 ? "o" : "dash", 1,
        { mode: (walk > 0 && walk < 1) || (ox > 0 && ox < 3.0) ? "stroll" : "stand", phase: t * 2 + k }, 0.95);
    }
  }
  // ---- palace ----
  if (id >= 18) {
    const reveal = t >= L[12] - 0.2;
    const begWalk = id === 18 ? clamp01((t - L[9]) / 3.5) : 1;
    const bp: V3 = id === 18 ? [P_BEG[0], LAND, PAL.z - 3 + 5 * begWalk] : id === 22 ? [PAL.x + 0.3, LAND, PAL.z + 1.4] : P_BEG;
    const archer = id === 22;
    if (id !== 19) add(W(1, reveal ? ODY : BEG, reveal ? "ody" : "beg"), bp, reveal ? "smile" : id === 21 ? "smile_closed" : "neutral", mouthFor("odys", t, reveal ? "smile" : "dash"), reveal ? -1 : 1,
      id === 18 ? { mode: begWalk < 1 ? "stroll" : "stand", phase: t * 1.6 } : archer ? { wave: q(0.6, 20) } : {});
    const pEx: Expr = reveal ? "relief_open" : id === 19 ? "nervous" : id === 22 && t > L[11] + 4.0 ? "shock" : "neutral";
    add(W(6, PEN, "pen"), id >= 23 ? [PAL.x - 0.3, LAND, PAL.z + 2.6] : id === 22 ? [PAL.x - 2.0, LAND, PAL.z + 5.5] : P_PEN, pEx, reveal ? "smileWide" : id === 19 ? "frown" : "dash", 1);
    if (id >= 19 && id <= 21 || id === 24) for (let k = 0; k < 3; k++) {
      const sx = PAL.x + 0.2 + k * 0.8, sz = PAL.z + 7.5 + (k % 2) * 0.6;
      const sEx: Expr = id === 24 ? "shock" : id === 21 && k === 0 ? "pained" : id === 20 ? "laugh" : "grin";
      add(W(10 + k, SUITOR(k), `suit${k}`), [sx, LAND, sz], sEx, sEx === "laugh" ? "laugh" : sEx === "shock" ? "O" : "grin", -1);
    }
    // the bow: on a stand (20), in a suitor's hands (21 first half), in the archer's hands (21 second half, 22)
    const pull = id === 22 ? q(clamp01((t - (L[11] + 2.6)) / 1.2) * (t < L[11] + 4.0 ? 1 : 0), 8) : 0;
    if (id === 20) out.fx.push({ key: "bow0", cw: 200, ch: 400, draw: (p) => fxBow(p, 0), x: PAL.x - 0.2, y: LAND + 1.3, z: PAL.z + 8.5, w: 0.6, h: 1.2 });
    if (id === 21) { const s = t < L[11] + 1.6; out.fx.push({ key: "bow0", cw: 200, ch: 400, draw: (p) => fxBow(p, 0), x: s ? PAL.x + 0.2 - 0.4 : P_BEG[0] - 0.4, y: LAND + 1.2, z: s ? PAL.z + 7.4 : P_BEG[2] - 0.1, w: 0.5, h: 1.0 }); }
    if (archer) out.fx.push({ key: `bow${pull}`, cw: 200, ch: 400, draw: (p) => fxBow(p, pull), x: PAL.x + 0.3 - 0.4, y: LAND + 1.3, z: PAL.z + 1.6, w: 0.5, h: 1.0 });
    // twelve axe heads in a row receding along +z; arrow flies through
    if (id === 22) {
      for (let k = 0; k < 12; k++) out.fx.push({ key: "axe", cw: 200, ch: 300, draw: fxAxe, x: PAL.x - 0.1, y: LAND + 0.9, z: PAL.z + 3.0 + k * 0.9, w: 0.6, h: 0.9 });
      const fly = clamp01((t - (L[11] + 4.0)) / 0.9);
      if (fly > 0 && fly < 1) out.fx.push({ key: "arrow", cw: 300, ch: 60, draw: fxArrow, x: PAL.x - 0.1, y: LAND + 1.095, z: PAL.z + 2.4 + fly * 11.5, w: 0.5, h: 0.1 });
      const u = (t - (L[11] + 4.9)) / 0.7;
      if (u > 0 && u < 1) { const uq = q(u, 24); out.fx.push({ key: `burst${uq}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, uq), x: PAL.x - 0.1, y: LAND + 1.2, z: PAL.z + 14, w: 1.6, h: 1.6 }); }
    }
    if (id >= 23) { const k = clamp01((t - L[12]) / 0.4); if (k > 0) { const kk = q(k, 8); out.fx.push({ key: "heart", cw: 200, ch: 200, draw: fxHeart, x: PAL.x + 0.15, y: LAND + 2.3 + 0.1 * Math.sin(t * 3), z: PAL.z + 2.3, w: 0.4 * kk, h: 0.4 * kk }); } }
  }
  return out;
};

export const ODYSSEY: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, flashAt: FLASH, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), pose, houses: [], trees: [],
  plaza: [PAL.x - 9, PAL.x + 9, PAL.z - 5, PAL.z + 13],
};
export const ODYSSEY_FRAMES = TOTAL;
