// Fruit drama EP 1 "Orchard Heights: the missing crown" (snip_farming sample, original cast).
// Peaches (queen bee peach) lost her crown; Lemon (brutal truths) blames Banana Bob (clown, juggling); shy Blue: "Lemon? Look up."
// Twist: the crown sat on Lemon's head the whole time (visible in the opening wide = rewatch egg). Cliffhanger: tomorrow's vote.
// Fruit are flat cartoon cards (ink outline) on a picnic blanket in the painted town.
// VISUAL_FX: emissive festoon (bloom) + emissive crown glints, alpha grass tufts, procedural textures (blanket, sign), curl-flow
// particles (pollen + crown sparkle), god rays on the reveal + golden end.
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, q, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, lidAt } from "../cast";
import { Pen } from "../toon";
import { boxGeo, V, lam } from "../build";
import { ctex } from "../paint";
import { Flow } from "../fx/particles";
import { GodRays } from "../fx/godrays";
import { Tufts } from "../fx/grass";
import { Festoon } from "../fx/festoon";
import VO from "./data/fruit1.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const L = VO.lines.map((l) => l.start);
const REVEAL = L[6] + 1.75;           // camera tilts up to the crown after "Look up."
const JUG_A = L[3] - 0.2, JUG_B = L[3] + 2.2;

type FruitK = "peach" | "banana" | "lemon" | "blue";
// x (+x = screen LEFT), z, card w, h (metres)
const POS: Record<FruitK, [number, number, number, number]> = {
  banana: [0.95, 2.15, 0.62, 1.2], peach: [0.25, 1.85, 0.86, 1.0], lemon: [-0.55, 2.05, 0.8, 1.15], blue: [-1.15, 1.75, 0.5, 0.6],
};
const FACE_Y: Record<FruitK, number> = { banana: 0.72, peach: 0.44, lemon: 0.42, blue: 0.23 };   // face height above ground

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 62, light: "day" }, { id: 2, a: 62, b: 125, light: "day" }, { id: 3, a: 125, b: 222, light: "day" },
  { id: 4, a: 222, b: 310, light: "day" }, { id: 5, a: 310, b: 357, light: "day" }, { id: 6, a: 357, b: 427, light: "day" },
  { id: 7, a: 427, b: 495, light: "day" }, { id: 8, a: 495, b: 543, light: "day" }, { id: 9, a: 543, b: 565, light: "day" },
  { id: 10, a: 565, b: 650, light: "day" }, { id: 11, a: 650, b: 754, light: "day" },
  { id: 12, a: 754, b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },
];
const XFADE: Record<number, number> = { 12: 10 };

