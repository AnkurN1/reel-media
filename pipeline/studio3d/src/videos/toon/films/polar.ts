// "What colour is the bear?": a bear walks 1 km south, 1 km east, 1 km north and is back where it started. Answer: white (North Pole -> polar bear).
// Same stall set as daughters.ts. A map board stands on the table; it flips to a globe for the reveal; a real white bear pops in at the end.
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, glide, q, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, person, blob, lidAt, Who, custom } from "../cast";
import { Pen, townsfolk, Outfit, Expr, MouthK } from "../toon";
import { fxThink, fxX, bear, BearOpts } from "../critters";
import { boxGeo, V, lam } from "../build";
import { ctex } from "../paint";
import VO from "./data/polar.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const TOP = 0.85, CS = 0.62, CZ = 2.0, FACE = CZ - CS / 2 - 0.012;
const AZ = CZ - 0.36;
const BX = -0.8, BW = 0.8, BH = 1.0, BY = D0 + TOP + BH / 2 + 0.01;   // map board
const LEGS: [number, number][] = [[3.45, 4.8], [5.35, 6.5], [7.05, 8.2]];   // flat map: south, east, north
const QM = 8.95;                                                          // "?!" ends where it started
const FLIP = 31.25;                                                       // board flips to the globe ("The North Pole!")
const GLEGS: [number, number][] = [[32.3, 33.3], [33.85, 34.55], [34.6, 35.45]];
const POLE_T = 35.5;
const BEAR_T = 36.55;                                                     // white bear pops in ("And polar bears are white")
const WRONG = 15.55;
const THINK_A = 19.9, THINK_B = 27.5;
const TRAV_P: V3 = [-2.45, D0, 1.05], GUARD_P: V3 = [0.15, D0, 2.95], BEAR_P: V3 = [2.35, D0, 1.35];
const WHITE = "#f4f2ec", WBELLY = "#e4e8ef";

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 93, light: "day" }, { id: 2, a: 93, b: 258, light: "day" }, { id: 3, a: 258, b: 328, light: "day" },
  { id: 4, a: 328, b: 390, light: "day" }, { id: 5, a: 390, b: 465, light: "day" }, { id: 6, a: 465, b: 489, light: "day" },
  { id: 7, a: 489, b: 597, light: "day" }, { id: 8, a: 597, b: 660, light: "day" }, { id: 9, a: 660, b: 825, light: "day" },
  { id: 10, a: 825, b: 855, light: "day" }, { id: 11, a: 855, b: 933, light: "day" }, { id: 12, a: 933, b: 1092, light: "day" },
  { id: 13, a: 1092, b: 1158, light: "day" }, { id: 14, a: 1158, b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },
];
const XFADE: Record<number, number> = { 14: 10 };

