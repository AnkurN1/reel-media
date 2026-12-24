// Tiny Town EP 1 "Mochi sat on the town hall" (snip_farming sample, original cast).
// Giant kitten Mochi plops onto the tiny town hall; Mayor Pip panics, Nana Dot: "nobody can move a sleeping kitten";
// kid Bo rolls a tiny ball of yarn, Mochi pounces off; twist: the yarn was Nana's scarf-in-progress, and Mochi now sits on the bakery.
// Scale contrast on frame 0: tiny people + lamp posts vs one giant kitten on the roof.
// VISUAL_FX: emissive festoon + glowing windows (bloom), alpha grass tufts, procedural textures (hall, bakery, signs),
// curl-flow particles (ambient pollen + landing dust puffs), god rays on the golden end.
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, q, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, person, blob, lidAt, Who } from "../cast";
import { Pen, Outfit, Expr, MouthK, KID } from "../toon";
import { fxZzz } from "../critters";
import { boxGeo, V, lam } from "../build";
import { ctex } from "../paint";
import { Flow } from "../fx/particles";
import { GodRays } from "../fx/godrays";
import { Tufts } from "../fx/grass";
import { Festoon } from "../fx/festoon";
import VO from "./data/tiny1.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const L = VO.lines.map((l) => l.start);
const ROLL_A = L[5] - 0.1, ROLL_B = L[5] + 3.6;      // yarn rolls
const ALERT = L[6] - 0.4;                           // Mochi's eyes snap open
const POUNCE_A = L[7] + 0.2, POUNCE_B = L[7] + 1.4;
const LAND2 = L[11] - 0.1;                          // Mochi lands on the bakery

// buildings (x: +x = screen LEFT)
const HALL = { x: 0, z: 7.5, w: 4.2, d: 3.0, h: 3.0 };
const BAKE = { x: -6.0, z: 7.5, w: 3.0, d: 2.6, h: 2.4 };
const MW = 6.4, MH = 6.8;                           // Mochi card size (m)
const P_MAYOR: V3 = [0.75, D0, 2.3], P_NANA: V3 = [-0.45, D0, 2.55], P_BO: V3 = [-1.45, D0, 1.95];

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 80, light: "day" }, { id: 2, a: 80, b: 140, light: "day" }, { id: 3, a: 140, b: 200, light: "day" },
  { id: 4, a: 200, b: 272, light: "day" }, { id: 5, a: 272, b: 322, light: "day" }, { id: 6, a: 322, b: 362, light: "day" },
  { id: 7, a: 362, b: 428, light: "day" }, { id: 8, a: 428, b: 475, light: "day" }, { id: 9, a: 475, b: 548, light: "day" },
  { id: 10, a: 548, b: 628, light: "day" }, { id: 11, a: 628, b: 678, light: "day" }, { id: 12, a: 678, b: 715, light: "day" },
  { id: 13, a: 715, b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },
];
const XFADE: Record<number, number> = { 13: 10 };