// ---------------- drawing ----------------
type P2 = [number, number];
type Expr = "angry" | "shock" | "deadpan" | "panic" | "laugh" | "shy" | "smug" | "sheepish" | "neutral";
type Mouth = "rest" | "o" | "O";
const INK = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, px: number, col = "#2c2733") => {
  const g = p.g; g.font = `bold ${px}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y);
};
const face = (p: Pen, cx: number, cy: number, s: number, ex: Expr, m: Mouth, blink: number, look: number, skin: string) => {
  const g = p.g;
  for (const sd of [-1, 1]) {
    const ex0 = cx + sd * 26 * s;
    const ry = (ex === "shock" || ex === "panic" ? 22 : 18) * s;
    p.ell(ex0, cy, 15 * s, ry, "#ffffff", 4);
    p.ell(ex0 + look * 5 * s, cy + 3 * s, 7 * s, 8 * s, INK, 0);
    p.ell(ex0 + look * 5 * s + 2.5 * s, cy, 2.5 * s, 2.5 * s, "#ffffff", 0);
    const lid = blink > 0.5 ? 1 : ex === "deadpan" || ex === "smug" ? 0.45 : ex === "shy" ? 0.2 : 0;
    if (lid > 0) {
      g.save(); g.beginPath(); g.ellipse(ex0, cy, 16 * s, ry + 1, 0, 0, Math.PI * 2); g.clip();
      g.fillStyle = skin; g.fillRect(ex0 - 18 * s, cy - ry - 2, 36 * s, (2 * ry + 2) * lid + 2); g.restore();
      p.stroke([[ex0 - 15 * s, cy - ry + 2 * ry * lid], [ex0 + 15 * s, cy - ry + 2 * ry * lid]], 4 * s, INK);
    }
    // brows
    const by = cy - ry - 10 * s;
    const inner = cx + sd * 12 * s, outer = cx + sd * 42 * s;
    const bi = ex === "angry" ? 10 : ex === "shock" || ex === "panic" ? -10 : ex === "shy" || ex === "sheepish" ? -6 : ex === "deadpan" || ex === "smug" ? 6 : 0;
    const bo = ex === "angry" ? -6 : ex === "shock" || ex === "panic" ? -12 : ex === "shy" || ex === "sheepish" ? 6 : ex === "smug" && sd > 0 ? -10 : 0;
    p.stroke([[inner, by + bi * s], [outer, by + bo * s]], 6 * s, INK);
  }
  const my = cy + 40 * s;
  if (m === "O" || ex === "laugh" || (ex === "shock" && m !== "o")) {
    const big = m === "O" || ex === "laugh" ? 1 : 0.75;
    g.save(); p.ell(cx, my + 4 * s, 18 * s * big, 16 * s * big, "#7a1f2e", 4);
    p.ell(cx, my + 12 * s * big, 10 * s * big, 6 * s * big, "#ff7a8a", 0); g.restore();
  } else if (m === "o") {
    p.ell(cx, my, 9 * s, 9 * s, "#7a1f2e", 4);
  } else {
    const c = ex === "angry" || ex === "panic" || ex === "sheepish" ? -1 : ex === "deadpan" ? 0 : 1;
    const pts: P2[] = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10 - 0.5; pts.push([cx + u * 34 * s, my + c * (1 - 4 * u * u) * 8 * s]); }
    p.stroke(pts, 5 * s, INK);
  }
  if (ex === "shy" || ex === "sheepish" || ex === "angry") { g.globalAlpha = 0.35; for (const sd of [-1, 1]) p.ell(cx + sd * 44 * s, cy + 24 * s, 12 * s, 7 * s, "#ff5a6a", 0); g.globalAlpha = 1; }
};
const limbs = (p: Pen, cx: number, top: number, bot: number, half: number, pose: "hips" | "up" | "down" | "point" | "juggle", ph: number) => {
  for (const sd of [-1, 1]) {
    p.stroke([[cx + sd * 26, bot - 6], [cx + sd * 30, 470]], 9, INK);
    p.ell(cx + sd * 38, 474, 18, 9, INK, 0);
    const sx = cx + sd * half, sy = (top + bot) / 2 + 10;
    let pts: P2[];
    if (pose === "hips") pts = [[sx, sy], [sx + sd * 34, sy + 20], [sx + sd * 6, sy + 44]];
    else if (pose === "up") pts = [[sx, sy], [sx + sd * 30, sy - 40], [sx + sd * 36, sy - 80]];
    else if (pose === "point" && sd < 0) pts = [[sx, sy], [sx - 50, sy - 20], [sx - 96, sy - 30]];
    else if (pose === "juggle") pts = [[sx, sy], [sx + sd * 34, sy + 10], [sx + sd * 46, sy - 18 + 14 * Math.sin(ph + sd)]];
    else pts = [[sx, sy], [sx + sd * 20, sy + 40], [sx + sd * 24, sy + 70]];
    p.stroke(pts, 8, INK);
    const e = pts[pts.length - 1]; p.ell(e[0], e[1], 9, 9, "#ffffff", 4);
  }
};
const crown = (p: Pen, cx: number, by: number, s: number, glint: number) => {
  const w = 70 * s, h = 56 * s;
  p.poly([[cx - w, by], [cx + w, by], [cx + w, by - h], [cx + w * 0.5, by - h * 0.45], [cx, by - h * 1.15], [cx - w * 0.5, by - h * 0.45], [cx - w, by - h]], "#ffc928", 5);
  for (const [dx, col] of [[-0.55, "#e0303a"], [0, "#3a7bd5"], [0.55, "#2f9f5a"]] as [number, string][]) p.ell(cx + dx * w, by - 16 * s, 8 * s, 8 * s, col, 3);
  if (glint > 0) {
    const g = p.g; g.globalAlpha = Math.min(1, glint); g.strokeStyle = "#fffbe0"; g.lineWidth = 6 * s;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * 40 * s, by - 30 * s + Math.sin(a) * 40 * s); g.lineTo(cx + Math.cos(a) * (70 + 30 * glint) * s, by - 30 * s + Math.sin(a) * (70 + 30 * glint) * s); g.stroke(); }
    g.globalAlpha = 1;
  }
};
type FO = { ex: Expr; m: Mouth; blink: number; look: number; ph: number; pose: "hips" | "up" | "down" | "point" | "juggle"; glint?: number };
/** card 400 x 500, feet at y ~ 480 */
const drawPeach = (p: Pen, o: FO) => {
  limbs(p, 200, 150, 400, 128, o.pose, o.ph);
  p.ell(200, 290, 150, 135, "#ffa36b", 6);
  const g = p.g; g.save(); g.beginPath(); g.ellipse(200, 290, 147, 132, 0, 0, Math.PI * 2); g.clip();
  g.globalAlpha = 0.55; p.ell(268, 330, 110, 100, "#ff6f61", 0); g.globalAlpha = 1; g.restore();
  p.stroke([[200, 160], [192, 210], [196, 260]], 5, "#d9774a");
  p.stroke([[200, 160], [206, 126]], 9, "#6b4a2a");
  p.poly([[206, 132], [250, 104], [280, 118], [240, 146]], "#5fae4a", 5);
  face(p, 200, 280, 1.05, o.ex, o.m, o.blink, o.look, "#ffa36b");
};
const drawBanana = (p: Pen, o: FO) => {
  limbs(p, 210, 120, 420, 62, o.pose, o.ph);
  const L1: P2[] = [], R1: P2[] = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16, y = 40 + u * 400, bend = Math.sin(u * Math.PI) * 95, wdt = 14 + Math.sin(u * Math.PI) * 55;
    L1.push([200 - bend - wdt + 20, y]); R1.push([200 - bend + wdt + 20, y]);
  }
  p.poly([...L1, ...R1.reverse()], "#ffd93a", 6);
  p.poly([[166, 40], [196, 40], [192, 14], [172, 14]], "#6b4a2a", 4);
  { const rp: P2[] = []; for (let i = 2; i <= 14; i++) { const u = i / 16; rp.push([232 - Math.sin(u * Math.PI) * 95, 40 + u * 400]); } p.stroke(rp, 4, "#e0b020"); }
  face(p, 172, 200, 0.95, o.ex, o.m, o.blink, o.look, "#ffd93a");
  p.ell(172, 228, 16, 15, "#e0303a", 4);                                  // clown nose
  if (o.pose === "juggle") {
    for (let k = 0; k < 3; k++) { const a = o.ph * 1.3 + k * 2.09, x = 175 + Math.cos(a) * 120, y = 70 - Math.abs(Math.sin(a)) * 50 + 50; p.ell(x, y, 20, 20, "#e0303a", 4); p.stroke([[x, y - 20], [x + 4, y - 30]], 4, "#6b4a2a"); }
  }
};
const drawLemon = (p: Pen, o: FO) => {
  limbs(p, 200, 230, 430, 140, o.pose, o.ph);
  p.ell(338, 330, 30, 22, "#f2d228", 5); p.ell(62, 330, 30, 22, "#f2d228", 5);
  p.ell(200, 330, 150, 118, "#f7e14a", 6);
  const g = p.g; g.globalAlpha = 0.25; for (let k = 0; k < 40; k++) p.ell(110 + (k * 53) % 180, 260 + (k * 37) % 140, 3, 3, "#c9a800", 0); g.globalAlpha = 1;
  crown(p, 200, 222, 0.9, o.glint ?? 0);
  face(p, 200, 318, 1.05, o.ex, o.m, o.blink, o.look, "#f7e14a");
};
const drawBlue = (p: Pen, o: FO) => {
  limbs(p, 200, 200, 400, 120, o.pose, o.ph);
  p.ell(200, 300, 140, 135, "#3f57b8", 6);
  const g = p.g; g.globalAlpha = 0.35; p.ell(150, 240, 50, 36, "#9fb2ff", 0); g.globalAlpha = 1;
  const st: P2[] = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 16 : 36; st.push([200 + Math.cos(a) * r, 176 + Math.sin(a) * r * 0.6]); }
  p.poly(st, "#283a85", 4);
  face(p, 200, 310, 1.1, o.ex, o.m, o.blink, o.look, "#3f57b8");
};
const DRAW: Record<FruitK, (p: Pen, o: FO) => void> = { peach: drawPeach, banana: drawBanana, lemon: drawLemon, blue: drawBlue };
const fxBurst = (p: Pen, u: number) => {
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2, r0 = 40 + 90 * u, r1 = r0 + 50 * (1 - u);
    p.stroke([[150 + r0 * Math.cos(a), 150 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 150 + r1 * Math.sin(a)]], 14 * (1 - 0.6 * u), "#ffd34a");
  }
};

// ---------------- set + VISUAL_FX ----------------
type FxSet = { pollen: Flow; burst: Flow; rays: GodRays; tufts: Tufts; lights: Festoon };
const SETS: FxSet[] = [];
const CROWN_P = V(POS.lemon[0], D0 + 0.75, POS.lemon[1] - 0.05);
const build = (root: THREE.Group) => {
  const blanket = lam("picnicBlanket", () => ({ map: ctex("picnicT", 256, 256, (g) => {
    g.fillStyle = "#fff4ec"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(214,48,64,0.75)"; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 32, 0, 32, 256); g.fillRect(0, i * 32, 256, 32); }
  }) }));
  const wood = lam("signWood", () => ({ map: ctex("signWoodT", 256, 64, (g) => {
    g.fillStyle = "#a8683a"; g.fillRect(0, 0, 256, 64); for (let y = 0; y < 64; y += 16) { g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, y, 256, 3); }
  }) }));
  const add = (gm: THREE.BufferGeometry, m: THREE.Material) => { const me = new THREE.Mesh(gm, m); me.castShadow = true; me.receiveShadow = true; root.add(me); return me; };
  add(boxGeo(V(-1.75, D0, 1.25), V(1.55, D0 + 0.02, 2.65), 1), blanket);
  // ORCHARD HEIGHTS sign on a post (screen left)
  add(boxGeo(V(1.88, D0, 2.95), V(1.96, D0 + 1.6, 3.03), 1), wood);
  const sign = ctex("orchardSign", 360, 150, (g) => {
    g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 360, 150); g.strokeStyle = "#2c2733"; g.lineWidth = 9; g.strokeRect(5, 5, 350, 140);
    g.fillStyle = "#d1462f"; g.font = "bold 50px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ORCHARD", 180, 50);
    g.fillStyle = "#3b8a3a"; g.fillText("HEIGHTS", 180, 104);
  });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.35), new THREE.MeshLambertMaterial({ map: sign }));
  sm.position.set(1.92, D0 + 1.45, 2.9); sm.rotation.y = Math.PI; root.add(sm);
  for (const x of [-2.2, 2.2]) add(boxGeo(V(x - 0.05, D0, 3.55), V(x + 0.05, D0 + 2.7, 3.65), 1), wood);
  const lights = new Festoon(V(-2.2, 2.65, 3.6), V(2.2, 2.65, 3.6), 16, 0.4); root.add(lights.group);
  const spots: [number, number, number][] = [];
  for (let k = 0; k < 26; k++) { const a = k * 2.39996, r = 2.0 + (k % 5) * 0.45; spots.push([Math.cos(a) * r * 1.25, 2.2 + Math.sin(a) * r * 0.9, 0.22 + (k % 3) * 0.08]); }
  const tufts = new Tufts(7, spots.filter(([x, z]) => !(x > -1.9 && x < 1.7 && z > 1.1 && z < 2.8) && z > 0.3)); root.add(tufts.group);
  const pollen = new Flow({ seed: 5, n: 200, box: [-3.2, 3.2, 0.2, 2.8, 0.5, 4.5], life: 9, speed: 0.16, drift: [0.04, 0.05, 0], size: 0.04, color: "#fff6c8", glow: 1.2 });
  const burst = new Flow({ seed: 11, n: 120, box: [CROWN_P.x - 0.35, CROWN_P.x + 0.35, CROWN_P.y - 0.15, CROWN_P.y + 0.45, CROWN_P.z - 0.25, CROWN_P.z - 0.05], life: 2.0, speed: 0.35, drift: [0, 0.25, -0.05], size: 0.04, color: "#fff2b0", glow: 2.6 });
  root.add(pollen.pts, burst.pts);
  const rays = new GodRays(V(1.6, 4.6, 4.6), V(CROWN_P.x, CROWN_P.y - 0.4, CROWN_P.z), { n: 5, width: 0.9, opacity: 0.32, spread: 0.4, color: "#ffe2a8" }); root.add(rays.group);
  SETS.push({ pollen, burst, rays, tufts, lights });
};
const pose = (id: number, t: number) => {
  const rv = clamp01((t - REVEAL) / 0.5) * clamp01((L[8] + 0.6 - t) / 0.6);
  for (const { lights, tufts, pollen, burst, rays } of SETS) {
    lights.update(t, 1 + 0.5 * rv);
    tufts.update(t);
    pollen.update(t, id === 12 ? 1.3 : 0.9);
    burst.update(t, rv);
    rays.update(t, id === 12 ? 0.6 : id === 8 ? rv : 0);
  }
};

// ---------------- cameras ----------------
const eye = (k: FruitK, dy = 0): V3 => [POS[k][0], D0 + FACE_Y[k] + dy, POS[k][1]];
const CU = (k: FruitK, f: number, f0: number, punch = 0, dy = 0, dx = 0) => { const e = eye(k, dy); return dolly([e[0] + dx, e[1] + 0.05, e[2] - 1.5], e, pushK(f, f0, 0.0022, punch, 18), { fov: 36 }); };
const LCU = (f: number, f0: number, punch = 0) => { const e = eye("lemon", -0.06); return dolly([e[0], e[1] + 0.02, e[2] - 1.2], e, pushK(f, f0, 0.0015, punch, 18), { fov: 24 }); };
const WIDE = (f: number, f0: number) => dolly([0.1, 1.45, -3.6], [-0.05, D0 + 0.55, 2.0], pushK(f, f0, 0.0016), { fov: 50 });
const TILT = (f: number): ReturnType<typeof dolly> => {   // lemon CU tilting up to the crown on "look up"
  const u = clamp01((T(f) - REVEAL) / 0.6), e = eye("lemon", -0.06 + 0.32 * (u * u * (3 - 2 * u)));
  return dolly([e[0], e[1] + 0.02 - 0.15 * u, e[2] - 1.2 - 0.6 * u], e, 1, { fov: 24 + 12 * u });
};
const END = (f: number, f0: number) => { const u = clamp01((f - f0 - 120) / 90), e = eye("peach"); const w: V3 = [-0.05, D0 + 0.55, 2.0];
  const look: V3 = [w[0] + (e[0] - w[0]) * u * 0.6, w[1] + (e[1] - w[1]) * u * 0.6, w[2]];
  return dolly([0.1, 1.5, -3.9], look, 1 - 0.35 * (u * u * (3 - 2 * u)) - 0.0004 * (f - f0), { fov: 52 }); };
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => CU("peach", f, 0, 0.008) }], 2: [{ f: 62, s: (f) => WIDE(f, 62) }], 3: [{ f: 125, s: (f) => LCU(f, 125) }],
  4: [{ f: 222, s: (f) => dolly([POS.banana[0] - 0.05, D0 + 0.95, POS.banana[1] - 2.0], eye("banana", 0.05), pushK(f, 222, 0.0018), { fov: 40 }) }],
  5: [{ f: 310, s: (f) => LCU(f, 310, 0.01) }], 6: [{ f: 357, s: (f) => CU("peach", f, 357) }],
  7: [{ f: 427, s: (f) => CU("blue", f, 427, 0, 0.02) }], 8: [{ f: 495, s: TILT }], 9: [{ f: 543, s: (f) => CU("peach", f, 543, 0.03) }],
  10: [{ f: 565, s: (f) => dolly([POS.banana[0] - 0.15, D0 + 0.85, POS.banana[1] - 1.9], eye("banana", 0.0), pushK(f, 565, 0.0018, 0.01, 16), { fov: 40 }) }],
  11: [{ f: 650, s: (f) => CU("peach", f, 650, 0, 0, 0.12) }], 12: [{ f: 754, s: (f) => END(f, 754) }],
};
const KICKS: [number, number][] = [[L[0] + 0.5, 0.35], [REVEAL, 0.45], [L[8], 0.6], [L[10] + 1.6, 0.3]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: 0, cInf: 13, focus: () => eye("peach") }, { f: 62, cInf: 0 }, { f: 125, cInf: 13, focus: () => eye("lemon") },
  { f: 222, cInf: 11, focus: () => eye("banana") }, { f: 310, cInf: 13, focus: () => eye("lemon") }, { f: 357, cInf: 13, focus: () => eye("peach") },
  { f: 427, cInf: 13, focus: () => eye("blue") }, { f: 495, cInf: 12, focus: () => eye("lemon", 0.1) }, { f: 543, cInf: 13, focus: () => eye("peach") },
  { f: 565, cInf: 9, focus: () => eye("banana") }, { f: 650, cInf: 13, focus: () => eye("peach") }, { f: 754, cInf: 0 },
];

// ---------------- cast ----------------
const mouthOf = (who: string, t: number): Mouth => { const a = talkAt(VV, who, t); return a < 0.18 ? "rest" : a < 0.55 ? "o" : "O"; };
const between = (t: number, a: number, b: number) => t >= a && t < b;
const stage = (_id: number, t: number): Stage => {
  const out: Stage = { places: [], fx: [] };
  const ph = q(t * 6, 2);
  // who is talking -> others look at them (look: -1 = screen right... in card space)
  const spk = VV.lines.find((l) => t >= l.start - 0.1 && t < l.end + 0.3)?.who as FruitK | undefined;
  const lookAt = (k: FruitK) => { if (!spk || spk === k || !(spk in POS)) return 0; return POS[spk as FruitK][0] > POS[k][0] ? -1 : 1; };
  const ex: Record<FruitK, Expr> = {
    peach: between(t, L[8] - 0.1, L[9]) ? "shock" : t < L[1] || between(t, L[5], L[6]) || between(t, L[10], L[11]) ? "angry" : t >= L[11] ? "smug" : "neutral",
    banana: between(t, L[3] - 0.2, L[4]) ? "panic" : between(t, L[4], L[6]) ? "sheepish" : between(t, L[9] - 0.1, L[10]) ? "laugh" : t >= L[11] ? "shy" : "neutral",
    lemon: between(t, REVEAL, L[7] + 0.2) ? "shock" : between(t, L[7] + 0.2, TOTAL / FPS) ? "sheepish" : "deadpan",
    blue: t >= REVEAL && t < L[8] ? "shock" : "shy",
  };
  const poseOf: Record<FruitK, FO["pose"]> = {
    peach: t < L[1] || between(t, L[5], L[6]) || t >= L[10] ? "hips" : between(t, L[8] - 0.1, L[9]) ? "up" : "down",
    banana: between(t, JUG_A, JUG_B) ? "juggle" : between(t, L[9], L[10]) ? "point" : "down",
    lemon: between(t, REVEAL, L[7]) ? "up" : "down",
    blue: between(t, L[6], L[7]) ? "point" : "down",
  };
  (Object.keys(POS) as FruitK[]).forEach((k, i) => {
    const o: FO = { ex: ex[k], m: mouthOf(k, t), blink: q(lidAt(t, 30 + i * 7), 2), look: lookAt(k), ph: poseOf[k] === "juggle" ? q(t * 7, 3) : ph, pose: poseOf[k],
      glint: k === "lemon" ? q(clamp01((t - REVEAL) / 0.3) * clamp01((L[8] - t) / 0.4), 6) : 0 };
    const [x, z, w, h] = POS[k];
    const bob = o.ex === "laugh" || o.ex === "panic" ? 0.015 * Math.abs(Math.sin(t * 12)) : 0;
    out.fx.push({ key: `fr_${k}|${JSON.stringify(o)}`, cw: 400, ch: 500, draw: (p) => DRAW[k](p, o), x, y: D0 + h / 2 + q(bob, 200), z, w, h });
  });
  for (const t0 of [REVEAL, L[8]]) {
    const u = (t - t0) / 0.7;
    if (u > 0 && u < 1) { const uq = q(u, 24); out.fx.push({ key: `burst${uq}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, uq), x: CROWN_P.x, y: CROWN_P.y, z: CROWN_P.z - 0.1, w: 0.7, h: 0.7 }); }
  }
  void txt;
  return out;
};

const houses: Film["houses"] = [];
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, 14, Math.PI, 7, 8, [7, 9.8, 8.4][k % 3], k]);
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, -22, 0, 7, 8, [8.4, 7, 9.8][k % 3], k + 2]);
for (const s of [-1, 1]) for (let k = 0; k < 4; k++) houses.push([s * 14, -12 + k * 8.5, s > 0 ? -Math.PI / 2 : Math.PI / 2, 8, 8, [7, 9.8, 8.4][k % 3], k + (s > 0 ? 1 : 4)]);
const trees: Film["trees"] = [["tree_oak", -7, 7, 6.5], ["tree_fat", 7.5, 7.5, 6], ["plant_bushLarge", -4.5, 5, 1.3], ["plant_bushLarge", 4.6, 5.2, 1.3], ["tree-high-round", -9, -8, 7], ["tree_cone", 9, -9, 7]];

export const FRUIT1: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage: (id, t) => stage(id, t), build: (root) => build(root), pose, houses, trees,
  plaza: [-10, 10, -14, 10],
};
export const FRUIT1_FRAMES = TOTAL;
