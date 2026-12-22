// "The Fifth Daughter": a riddle-stall keeper's classic. Mary's father has five daughters: Nana, Nene, Nini, Nono... and?
// Same stall set as apples.ts (table at z = 2 facing -z). Name cards stand on the table front. Times = seconds of voice (data/daughters.json).
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, glide, q, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, person, blob, lidAt, Who } from "../cast";
import { Pen, townsfolk, Outfit, Expr, MouthK } from "../toon";
import { fxThink, fxX, fxCoins } from "../critters";
import { boxGeo, V, lam } from "../build";
import { ctex } from "../paint";
import VO from "./data/daughters.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const TOP = 0.85, CS = 0.62, CZ = 2.0, FACE = CZ - CS / 2 - 0.012;
const CW = 0.3, CH = 0.4;
const CY = D0 + TOP + CH / 2 + 0.01, AZ = CZ - 0.36;
// +x is screen LEFT, so Nana (read first) has the largest x; the mystery card sits nearest the traveler (screen right)
const CX = [0.2, -0.2, -0.6, -1.0, -1.4];
const NAMES = ["NANA", "NENE", "NINI", "NONO"];
const POP = [8.18, 8.85, 9.51, 10.15, 11.7];   // each card pops as it is named; "?" on "fifth daughter"
const RECAP = [32.77, 33.23, 33.77, 34.17, 34.7];
const FLIP = 32.0;                               // "...is Mary!" -> the ? card flips to MARY
const WRONG = [15.24, 17.76];
const THINK_A = 21.05, THINK_B = 28.6;
const COINS = 39.35;
const TRAV_P: V3 = [-2.45, D0, 1.05], GUARD_P: V3 = [0.15, D0, 2.95];

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 101, light: "day" }, { id: 2, a: 101, b: 240, light: "day" }, { id: 3, a: 240, b: 345, light: "day" },
  { id: 4, a: 345, b: 388, light: "day" }, { id: 5, a: 388, b: 457, light: "day" }, { id: 6, a: 457, b: 481, light: "day" },
  { id: 7, a: 481, b: 532, light: "day" }, { id: 8, a: 532, b: 563, light: "day" }, { id: 9, a: 563, b: 632, light: "day" },
  { id: 10, a: 632, b: 860, light: "day" }, { id: 11, a: 860, b: 890, light: "day" }, { id: 12, a: 890, b: 950, light: "day" },
  { id: 13, a: 950, b: 1000, light: "day" }, { id: 14, a: 1000, b: 1128, light: "day" }, { id: 15, a: 1128, b: 1180, light: "day" },
  { id: 16, a: 1180, b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },
];
const XFADE: Record<number, number> = { 16: 10 };