// ---------------- drawing ----------------
type P2 = [number, number];
const INK = "#241726";
type MS = "sleepy" | "alert" | "pounce" | "happy";
/** Mochi, front view sitting (600 x 640); feet at y ~ 630 */
const mochi = (p: Pen, st: MS, blink: number, tail: number) => {
  const g = p.g, fur = "#f6b25e", light = "#ffe2b8", stripe = "#d9822e";
  if (st === "pounce") {
    // stretched leap seen from the side-ish: long body, paws forward
    p.ell(300, 360, 250, 120, fur, 8);
    for (const x of [170, 260, 350]) p.stroke([[x, 260], [x - 20, 300]], 16, stripe);
    p.stroke([[60, 380], [-0, 330]], 34, fur); p.stroke([[540, 380], [600, 300]], 30, fur);
    p.ell(120, 230, 120, 110, fur, 8);
    p.poly([[40, 170], [60, 80], [110, 140]], fur, 7); p.poly([[150, 130], [200, 60], [210, 150]], fur, 7);
    for (const sd of [-1, 1]) { p.ell(120 + sd * 40, 220, 26, 34, "#ffffff", 5); p.ell(120 + sd * 40, 226, 16, 26, INK, 0); }
    p.ell(120, 262, 12, 9, "#ff7a8a", 4); p.ell(120, 290, 22, 16, "#7a1f2e", 4);
    return;
  }
  // tail
  const tp: P2[] = []; for (let i = 0; i <= 14; i++) { const u = i / 14; tp.push([470 + 80 * u, 600 - 260 * u + 40 * Math.sin(u * 3 + tail)]); }
  p.stroke(tp, 40, INK); p.stroke(tp, 30, fur);
  // body + belly
  p.ell(300, 470, 210, 175, fur, 8);
  g.save(); g.beginPath(); g.ellipse(300, 470, 205, 170, 0, 0, Math.PI * 2); g.clip(); p.ell(300, 520, 120, 140, light, 0); g.restore();
  for (const x of [130, 470]) for (const dy of [0, 50]) p.stroke([[x, 400 + dy], [x + (x < 300 ? 40 : -40), 410 + dy]], 14, stripe);
  // front paws
  for (const sd of [-1, 1]) { p.ell(300 + sd * 75, 615, 62, 36, light, 7); for (const k of [-1, 0, 1]) p.stroke([[300 + sd * 75 + k * 18, 600], [300 + sd * 75 + k * 18, 622]], 4, INK); }
  // head
  const hy = st === "alert" ? 210 : 230;
  p.poly([[140, hy - 70], [160, hy - 200], [250, hy - 110]], fur, 8); p.poly([[460, hy - 70], [440, hy - 200], [350, hy - 110]], fur, 8);
  p.poly([[168, hy - 95], [176, hy - 165], [228, hy - 112]], "#ffb3b8", 0); p.poly([[432, hy - 95], [424, hy - 165], [372, hy - 112]], "#ffb3b8", 0);
  p.ell(300, hy, 185, 150, fur, 8);
  for (const dx of [-40, 0, 40]) p.stroke([[300 + dx, hy - 140], [300 + dx * 0.8, hy - 95]], 12, stripe);
  p.ell(300, hy + 55, 85, 55, light, 0);
  // eyes
  const shut = st === "sleepy" || blink > 0.5;
  for (const sd of [-1, 1]) {
    const ex = 300 + sd * 75, ey = hy - 10;
    if (shut) { const pts: P2[] = []; for (let i = 0; i <= 8; i++) { const u = i / 8 - 0.5; pts.push([ex + u * 70, ey + (st === "happy" ? -1 : 1) * (1 - 4 * u * u) * 14]); } p.stroke(pts, 9, INK); }
    else {
      const big = st === "alert" ? 1.25 : 1;
      p.ell(ex, ey, 40 * big, 44 * big, "#ffffff", 7); p.ell(ex + 4, ey + 6, 30 * big, 36 * big, "#3a2a20", 0);
      p.ell(ex - 8, ey - 8, 10 * big, 10 * big, "#ffffff", 0); p.ell(ex + 12, ey + 14, 5 * big, 5 * big, "#ffffff", 0);
    }
  }
  // nose, mouth, whiskers
  p.poly([[285, hy + 32], [315, hy + 32], [300, hy + 48]], "#ff7a8a", 5);
  if (st === "alert") p.ell(300, hy + 78, 20, 16, "#7a1f2e", 5);
  else { p.stroke([[300, hy + 48], [300, hy + 60], [276, hy + 72]], 6, INK); p.stroke([[300, hy + 60], [324, hy + 72]], 6, INK); }
  for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) p.stroke([[300 + sd * 70, hy + 52 + k * 12], [300 + sd * 175, hy + 40 + k * 22]], 4, INK);
  if (st === "happy") { g.globalAlpha = 0.4; for (const sd of [-1, 1]) p.ell(300 + sd * 120, hy + 50, 28, 14, "#ff6a7a", 0); g.globalAlpha = 1; }
};
const fxYarn = (p: Pen, spin: number) => {
  p.ell(100, 100, 80, 80, "#e0303a", 8);
  for (let k = 0; k < 5; k++) { const a = spin + k * 0.63; p.stroke([[100 + 70 * Math.cos(a), 100 + 70 * Math.sin(a)], [100 - 70 * Math.cos(a + 0.4), 100 - 70 * Math.sin(a + 0.4)]], 6, "#a01a28"); }
};
const fxPuff = (p: Pen, u: number) => {
  const g = p.g; g.globalAlpha = Math.max(0, 1 - u);
  for (let k = 0; k < 9; k++) { const a = Math.PI + (k / 8) * Math.PI, r = 60 + 160 * u; p.ell(300 + Math.cos(a) * r * 1.5, 200 + Math.sin(a) * r * 0.5 + 60, 50 + 40 * u, 40 + 30 * u, "#f2e6d0", 5); }
  g.globalAlpha = 1;
};
const fxBurst = (p: Pen, u: number) => {
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2, r0 = 40 + 90 * u, r1 = r0 + 50 * (1 - u);
    p.stroke([[150 + r0 * Math.cos(a), 150 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 150 + r1 * Math.sin(a)]], 14 * (1 - 0.6 * u), "#ffd34a");
  }
};