// ---------------- props ----------------
const sign = ctex("riddleSign", 320, 120, (g) => {
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 320, 120);
  g.strokeStyle = "#2c2733"; g.lineWidth = 8; g.strokeRect(4, 4, 312, 112);
  g.fillStyle = "#6a3fb5"; g.font = "bold 58px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("RIDDLES", 160, 64);
});
type P2 = [number, number];
const txt = (p: Pen, s: string, x: number, y: number, px: number, col = "#2c2733", stroke = 0) => {
  const g = p.g; g.font = `bold ${px}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  if (stroke) { g.lineWidth = stroke; g.strokeStyle = "#2c2733"; g.lineJoin = "round"; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y);
};
/** little bear head icon; col = null -> mystery silhouette with "?" */
const bearIcon = (p: Pen, x: number, y: number, r: number, col: string | null) => {
  const c = col ?? "#4a4458";
  p.ell(x - r * 0.72, y - r * 0.72, r * 0.36, r * 0.36, c, 5); p.ell(x + r * 0.72, y - r * 0.72, r * 0.36, r * 0.36, c, 5);
  p.ell(x, y, r, r * 0.92, c, 6);
  if (col) {
    p.ell(x, y + r * 0.32, r * 0.42, r * 0.3, "#ffffff", 4); p.dot(x, y + r * 0.2, r * 0.13);
    p.dot(x - r * 0.38, y - r * 0.18, r * 0.11); p.dot(x + r * 0.38, y - r * 0.18, r * 0.11);
  } else txt(p, "?", x, y + 4, r * 1.3, "#ffd34a");
};
/** path points along a polyline, progress per leg u[k] in 0..1; returns drawn pts + tip */
const partial = (pts: P2[], u: number[]): { segs: P2[][]; tip: P2 } => {
  const segs: P2[][] = []; let tip = pts[0];
  for (let k = 0; k < pts.length - 1; k++) {
    const a = pts[k], b = pts[k + 1], v = clamp01(u[k]);
    if (v <= 0) break;
    tip = [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v];
    segs.push([a, tip]);
  }
  return { segs, tip };
};
const flag = (p: Pen, x: number, y: number) => {
  p.stroke([[x, y], [x, y - 70]], 8);
  p.poly([[x, y - 70], [x + 52, y - 56], [x, y - 42]], "#e0303a", 5);
};
/** flat map board (400 x 500): legs u0..u2, qm = "?!" pop 0..1 */
const fxMap = (p: Pen, u0: number, u1: number, u2: number, qm: number) => {
  p.poly([[8, 8], [392, 8], [392, 492], [8, 492]], "#f4ecd8", 9);
  p.poly([[28, 70], [372, 70], [372, 472], [28, 472]], "#dff0e0", 5);
  const g = p.g; g.strokeStyle = "rgba(60,90,70,0.18)"; g.lineWidth = 3;
  for (let x = 68; x < 372; x += 48) { g.beginPath(); g.moveTo(x, 72); g.lineTo(x, 470); g.stroke(); }
  for (let y = 110; y < 472; y += 48) { g.beginPath(); g.moveTo(30, y); g.lineTo(370, y); g.stroke(); }
  txt(p, "THE BEAR'S WALK", 200, 40, 34, "#6a3fb5");
  // compass
  p.ell(330, 120, 30, 30, "#ffffff", 4); txt(p, "N", 330, 104, 22, "#e0303a"); p.stroke([[330, 112], [330, 134]], 5);
  const P0: P2 = [125, 150], P1: P2 = [125, 360], P2_: P2 = [275, 360], P3: P2 = [275, 150];
  flag(p, P0[0] - 2, P0[1] + 4);
  const { segs, tip } = partial([P0, P1, P2_, P3], [u0, u1, u2]);
  for (const s of segs) p.line(s, "#e0303a", 14);
  if (u0 >= 1) { txt(p, "1 KM", 76, 240, 21); txt(p, "SOUTH", 76, 266, 21); }
  if (u1 >= 1) txt(p, "1 KM EAST", 200, 400, 24);
  if (u2 >= 1) { txt(p, "1 KM", 324, 240, 21); txt(p, "NORTH", 324, 266, 21); }
  if (qm > 0) {
    g.setLineDash([14, 12]); g.strokeStyle = "#6a3fb5"; g.lineWidth = 7;
    g.beginPath(); g.moveTo(P3[0], P3[1] - 10); g.quadraticCurveTo(205, 70, P0[0] + 22, P0[1] - 10); g.stroke(); g.setLineDash([]);
    txt(p, "?!", 205, 230, 120 * Math.min(1.15, qm), "#ffd34a", 12);
  }
  bearIcon(p, tip[0], tip[1], 30, null);
};
/** globe board (400 x 500): legs v0..v2 from the North Pole; pole = white bear arrives 0..1 */
const fxGlobe = (p: Pen, v0: number, v1: number, v2: number, pole: number) => {
  p.poly([[8, 8], [392, 8], [392, 492], [8, 492]], "#f4ecd8", 9);
  txt(p, "NORTH POLE", 200, 42, 40, "#6a3fb5");
  const cx = 200, cy = 300, R = 165;
  p.ell(cx, cy, R, R, "#4aa3e0", 8);
  p.ell(cx, cy - 92, 120, 62, "#ffffff", 5);                       // ice cap seen from slightly above
  p.ell(cx - 70, cy + 60, 50, 34, "#6cc070", 4); p.ell(cx + 80, cy + 95, 40, 26, "#6cc070", 4);
  const g = p.g; g.strokeStyle = "rgba(30,50,90,0.25)"; g.lineWidth = 3;
  g.beginPath(); g.ellipse(cx, cy - 30, 150, 46, 0, 0, Math.PI * 2); g.stroke();
  const PO: P2 = [cx, cy - 118], A: P2 = [cx - 78, cy - 52], B: P2 = [cx + 78, cy - 52];
  // south leg (meridian), east leg (arc of a latitude circle), north leg back to the pole
  const pts: P2[] = [];
  const legs: P2[] = [];
  const s0 = clamp01(v0), s1 = clamp01(v1), s2 = clamp01(v2);
  let tip: P2 = PO;
  if (s0 > 0) { tip = [PO[0] + (A[0] - PO[0]) * s0, PO[1] + (A[1] - PO[1]) * s0]; p.line([PO, tip], "#e0303a", 12); }
  if (s1 > 0) {
    const arc: P2[] = []; const n = Math.max(2, Math.round(24 * s1));
    for (let k = 0; k <= n; k++) { const a = Math.PI - Math.PI * s1 * (k / n); arc.push([cx + 78 * Math.cos(a), cy - 52 + 26 * Math.sin(a)]); }
    p.line(arc, "#e0303a", 12); tip = arc[arc.length - 1];
  }
  if (s2 > 0) { tip = [B[0] + (PO[0] - B[0]) * s2, B[1] + (PO[1] - B[1]) * s2]; p.line([B, tip], "#e0303a", 12); }
  void pts; void legs;
  flag(p, PO[0] + 4, PO[1] + 2);
  if (s0 >= 1) txt(p, "S", (PO[0] + A[0]) / 2 - 26, (PO[1] + A[1]) / 2, 30, "#2c2733", 6);
  if (s1 >= 1) txt(p, "E", cx, cy - 2, 30, "#2c2733", 6);
  if (s2 >= 1) txt(p, "N", (PO[0] + B[0]) / 2 + 26, (PO[1] + B[1]) / 2, 30, "#2c2733", 6);
  if (pole > 0) { bearIcon(p, PO[0], PO[1] - 6, 30 * (0.6 + 0.6 * Math.min(1, pole)), "#ffffff"); txt(p, "WHITE!", 200, 470, 44 * Math.min(1, pole), "#ffffff", 10); }
  else bearIcon(p, tip[0], tip[1], 26, "#ffffff");
};
/** speech bubble (360 x 220) */
const fxGuess = (p: Pen) => {
  p.poly([[20, 20], [340, 20], [340, 160], [120, 160], [70, 205], [80, 160], [20, 160]], "#ffffff", 8);
  const g = p.g; g.fillStyle = "#8a5a35"; g.font = "bold 76px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("BROWN!", 180, 94);
};
/** sparkle burst (300 x 300), u = 0..1 */
const fxBurst = (p: Pen, u: number) => {
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2, r0 = 40 + 90 * u, r1 = r0 + 50 * (1 - u);
    p.stroke([[150 + r0 * Math.cos(a), 150 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 150 + r1 * Math.sin(a)]], 14 * (1 - 0.6 * u), "#ffd34a");
  }
};

const build = (root: THREE.Group) => {
  const wood = lam("tableWood", () => ({ map: ctex("tableWoodT", 256, 64, (g) => {
    g.fillStyle = "#a8683a"; g.fillRect(0, 0, 256, 64);
    for (let y = 0; y < 64; y += 16) { g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, y, 256, 3); }
  }) }));
  const crate = lam("crateWood", () => ({ map: ctex("crateWoodT", 128, 128, (g) => {
    g.fillStyle = "#c99a5e"; g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#8a5a2e"; for (const y of [0, 42, 84]) g.fillRect(0, y, 128, 6);
    g.fillRect(0, 0, 8, 128); g.fillRect(120, 0, 8, 128);
  }) }));
  const add = (g: THREE.BufferGeometry, m: THREE.Material) => { const me = new THREE.Mesh(g, m); me.castShadow = true; me.receiveShadow = true; root.add(me); return me; };
  add(boxGeo(V(-1.7, D0 + TOP - 0.08, CZ - 0.5), V(1.7, D0 + TOP, CZ + 0.5), 1), wood);
  for (const [x, z] of [[-1.55, CZ - 0.4], [1.55, CZ - 0.4], [-1.55, CZ + 0.4], [1.55, CZ + 0.4]]) add(boxGeo(V(x - 0.06, D0, z - 0.06), V(x + 0.06, D0 + TOP - 0.08, z + 0.06), 1), wood);
  const cx = 1.15;
  add(boxGeo(V(cx - CS / 2, D0 + TOP, CZ - CS / 2 + 0.1), V(cx + CS / 2, D0 + TOP + CS, CZ + CS / 2 + 0.1), 1), crate);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.19), new THREE.MeshLambertMaterial({ map: sign }));
  m.position.set(cx, D0 + TOP + CS * 0.55, FACE + 0.1); m.rotation.y = Math.PI; root.add(m);
};

// ---------------- cameras ----------------
const trEye: V3 = [TRAV_P[0], 1.55, TRAV_P[2]], gEye: V3 = [GUARD_P[0], 1.72, GUARD_P[2]];
const board: V3 = [BX, BY, AZ];
const WIDE = (f: number, f0: number) => dolly([-1.1, 1.9, -4.3], [-1.1, 1.3, 2.0], pushK(f, f0, 0.0014), { fov: 58 });
const GCL = (f: number, f0: number) => dolly([-0.15, 1.74, 0.6], gEye, pushK(f, f0, 0.0022, 0.008, 18), { fov: 34 });
const TCL = (f: number, f0: number, punch = 0) => dolly([-2.05, 1.6, -1.0], trEye, pushK(f, f0, 0.002, punch, 22), { fov: 34 });
const MAP = (f: number, f0: number) => dolly([BX, BY + 0.02, AZ - 2.35], [BX, BY, AZ], pushK(f, f0, 0.0006), { fov: 40 });
const MED = (f: number, f0: number) => dolly([-0.35, 1.55, AZ - 3.6], [-0.35, 1.38, AZ + 0.4], pushK(f, f0, 0.0012), { fov: 50 });
const S9 = (f: number) => dolly([-2.05, 1.6, -1.2], trEye, Math.exp(-0.0024 * (f - 660)), { fov: 36 });
const HOLD = (f: number, f0: number) => dolly([-2.2, 1.68, -1.25], [TRAV_P[0] - 0.22, 1.66, TRAV_P[2]], pushK(f, f0, 0.002, 0.007, 20), { fov: 40 });
const BEARCAM = (f: number, f0: number) => dolly([2.0, 1.45, -2.6], [2.0, 1.15, 1.6], pushK(f, f0, 0.0016, 0.006, 16), { fov: 50 });
const WIDE2 = (f: number, f0: number) => dolly([0.0, 1.75, -6.6], [0.0, 1.45, 2.0], pushK(f, f0, 0.0008), { fov: 70 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => WIDE(f, 0) }], 2: [{ f: 93, s: (f) => MAP(f, 93) }], 3: [{ f: 258, s: (f) => GCL(f, 258) }], 4: [{ f: 328, s: (f) => MED(f, 328) }],
  5: [{ f: 390, s: (f) => TCL(f, 390) }], 6: [{ f: 465, s: (f) => GCL(f, 465) }], 7: [{ f: 489, s: (f) => MAP(f, 489) }],
  8: [{ f: 597, s: (f) => WIDE(f, 597) }], 9: [{ f: 660, s: S9 }], 10: [{ f: 825, s: (f) => WIDE(f, 825) }],
  11: [{ f: 855, s: (f) => HOLD(f, 855) }], 12: [{ f: 933, s: (f) => MAP(f, 933) }], 13: [{ f: 1092, s: (f) => BEARCAM(f, 1092) }],
  14: [{ f: 1158, s: (f) => WIDE2(f, 1158) }],
};
const KICKS: [number, number][] = [[WRONG, 0.6], [27.55, 0.5], [FLIP, 0.55], [BEAR_T, 0.5], [QM, 0.35]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 93, cInf: 10, focus: () => board }, { f: 258, cInf: 14, focus: () => gEye }, { f: 328, cInf: 4, focus: () => board },
  { f: 390, cInf: 14, focus: () => trEye }, { f: 465, cInf: 14, focus: () => gEye }, { f: 489, cInf: 10, focus: () => board },
  { f: 597, cInf: 0 }, { f: 660, cInf: 13, focus: () => trEye }, { f: 825, cInf: 0 }, { f: 855, cInf: 12, focus: () => trEye },
  { f: 933, cInf: 10, focus: () => board }, { f: 1092, cInf: 8, focus: () => [BEAR_P[0], 1.2, BEAR_P[2]] }, { f: 1158, cInf: 0 },
];

// ---------------- cast ----------------
const GUARD: Outfit = { ...townsfolk(2), jacket: "#6a3fb5", hat: "tophat", moustache: "#2a201a" };
const TRAV: Outfit = { jacket: "#2f8f8a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#3a2a20", skin: "#e8b48a" };
const mouthFor = (who: string, t: number, rest: MouthK): MouthK => { const a = talkAt(VV, who, t); return a < 0.18 ? rest : a < 0.55 ? "o" : "O"; };
const pop = (t: number, t0: number) => { const u = clamp01((t - t0) / 0.25); if (u <= 0) return 0; const x = u - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };
const legU = (t: number, [a, b]: [number, number]) => q(glide((t - a) / (b - a)), 16);
const stage = (_id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const think = t >= THINK_A && t < THINK_B;
  const solved = t >= FLIP - 0.6;
  const tExpr: Expr = solved ? "grin" : t >= 27.6 ? "neutral" : think || (t > 15.6 && t < 19.9) ? "nervous" : t > 13.0 && t < 15.5 ? "grin" : "neutral";
  const rest: MouthK = tExpr === "grin" ? "grin" : tExpr === "nervous" ? "wave" : "dash";
  const wv = solved ? q(0.9 * clamp01((t - FLIP + 0.6) / 0.25), 20) : undefined;
  out.places.push(person(cam, { i: 21, o: TRAV, okey: "trav" } as Who, TRAV_P[0], TRAV_P[1], TRAV_P[2], { side: false, mirror: false },
    { mode: "stand", expr: tExpr, mouth: mouthFor("traveler", t, rest), blink: lidAt(t, 21), look: think ? q(Math.sin((t - THINK_A) * 2.2), 4) : 0,
      wave: wv, facing: 1 }, {}));
  blob(out, TRAV_P[0], TRAV_P[1], TRAV_P[2]);
  const gExpr: Expr = t > 38.6 ? "laugh" : t > 36.5 ? "grin" : (t > 15.5 && t < 16.8) ? "grin" : "stern";
  out.places.push(person(cam, { i: 12, o: GUARD, okey: "g" } as Who, GUARD_P[0], GUARD_P[1], GUARD_P[2], { side: false, mirror: false },
    { mode: "stand", expr: gExpr, mouth: mouthFor("guard", t, gExpr === "stern" ? "frown" : "smirk"), blink: lidAt(t, 12), facing: -1 }, {}));
  blob(out, GUARD_P[0], GUARD_P[1], GUARD_P[2]);
  // the board: flat map, then a flip to the globe
  {
    const u = clamp01((t - FLIP) / 0.36);
    const front = u >= 0.5;
    let w = BW * Math.max(0.04, Math.abs(Math.cos(Math.PI * u))), h = BH;
    if (front) { const g = 1 + 0.08 * Math.max(0, 1 - (t - FLIP - 0.18) / 0.5); w *= g; h *= g; }
    if (!front) {
      const a = legU(t, LEGS[0]), b = legU(t, LEGS[1]), c = legU(t, LEGS[2]), m = t < QM ? 0 : q(pop(t, QM), 12);
      out.fx.push({ key: `map${a}|${b}|${c}|${m}`, cw: 400, ch: 500, draw: (p) => fxMap(p, a, b, c, m), x: BX, y: BY, z: AZ, w, h });
    } else {
      const a = legU(t, GLEGS[0]), b = legU(t, GLEGS[1]), c = legU(t, GLEGS[2]), m = t < POLE_T ? 0 : q(pop(t, POLE_T), 12);
      out.fx.push({ key: `globe${a}|${b}|${c}|${m}`, cw: 400, ch: 500, draw: (p) => fxGlobe(p, a, b, c, m), x: BX, y: BY, z: AZ, w, h });
    }
  }
  for (const t0 of [FLIP + 0.15, POLE_T]) {
    const u = (t - t0) / 0.7;
    if (u > 0 && u < 1) { const uq = q(u, 24); out.fx.push({ key: `burst${uq}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, uq), x: BX, y: BY + 0.2, z: AZ - 0.02, w: 0.7, h: 0.7 }); }
  }
  // the wrong guess bubble + red X
  const BUB: V3 = [TRAV_P[0] + 0.13, 1.99, TRAV_P[2] - 0.05];
  if (t >= 14.3 && t < 17.0) {
    const k = pop(t, 14.3) * clamp01((17.0 - t) / 0.25);
    out.fx.push({ key: "brown", cw: 360, ch: 220, draw: fxGuess, x: BUB[0], y: BUB[1], z: BUB[2], w: 0.34 * k, h: 0.208 * k });
  }
  { const k = pop(t, WRONG); if (k > 0.01 && t < WRONG + 1.4) out.fx.push({ key: "X", cw: 200, ch: 200, draw: fxX, x: BUB[0], y: BUB[1], z: BUB[2] - 0.02, w: 0.24 * k, h: 0.24 * k }); }
  if (think) { const u = q(((t - THINK_A) * 0.8) % 1, 24); out.fx.push({ key: `think${u}`, cw: 300, ch: 300, draw: (p) => fxThink(p, u), x: TRAV_P[0], y: 2.45, z: TRAV_P[2] - 0.05, w: 0.75, h: 0.75 }); }
  // the real white bear pops in
  if (t >= BEAR_T) {
    const k = Math.max(0.05, pop(t, BEAR_T));
    const wave = t > BEAR_T + 0.6 ? q(0.5 + 0.5 * Math.sin((t - BEAR_T) * 6), 8) : 0;
    const o: BearOpts = { v: 0, mode: "stand", expr: "happy", mouth: talkAt(VV, "guard", t) > 99 ? "o" : "smile", fur: WHITE, belly: WBELLY, blink: lidAt(t, 33), arm: wave };
    out.places.push(custom(cam, "bear", o as Record<string, unknown>, BEAR_P[0], D0, BEAR_P[2], (p, light) => bear(p, o, light), 0.85 * k));
    blob(out, BEAR_P[0], D0, BEAR_P[2], 1.15 * k);
    const u = (t - BEAR_T) / 0.7;
    if (u > 0 && u < 1) { const uq = q(u, 24); out.fx.push({ key: `burst${uq}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, uq), x: BEAR_P[0], y: 1.2, z: BEAR_P[2] - 0.1, w: 1.4, h: 1.4 }); }
  }
  return out;
};

const houses: Film["houses"] = [];
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, 14, Math.PI, 7, 8, [7, 9.8, 8.4][k % 3], k]);
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, -22, 0, 7, 8, [8.4, 7, 9.8][k % 3], k + 2]);
for (const s of [-1, 1]) for (let k = 0; k < 4; k++) houses.push([s * 14, -12 + k * 8.5, s > 0 ? -Math.PI / 2 : Math.PI / 2, 8, 8, [7, 9.8, 8.4][k % 3], k + (s > 0 ? 1 : 4)]);
const trees: Film["trees"] = [["tree_oak", -7, 7, 6.5], ["tree_fat", 7.5, 7.5, 6], ["plant_bushLarge", -4.5, 5, 1.3], ["plant_bushLarge", 4.6, 5.2, 1.3], ["tree-high-round", -9, -8, 7], ["tree_cone", 9, -9, 7]];

export const POLAR: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), houses, trees,
  plaza: [-10, 10, -14, 10],
};
export const POLAR_FRAMES = TOTAL;