// ---------------- props ----------------
const sign = ctex("riddleSign", 320, 120, (g) => {
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 320, 120);
  g.strokeStyle = "#2c2733"; g.lineWidth = 8; g.strokeRect(4, 4, 312, 112);
  g.fillStyle = "#6a3fb5"; g.font = "bold 58px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("RIDDLES", 160, 64);
});
const HAIR = ["#5a3b2a", "#e0b040", "#2a201a", "#b5502c"];
const BG = ["#ffd9e2", "#d9ecff", "#e2f5d4", "#fff0c9"];
/** a daughter's name card (240 x 320): little portrait + name */
const fxCard = (p: Pen, k: number, name: string, gold = false) => {
  const g = p.g;
  p.poly([[10, 10], [230, 10], [230, 310], [10, 310]], gold ? "#ffd34a" : "#fbf6ea", 9);
  p.poly([[30, 30], [210, 30], [210, 200], [30, 200]], gold ? "#fff3b8" : BG[k % 4], 6);
  const hc = gold ? "#7a3a1a" : HAIR[k % 4];
  p.ell(120, 120, 62, 66, hc, 7);                          // hair back
  p.ell(120, 128, 46, 50, "#f5c9a0", 6);                   // face
  p.ell(120, 92, 50, 26, hc, 0, 180, 360);                 // fringe
  p.dot(103, 128, 6); p.dot(137, 128, 6);
  p.arc(120, 146, 14, 9, 20, 160, 5);
  p.ell(92, 146, 8, 5, "#ff9c9c", 0); p.ell(148, 146, 8, 5, "#ff9c9c", 0);
  if (gold) { p.ell(150, 70, 24, 14, "#e0303a", 5); p.ell(100, 70, 24, 14, "#e0303a", 5); p.ell(125, 72, 9, 9, "#e0303a", 4); }
  g.fillStyle = gold ? "#c0303a" : "#2c2733"; g.font = "bold 58px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(name, 120, 258);
};
/** card back with a big question mark (240 x 320) */
const fxBack = (p: Pen) => {
  const g = p.g;
  p.poly([[10, 10], [230, 10], [230, 310], [10, 310]], "#6a3fb5", 9);
  p.poly([[26, 26], [214, 26], [214, 294], [26, 294]], null, 5);
  g.fillStyle = "#ffd34a"; g.font = "bold 200px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 12; g.strokeStyle = "#2c2733"; g.strokeText("?", 120, 170); g.fillText("?", 120, 170);
};
/** speech bubble with the wrong guess (360 x 220) */
const fxGuess = (p: Pen) => {
  const g = p.g;
  p.poly([[20, 20], [340, 20], [340, 160], [120, 160], [70, 205], [80, 160], [20, 160]], "#ffffff", 8);
  g.fillStyle = "#2c2733"; g.font = "bold 84px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("NUNU?", 180, 94);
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
const cardAt = (i: number): V3 => [CX[i], CY, AZ];
const WIDE = (f: number, f0: number) => dolly([-1.1, 1.9, -4.3], [-1.1, 1.3, 2.0], pushK(f, f0, 0.0014), { fov: 58 });
const GCL = (f: number, f0: number) => dolly([-0.15, 1.74, 0.6], gEye, pushK(f, f0, 0.0022, 0.008, 18), { fov: 34 });
const TCL = (f: number, f0: number, punch = 0) => dolly([-2.05, 1.6, -1.0], trEye, pushK(f, f0, 0.002, punch, 22), { fov: 34 });
// all five cards + the keeper behind them
const CARDS = (f: number, f0: number, rate = 0.0012) => dolly([-0.6, 1.5, AZ - 3.5], [-0.6, 1.22, AZ], pushK(f, f0, rate), { fov: 58 });
// tracking pan along the cards as each name is said
const PAN = (f: number) => {
  const t = T(f);
  let x = CX[0];
  for (let i = 1; i < 4; i++) x += (CX[i] - CX[i - 1]) * glide((t - (POP[i] - 0.25)) / 0.45);
  return dolly([x, 1.32, AZ - 1.55], [x, CY + 0.02, AZ], pushK(f, 240, 0.0008), { fov: 40 });
};
const S9 = (f: number) => dolly([-2.05, 1.6, -1.2], trEye, Math.exp(-0.0024 * (f - 563)), { fov: 36 });
const HOLD = (f: number, f0: number) => dolly([-2.2, 1.68, -1.25], [TRAV_P[0] - 0.22, 1.66, TRAV_P[2]], pushK(f, f0, 0.002, 0.007, 20), { fov: 40 });
const QCL = (f: number) => dolly([CX[4] + 0.05, 1.3, AZ - 1.4], [CX[4], CY + 0.02, AZ], pushK(f, 950, 0.002), { fov: 40 });
const S16b = (f: number) => dolly([4, 6, -9], [-0.5, 1.0, 2], pushK(f, 1230, 0.001), { fov: 44 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => WIDE(f, 0) }], 2: [{ f: 101, s: (f) => GCL(f, 101) }], 3: [{ f: 240, s: PAN }], 4: [{ f: 345, s: (f) => CARDS(f, 345) }],
  5: [{ f: 388, s: (f) => TCL(f, 388) }], 6: [{ f: 457, s: (f) => GCL(f, 457) }], 7: [{ f: 481, s: (f) => TCL(f, 481, 0.006) }],
  8: [{ f: 532, s: (f) => GCL(f, 532) }], 9: [{ f: 563, s: (f) => CARDS(f, 563, 0.0022) }], 10: [{ f: 632, s: S9 }],
  11: [{ f: 860, s: (f) => WIDE(f, 860) }], 12: [{ f: 890, s: (f) => HOLD(f, 890) }], 13: [{ f: 950, s: QCL }],
  14: [{ f: 1000, s: (f) => CARDS(f, 1000) }], 15: [{ f: 1128, s: (f) => GCL(f, 1128) }],
  16: [{ f: 1180, s: (f) => WIDE(f, 1180) }, { f: 1230, dur: 110, s: S16b }],
};
const KICKS: [number, number][] = [[WRONG[0], 0.6], [WRONG[1], 0.6], [28.65, 0.5], [FLIP, 0.55], [POP[4], 0.3]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 101, cInf: 14, focus: () => gEye }, { f: 240, cInf: 10, focus: () => cardAt(1) }, { f: 345, cInf: 4, focus: () => cardAt(2) },
  { f: 388, cInf: 14, focus: () => trEye }, { f: 457, cInf: 14, focus: () => gEye }, { f: 481, cInf: 14, focus: () => trEye }, { f: 532, cInf: 14, focus: () => gEye },
  { f: 563, cInf: 4, focus: () => cardAt(2) }, { f: 632, cInf: 13, focus: () => trEye }, { f: 860, cInf: 0 }, { f: 890, cInf: 12, focus: () => trEye },
  { f: 950, cInf: 10, focus: () => cardAt(4) }, { f: 1000, cInf: 4, focus: () => cardAt(2) }, { f: 1128, cInf: 14, focus: () => gEye },
  { f: 1180, cInf: 3 }, { f: 1230, dur: 110, cInf: 0 },
];