// ---------------- set + VISUAL_FX ----------------
type FxSet = { pollen: Flow; dust: Flow; dust2: Flow; rays: GodRays; tufts: Tufts; lights: Festoon };
const SETS: FxSet[] = [];
const ROOF_Y = D0 + HALL.h, BROOF_Y = D0 + BAKE.h;
const build = (root: THREE.Group) => {
  const add = (gm: THREE.BufferGeometry, m: THREE.Material) => { const me = new THREE.Mesh(gm, m); me.castShadow = true; me.receiveShadow = true; root.add(me); return me; };
  const stone = lam("hallStone", () => ({ map: ctex("hallStoneT", 256, 256, (g) => {
    g.fillStyle = "#e9dcc4"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(90,70,50,0.35)"; g.lineWidth = 3;
    for (let y = 0; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 32) % 2 ? 0 : 32; x < 256; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } }
  }) }));
  const pink = lam("bakePink", () => ({ map: ctex("bakePinkT", 128, 128, (g) => {
    g.fillStyle = "#f4a9c0"; g.fillRect(0, 0, 128, 128); g.fillStyle = "rgba(255,255,255,0.35)"; for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 14, 128);
  }) }));
  const roofM = lam("hallRoof", () => ({ color: new THREE.Color("#3e6fb5") }));
  const roofB = lam("bakeRoof", () => ({ color: new THREE.Color("#c4473a") }));
  add(boxGeo(V(HALL.x - HALL.w / 2, D0, HALL.z - HALL.d / 2), V(HALL.x + HALL.w / 2, ROOF_Y, HALL.z + HALL.d / 2), 1), stone);
  add(boxGeo(V(HALL.x - HALL.w / 2 - 0.15, ROOF_Y, HALL.z - HALL.d / 2 - 0.15), V(HALL.x + HALL.w / 2 + 0.15, ROOF_Y + 0.25, HALL.z + HALL.d / 2 + 0.15), 1), roofM);
  for (const x of [-1.5, -0.5, 0.5, 1.5]) add(boxGeo(V(HALL.x + x - 0.14, D0, HALL.z - HALL.d / 2 - 0.35), V(HALL.x + x + 0.14, ROOF_Y - 0.25, HALL.z - HALL.d / 2 - 0.1), 1), stone);
  add(boxGeo(V(BAKE.x - BAKE.w / 2, D0, BAKE.z - BAKE.d / 2), V(BAKE.x + BAKE.w / 2, BROOF_Y, BAKE.z + BAKE.d / 2), 1), pink);
  add(boxGeo(V(BAKE.x - BAKE.w / 2 - 0.15, BROOF_Y, BAKE.z - BAKE.d / 2 - 0.15), V(BAKE.x + BAKE.w / 2 + 0.15, BROOF_Y + 0.22, BAKE.z + BAKE.d / 2 + 0.15), 1), roofB);
  const signTex = (key: string, label: string, col: string) => ctex(key, 420, 110, (g) => {
    g.fillStyle = "#fbf3e0"; g.fillRect(0, 0, 420, 110); g.strokeStyle = "#2c2733"; g.lineWidth = 8; g.strokeRect(4, 4, 412, 102);
    g.fillStyle = col; g.font = "bold 62px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, 210, 58);
  });
  const plane = (tex: THREE.Texture, w: number, h: number, x: number, y: number, z: number, emissive = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), emissive ? new THREE.MeshStandardMaterial({ map: tex, emissive: new THREE.Color("#ffd98a"), emissiveIntensity: emissive, emissiveMap: tex }) : new THREE.MeshLambertMaterial({ map: tex }));
    m.position.set(x, y, z); m.rotation.y = Math.PI; root.add(m); return m;
  };
  plane(signTex("hallSign", "TOWN HALL", "#3e6fb5"), 2.2, 0.58, HALL.x, ROOF_Y - 0.55, HALL.z - HALL.d / 2 - 0.4);
  plane(signTex("bakeSign", "BAKERY", "#c4473a"), 1.8, 0.47, BAKE.x, BROOF_Y - 0.45, BAKE.z - BAKE.d / 2 - 0.02);
  // glowing windows (emissive -> bloom)
  const win = ctex("winGlow", 64, 80, (g) => { g.fillStyle = "#ffe7a0"; g.fillRect(0, 0, 64, 80); g.fillStyle = "#6a4a2a"; g.fillRect(29, 0, 6, 80); g.fillRect(0, 37, 64, 6); });
  for (const x of [-1.0, 1.0]) plane(win, 0.5, 0.62, HALL.x + x, D0 + 1.1, HALL.z - HALL.d / 2 - 0.02, 0.9);
  for (const x of [-0.8, 0.8]) plane(win, 0.55, 0.66, BAKE.x + x, D0 + 1.0, BAKE.z - BAKE.d / 2 - 0.02, 0.9);
  // lamp posts + festoon across the plaza
  const post = lam("postIron", () => ({ color: new THREE.Color("#2c2733") }));
  for (const x of [-2.6, 2.6]) add(boxGeo(V(x - 0.05, D0, 4.4), V(x + 0.05, D0 + 2.6, 4.5), 1), post);
  const lights = new Festoon(V(-2.6, 2.55, 4.45), V(2.6, 2.55, 4.45), 16, 0.35); root.add(lights.group);
  const spots: [number, number, number][] = [];
  for (let k = 0; k < 28; k++) { const a = k * 2.39996, r = 2.0 + (k % 6) * 0.5; spots.push([Math.cos(a) * r * 1.4, 3.0 + Math.sin(a) * r * 0.8, 0.2 + (k % 3) * 0.07]); }
  const tufts = new Tufts(3, spots.filter(([x, z]) => z > 0.6 && z < 5.6 && !(Math.abs(x) < 2.0 && z < 3.2))); root.add(tufts.group);
  const pollen = new Flow({ seed: 6, n: 220, box: [-4, 4, 0.3, 4.5, 0.5, 6], life: 9, speed: 0.16, drift: [0.04, 0.04, 0], size: 0.05, color: "#fff6c8", glow: 1.2 });
  const dust = new Flow({ seed: 12, n: 160, box: [HALL.x - 2.4, HALL.x + 2.4, ROOF_Y - 0.2, ROOF_Y + 1.2, HALL.z - 1.8, HALL.z - 1.2], life: 1.6, speed: 0.5, drift: [0, 0.4, -0.2], size: 0.09, color: "#fff2d8", glow: 1.4 });
  const dust2 = new Flow({ seed: 13, n: 160, box: [BAKE.x - 2.0, BAKE.x + 2.0, BROOF_Y - 0.2, BROOF_Y + 1.2, BAKE.z - 1.6, BAKE.z - 1.0], life: 1.6, speed: 0.5, drift: [0, 0.4, -0.2], size: 0.09, color: "#fff2d8", glow: 1.4 });
  root.add(pollen.pts, dust.pts, dust2.pts);
  const rays = new GodRays(V(-1.5, 9.0, 9.0), V(BAKE.x + 1.0, D0 + 1.0, BAKE.z - 2.0), { n: 5, width: 1.6, opacity: 0.3, spread: 0.5, color: "#ffe2a8" }); root.add(rays.group);
  SETS.push({ pollen, dust, dust2, rays, tufts, lights });
};
const pose = (id: number, t: number) => {
  const d1 = clamp01(t / 0.2) * clamp01((1.8 - t) / 0.6), d2 = clamp01((t - LAND2) / 0.2) * clamp01((LAND2 + 1.8 - t) / 0.6);
  for (const { lights, tufts, pollen, dust, dust2, rays } of SETS) {
    lights.update(t, 1); tufts.update(t); pollen.update(t, id === 13 ? 1.3 : 0.9);
    dust.update(t, d1); dust2.update(t, d2);
    rays.update(t, id === 13 ? 0.65 : 0);
  }
};