// ---------------- cast ----------------
const GUARD: Outfit = { ...townsfolk(2), jacket: "#6a3fb5", hat: "tophat", moustache: "#2a201a" };
const TRAV: Outfit = { jacket: "#2f8f8a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#3a2a20", skin: "#e8b48a" };
const mouthFor = (who: string, t: number, rest: MouthK): MouthK => { const a = talkAt(VV, who, t); return a < 0.18 ? rest : a < 0.55 ? "o" : "O"; };
const pop = (t: number, t0: number) => { const u = clamp01((t - t0) / 0.25); if (u <= 0) return 0; const x = u - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };
const bump = (t: number, t0: number) => { const u = (t - t0) / 0.35; return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const stage = (_id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const think = t >= THINK_A && t < THINK_B;
  const solved = t >= FLIP - 0.1;
  const tExpr: Expr = solved ? "grin" : t >= 28.7 ? "neutral" : think || (t > 15.3 && t < 21.0) ? "nervous" : t > 12.9 && t < 15.2 ? "grin" : "neutral";
  const rest: MouthK = tExpr === "grin" ? "grin" : tExpr === "nervous" ? "wave" : "dash";
  const wv = solved ? q(0.9 * clamp01((t - FLIP + 0.1) / 0.25), 20) : undefined;
  out.places.push(person(cam, { i: 21, o: TRAV, okey: "trav" } as Who, TRAV_P[0], TRAV_P[1], TRAV_P[2], { side: false, mirror: false },
    { mode: "stand", expr: tExpr, mouth: mouthFor("traveler", t, rest), blink: lidAt(t, 21), look: think ? q(Math.sin((t - THINK_A) * 2.2), 4) : 0,
      wave: wv, facing: 1 }, {}));
  blob(out, TRAV_P[0], TRAV_P[1], TRAV_P[2]);
  const gExpr: Expr = t > 37.5 ? "laugh" : t > 29.5 ? "grin" : (t > 15.2 && t < 16.4) || (t > 17.7 && t < 18.9) ? "grin" : "stern";
  out.places.push(person(cam, { i: 12, o: GUARD, okey: "g" } as Who, GUARD_P[0], GUARD_P[1], GUARD_P[2], { side: false, mirror: false },
    { mode: "stand", expr: gExpr, mouth: mouthFor("guard", t, gExpr === "stern" ? "frown" : "smirk"), blink: lidAt(t, 12), facing: -1 }, {}));
  blob(out, GUARD_P[0], GUARD_P[1], GUARD_P[2]);
  // name cards
  CX.forEach((x, i) => {
    const k = pop(t, POP[i]);
    if (k <= 0.01) return;
    const b = bump(t, RECAP[i]);
    const s = k * (1 + 0.18 * b);
    let w = CW * s, h = CH * s, y = CY + 0.06 * b, key: string, draw: (p: Pen) => void;
    if (i < 4) { key = `card${i}`; draw = (p) => fxCard(p, i, NAMES[i]); }
    else {
      const u = clamp01((t - FLIP) / 0.36);
      const front = u >= 0.5;
      w *= Math.max(0.04, Math.abs(Math.cos(Math.PI * u)));
      if (front) { const g = 1 + 0.12 * Math.max(0, 1 - (t - FLIP - 0.18) / 0.5); w *= g; h *= g; }
      key = front ? "cardMary" : "cardBack"; draw = front ? (p) => fxCard(p, 4, "MARY", true) : fxBack;
    }
    out.fx.push({ key, cw: 240, ch: 320, draw, x, y, z: AZ, w, h });
  });
  // sparkle burst on the reveal and on "and Mary"
  for (const t0 of [FLIP + 0.15, RECAP[4]]) {
    const u = (t - t0) / 0.7;
    if (u > 0 && u < 1) { const uq = q(u, 24); out.fx.push({ key: `burst${uq}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, uq), x: CX[4], y: CY, z: AZ + 0.02, w: 0.62, h: 0.62 }); }
  }
  // the wrong guess bubble beside the traveler's head (inside the close-up), stamped with a red X on each "Wrong!"
  const BUB: V3 = [TRAV_P[0] + 0.13, 1.99, TRAV_P[2] - 0.05];
  for (const [a, b] of [[14.2, 16.75], [16.95, 19.0]]) {
    if (t < a || t >= b) continue;
    const k = pop(t, a) * clamp01((b - t) / 0.25);
    out.fx.push({ key: "nunu", cw: 360, ch: 220, draw: fxGuess, x: BUB[0], y: BUB[1], z: BUB[2], w: 0.34 * k, h: 0.208 * k });
  }
  WRONG.forEach((t0) => {
    const k = pop(t, t0);
    if (k <= 0.01 || t > t0 + 1.4) return;
    out.fx.push({ key: "X", cw: 200, ch: 200, draw: fxX, x: BUB[0], y: BUB[1], z: BUB[2] - 0.02, w: 0.24 * k, h: 0.24 * k });
  });
  if (think) { const u = q(((t - THINK_A) * 0.8) % 1, 24); out.fx.push({ key: `think${u}`, cw: 300, ch: 300, draw: (p) => fxThink(p, u), x: TRAV_P[0], y: 2.45, z: TRAV_P[2] - 0.05, w: 0.75, h: 0.75 }); }
  // prize coins burst from the keeper's hands
  { const u = (t - COINS) / 1.3; if (u > 0 && u < 1) { const uq = q(u, 30); out.fx.push({ key: `coins${uq}`, cw: 600, ch: 600, draw: (p) => fxCoins(p, uq), x: GUARD_P[0], y: 1.6, z: AZ + 0.3, w: 1.2, h: 1.2 }); } }
  return out;
};

const houses: Film["houses"] = [];
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, 14, Math.PI, 7, 8, [7, 9.8, 8.4][k % 3], k]);
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, -22, 0, 7, 8, [8.4, 7, 9.8][k % 3], k + 2]);
for (const s of [-1, 1]) for (let k = 0; k < 4; k++) houses.push([s * 14, -12 + k * 8.5, s > 0 ? -Math.PI / 2 : Math.PI / 2, 8, 8, [7, 9.8, 8.4][k % 3], k + (s > 0 ? 1 : 4)]);
const trees: Film["trees"] = [["tree_oak", -7, 7, 6.5], ["tree_fat", 7.5, 7.5, 6], ["plant_bushLarge", -4.5, 5, 1.3], ["plant_bushLarge", 4.6, 5.2, 1.3], ["tree-high-round", -9, -8, 7], ["tree_cone", 9, -9, 7]];

export const DAUGHTERS: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), houses, trees,
  plaza: [-10, 10, -14, 10],
};
export const DAUGHTERS_FRAMES = TOTAL;