// ---------------- cameras ----------------
const mEye: V3 = [P_MAYOR[0], 1.36, P_MAYOR[2]], nEye: V3 = [P_NANA[0], 1.55, P_NANA[2]], bEye: V3 = [P_BO[0], 1.12, P_BO[2]];
const mochiHead = (): V3 => [HALL.x, ROOF_Y + 0.25 + MH * 0.62, HALL.z];
const LOWWIDE = (f: number, f0: number) => dolly([0.1, 0.9, -4.6], [0, 3.6, 6.0], pushK(f, f0, 0.0012), { fov: 64 });
const CU = (e: V3, f: number, f0: number, punch = 0, dx = 0) => dolly([e[0] + dx, e[1] + 0.02, e[2] - 1.55], e, pushK(f, f0, 0.0022, punch, 18), { fov: 36 });
const MOCHI_CU = (f: number, f0: number) => { const h = mochiHead(); return dolly([h[0], h[1] - 0.6, h[2] - 6.5], h, pushK(f, f0, 0.0016), { fov: 38 }); };
const YARN_CAM = (f: number) => { const u = clamp01((T(f) - ROLL_A) / (ROLL_B - ROLL_A)); const x = -1.3 + 4.2 * u; return dolly([x * 0.55, 0.4, -0.9], [x * 0.8, 0.3, 1.8], 1, { fov: 46 }); };
const POUNCE_CAM = (f: number, f0: number) => dolly([0.4, 1.2, -6.2], [0.6, 3.6, 6.0], pushK(f, f0, 0.0008), { fov: 66 });
const ENDCAM = (f: number, f0: number) => {
  const u = clamp01((f - f0) / 40), e = u * u * (3 - 2 * u);
  const look: V3 = [0 + (BAKE.x + 2.2 - 0) * e, 3.0, 6.5];
  return dolly([look[0] + 0.3, 1.0, -4.8], look, 1 - 0.0004 * (f - f0), { fov: 64 });
};
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => LOWWIDE(f, 0) }], 2: [{ f: 80, s: (f) => CU(mEye, f, 80, 0.01) }], 3: [{ f: 140, s: (f) => CU(nEye, f, 140) }],
  4: [{ f: 200, s: (f) => MOCHI_CU(f, 200) }], 5: [{ f: 272, s: (f) => CU(mEye, f, 272, 0.01) }], 6: [{ f: 322, s: (f) => dolly([bEye[0] - 0.18, bEye[1] + 0.1, bEye[2] - 1.8], [bEye[0] - 0.13, bEye[1] + 0.08, bEye[2]], pushK(f, 322, 0.002), { fov: 36 }) }],
  7: [{ f: 362, s: YARN_CAM }], 8: [{ f: 428, s: (f) => MOCHI_CU(f, 428) }], 9: [{ f: 475, s: (f) => POUNCE_CAM(f, 475) }],
  10: [{ f: 548, s: (f) => CU(nEye, f, 548) }], 11: [{ f: 628, s: (f) => CU(bEye, f, 628) }], 12: [{ f: 678, s: (f) => CU(nEye, f, 678, 0.03) }],
  13: [{ f: 715, s: (f) => ENDCAM(f, 715) }],
};
const KICKS: [number, number][] = [[0.05, 0.8], [ALERT, 0.4], [POUNCE_A, 0.4], [L[10], 0.5], [LAND2, 0.8]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 80, cInf: 13, focus: () => mEye }, { f: 140, cInf: 13, focus: () => nEye }, { f: 200, cInf: 8, focus: mochiHead },
  { f: 272, cInf: 13, focus: () => mEye }, { f: 322, cInf: 13, focus: () => bEye }, { f: 362, cInf: 9, focus: () => [0.6, 0.2, 1.75] as V3 },
  { f: 428, cInf: 8, focus: mochiHead }, { f: 475, cInf: 0 }, { f: 548, cInf: 13, focus: () => nEye }, { f: 628, cInf: 13, focus: () => bEye },
  { f: 678, cInf: 13, focus: () => nEye }, { f: 715, cInf: 0 },
];

// ---------------- cast ----------------
const MAYOR: Outfit = { jacket: "#3e6fb5", pants: "#2f3444", boots: INK, hat: "tophat", moustache: "#4a3020", sash: "#e8c45a", buttons: "#e8c45a", build: "stout" };
const NANA: Outfit = { jacket: "#9a7bd0", pants: "#6a5a8a", boots: "#5a3b2a", hat: "bonnet", dress: "#b48ae0", skin: "#f5c9a0" };
const BO: Outfit = { ...KID, jacket: "#2fae6a", cap: "#f0a020" };
const mouthFor = (who: string, t: number, rest: MouthK): MouthK => { const a = talkAt(VV, who, t); return a < 0.18 ? rest : a < 0.55 ? "o" : "O"; };
const bt = (t: number, a: number, b: number) => t >= a && t < b;
const stage = (_id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const freed = t >= POUNCE_A + 0.6 && t < LAND2;
  // Mayor
  const mEx: Expr = t >= LAND2 ? "shock" : freed ? "laugh" : bt(t, ALERT, POUNCE_A) ? "grin" : bt(t, L[1] - 0.3, L[4]) ? "shock" : "nervous";
  out.places.push(person(cam, { i: 31, o: MAYOR, okey: "mayor" } as Who, P_MAYOR[0], P_MAYOR[1], P_MAYOR[2], { side: false, mirror: false },
    { mode: "stand", expr: mEx, mouth: mouthFor("mayor", t, mEx === "laugh" || mEx === "grin" ? "grin" : "wave"), blink: lidAt(t, 31), facing: -1,
      wave: freed ? q(0.9, 20) : undefined }, {}));
  blob(out, P_MAYOR[0], P_MAYOR[1], P_MAYOR[2]);
  // Nana
  const nEx: Expr = bt(t, L[10] - 0.1, L[11]) ? "shock" : t >= LAND2 ? "nervous" : bt(t, L[8], L[10]) ? "stern" : freed ? "smile" : "smile_closed";
  out.places.push(person(cam, { i: 32, o: NANA, okey: "nana" } as Who, P_NANA[0], P_NANA[1], P_NANA[2], { side: false, mirror: false },
    { mode: "stand", expr: nEx, mouth: mouthFor("nana", t, nEx === "shock" ? "O" : nEx === "stern" ? "frown" : "smile"), blink: lidAt(t, 32), facing: 1 }, {}));
  blob(out, P_NANA[0], P_NANA[1], P_NANA[2]);
  // Bo
  const bEx: Expr = bt(t, L[4] - 0.2, L[6]) || bt(t, L[9], L[10]) ? "grin" : freed ? "laugh" : t >= L[10] ? "nervous" : "neutral";
  const holding = bt(t, L[4] - 0.3, ROLL_A);
  out.places.push(person(cam, { i: 33, o: BO, okey: "bo" } as Who, P_BO[0], P_BO[1], P_BO[2], { side: false, mirror: false },
    { mode: "stand", expr: bEx, mouth: mouthFor("bo", t, bEx === "grin" || bEx === "laugh" ? "grin" : "dash"), blink: lidAt(t, 33), facing: 1,
      wave: holding || freed ? q(0.9, 20) : undefined }, {}));
  blob(out, P_BO[0], P_BO[1], P_BO[2], 0.8);
  // yarn: in Bo's raised hand, then rolling across the plaza toward screen left
  if (holding) out.fx.push({ key: "yarn0", cw: 200, ch: 200, draw: (p) => fxYarn(p, 0), x: P_BO[0] - 0.31, y: 1.23, z: P_BO[2] - 0.05, w: 0.16, h: 0.16 });
  else if (bt(t, ROLL_A, ROLL_B + 2.0)) {
    const u = clamp01((t - ROLL_A) / (ROLL_B - ROLL_A)), x = -1.3 + 4.2 * u + (t > ROLL_B ? (t - ROLL_B) * 0.8 : 0);
    const sp = q(t * 8, 4);
    out.fx.push({ key: `yarn${sp}`, cw: 200, ch: 200, draw: (p) => fxYarn(p, sp), x, y: D0 + 0.13, z: 1.75 - 0.05 * u, w: 0.26, h: 0.26 });
  }
  // Mochi
  const tail = q(Math.sin(t * 1.3) * 0.8, 6);
  let st: MS = t < ALERT ? "sleepy" : t < POUNCE_A ? "alert" : "happy";
  const blink = st === "happy" || st === "alert" ? q(lidAt(t, 40), 2) : 0;
  if (t < POUNCE_A) {
    const land = clamp01(t / 0.18), sq = 1 + 0.12 * Math.max(0, 1 - t / 0.35) * Math.sin(t * 40);
    out.fx.push({ key: `mochi|${st}|${blink}|${tail}`, cw: 600, ch: 640, draw: (p) => mochi(p, st, blink, tail), x: HALL.x, y: ROOF_Y + 0.25 + MH / 2 * sq + (1 - land) * 3, z: HALL.z, w: MW / sq, h: MH * sq });
  } else if (t < POUNCE_B + 0.3) {
    st = "pounce"; const u = clamp01((t - POUNCE_A) / (POUNCE_B - POUNCE_A));
    out.fx.push({ key: "mochi|pounce", cw: 600, ch: 640, draw: (p) => mochi(p, "pounce", 0, 0), x: HALL.x + 10 * u, y: ROOF_Y + 3.4 + 2.5 * Math.sin(u * Math.PI) - 3 * u, z: HALL.z - 1.5 * u, w: MW * 1.2, h: MH * 0.8 });
  } else if (t >= LAND2) {
    const ld = clamp01((t - LAND2) / 0.18), sq = 1 + 0.12 * Math.max(0, 1 - (t - LAND2) / 0.35) * Math.sin((t - LAND2) * 40);
    out.fx.push({ key: `mochi|happy|${blink}|${tail}`, cw: 600, ch: 640, draw: (p) => mochi(p, "happy", blink, tail), x: BAKE.x, y: BROOF_Y + 0.22 + MH / 2 * sq + (1 - ld) * 3, z: BAKE.z, w: MW / sq, h: MH * sq });
  }
  if (t < ALERT && t > 3.0) { const u = q(((t - 3.0) * 0.6) % 1, 24); out.fx.push({ key: `zzz${u}`, cw: 200, ch: 200, draw: (p) => fxZzz(p, u), x: HALL.x - 2.2, y: ROOF_Y + MH * 0.95, z: HALL.z - 0.4, w: 1.4, h: 1.4 }); }
  for (const [t0, x, y, z] of [[0.02, HALL.x, ROOF_Y + 0.5, HALL.z - 1.7], [LAND2 + 0.05, BAKE.x, BROOF_Y + 0.4, BAKE.z - 1.5]] as number[][]) {
    const u = (t - t0) / 0.9;
    if (u > 0 && u < 1) { const uq = q(u, 24); out.fx.push({ key: `puff${uq}`, cw: 600, ch: 300, draw: (p) => fxPuff(p, uq), x, y, z, w: 5.5, h: 2.75 }); }
  }
  { const u = (t - ALERT) / 0.6; if (u > 0 && u < 1) { const uq = q(u, 24); const h = mochiHead(); out.fx.push({ key: `burst${uq}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, uq), x: h[0], y: h[1], z: h[2] - 0.4, w: 5.0, h: 5.0 }); } }
  return out;
};

const houses: Film["houses"] = [];
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, 18, Math.PI, 7, 8, [7, 9.8, 8.4][k % 3], k]);
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, -22, 0, 7, 8, [8.4, 7, 9.8][k % 3], k + 2]);
for (const s of [-1, 1]) for (let k = 0; k < 4; k++) houses.push([s * 15, -12 + k * 8.5, s > 0 ? -Math.PI / 2 : Math.PI / 2, 8, 8, [7, 9.8, 8.4][k % 3], k + (s > 0 ? 1 : 4)]);
const trees: Film["trees"] = [["tree_oak", 5.5, 9, 6.5], ["tree_fat", -10, 10, 6], ["plant_bushLarge", 3.2, 5.6, 1.3], ["plant_bushLarge", -3.4, 5.4, 1.3], ["tree-high-round", -9, -8, 7], ["tree_cone", 9, -9, 7]];

export const TINY1: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), pose, houses, trees,
  plaza: [-12, 12, -14, 12],
};
export const TINY1_FRAMES = TOTAL;
