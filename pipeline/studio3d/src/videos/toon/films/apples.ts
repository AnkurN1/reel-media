// "How Many Do You Have?": a market merchant's trick question. Three apples, you take away two... how many do YOU have?
// Stall table at z = 2 facing -z (the camera side). Times are seconds of voice (data/apples.json).
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, glide, q, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, person, blob, lidAt, Who } from "../cast";
import { soldier, Outfit, Expr, MouthK } from "../toon";
import { fxApple, fxThink, fxX } from "../critters";
import { boxGeo, V, lam } from "../build";
import { ctex } from "../paint";
import VO from "./data/apples.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const TOP = 0.85, CS = 0.62, CZ = 2.0, FACE = CZ - CS / 2 - 0.012;
const AY = D0 + TOP + 0.13, AZ = CZ - 0.36;
const AX = [-1.25, -0.9, -0.45]; // apples on the table front (apple 2 stays)
const TAKE = [8.15, 8.45];       // "You take away two" -> the traveler scoops two
const THINK_A = 18.9, THINK_B = 26.45;
const RAISE = 27.6;              // "Wait. I took two apples" -> lifts them up
const WRONG = [12.84, 15.75];
const TRAV_P: V3 = [-2.45, D0, 1.05], GUARD_P: V3 = [0.15, D0, 2.95];

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 96, light: "day" }, { id: 2, a: 96, b: 225, light: "day" }, { id: 3, a: 225, b: 306, light: "day" },
  { id: 4, a: 306, b: 381, light: "day" }, { id: 5, a: 381, b: 405, light: "day" }, { id: 6, a: 405, b: 468, light: "day" },
  { id: 7, a: 468, b: 500, light: "day" }, { id: 8, a: 500, b: 560, light: "day" }, { id: 9, a: 560, b: 792, light: "day" },
  { id: 10, a: 792, b: 824, light: "day" }, { id: 11, a: 824, b: 900, light: "day" }, { id: 12, a: 900, b: 1000, light: "day" },
  { id: 13, a: 1000, b: 1040, light: "day" }, { id: 14, a: 1040, b: 1100, light: "day" },
  { id: 15, a: 1100, b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },
];
const XFADE: Record<number, number> = { 15: 10 };

// ---------------- set ----------------
const sign = ctex("applesSign", 320, 120, (g) => {
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 320, 120);
  g.strokeStyle = "#2c2733"; g.lineWidth = 8; g.strokeRect(4, 4, 312, 112);
  g.fillStyle = "#c62f36"; g.font = "bold 62px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("APPLES", 160, 64);
});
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
const app2: V3 = [AX[2], AY, AZ];
const WIDE = (f: number, f0: number) => dolly([-1.1, 1.9, -4.3], [-1.1, 1.3, 2.0], pushK(f, f0, 0.0014), { fov: 58 });
const GCL = (f: number, f0: number) => dolly([-0.15, 1.74, 0.6], gEye, pushK(f, f0, 0.0022, 0.008, 18), { fov: 34 });
const TCL = (f: number, f0: number, punch = 0) => dolly([-2.05, 1.6, -1.0], trEye, pushK(f, f0, 0.002, punch, 22), { fov: 34 });
const S3 = (f: number) => dolly([-1.5, 1.75, -3.3], [-1.5, 1.15, 1.5], pushK(f, 225, 0.0015), { fov: 58 });
const S9 = (f: number) => dolly([-2.05, 1.6, -1.2], trEye, Math.exp(-0.0024 * (f - 560)), { fov: 36 });
const HOLD = (f: number, f0: number) => dolly([-2.2, 1.68, -1.25], [TRAV_P[0] - 0.22, 1.66, TRAV_P[2]], pushK(f, f0, 0.002, 0.007, 20), { fov: 40 });
const S12 = (f: number) => dolly([-0.55, 1.35, 0.25], app2, pushK(f, 900, 0.0022), { fov: 40 });
const S15a = (f: number) => WIDE(f, 1100);
const S15b = (f: number) => dolly([4, 6, -9], [-0.5, 1.0, 2], pushK(f, 1150, 0.001), { fov: 44 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => WIDE(f, 0) }], 2: [{ f: 96, s: (f) => GCL(f, 96) }], 3: [{ f: 225, s: S3 }], 4: [{ f: 306, s: (f) => TCL(f, 306) }],
  5: [{ f: 381, s: (f) => GCL(f, 381) }], 6: [{ f: 405, s: (f) => TCL(f, 405, 0.006) }], 7: [{ f: 468, s: (f) => GCL(f, 468) }],
  8: [{ f: 500, s: (f) => WIDE(f, 500) }], 9: [{ f: 560, s: S9 }], 10: [{ f: 792, s: (f) => WIDE(f, 792) }],
  11: [{ f: 824, s: (f) => HOLD(f, 824) }], 12: [{ f: 900, s: S12 }], 13: [{ f: 1000, s: (f) => HOLD(f, 1000) }],
  14: [{ f: 1040, s: (f) => GCL(f, 1040) }], 15: [{ f: 1100, s: S15a }, { f: 1150, dur: 110, s: S15b }],
};
const KICKS: [number, number][] = [[WRONG[0], 0.6], [WRONG[1], 0.6], [26.47, 0.5], [RAISE, 0.55], [TAKE[0], 0.3]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 96, cInf: 14, focus: () => gEye }, { f: 225, cInf: 6, focus: () => [AX[1], AY, AZ] }, { f: 306, cInf: 14, focus: () => trEye },
  { f: 381, cInf: 14, focus: () => gEye }, { f: 405, cInf: 14, focus: () => trEye }, { f: 468, cInf: 14, focus: () => gEye }, { f: 500, cInf: 0 },
  { f: 560, cInf: 13, focus: () => trEye }, { f: 792, cInf: 0 }, { f: 824, cInf: 12, focus: () => trEye }, { f: 900, cInf: 12, focus: () => app2 },
  { f: 1000, cInf: 12, focus: () => trEye }, { f: 1040, cInf: 14, focus: () => gEye }, { f: 1100, cInf: 3 }, { f: 1150, dur: 110, cInf: 0 },
];

// ---------------- cast ----------------
const GUARD: Outfit = soldier(2, { jacket: "#4f8a3f", moustache: "#2a201a" });
const TRAV: Outfit = { jacket: "#e0a030", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#3a2a20", skin: "#f5c9a0" };
const mouthFor = (who: string, t: number, rest: MouthK): MouthK => { const a = talkAt(VV, who, t); return a < 0.18 ? rest : a < 0.55 ? "o" : "O"; };
const pop = (t: number, t0: number) => { const u = clamp01((t - t0) / 0.25); if (u <= 0) return 0; const x = u - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.35 * Math.sin(Math.PI * u), a[2] + (b[2] - a[2]) * u];
const stage = (_id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const think = t >= THINK_A && t < THINK_B;
  const raised = t >= RAISE;
  const tExpr: Expr = raised ? "grin" : t >= 26.5 ? "neutral" : think || (t > 13.0 && t < 18.8) ? "nervous" : t > 10.3 && t < 12.8 ? "grin" : "neutral";
  const rest: MouthK = tExpr === "grin" ? "grin" : tExpr === "nervous" ? "wave" : "dash";
  const wv = raised ? q(0.9 * clamp01((t - RAISE) / 0.25), 20) : undefined;
  out.places.push(person(cam, { i: 21, o: TRAV, okey: "trav" } as Who, TRAV_P[0], TRAV_P[1], TRAV_P[2], { side: false, mirror: false },
    { mode: "stand", expr: tExpr, mouth: mouthFor("traveler", t, rest), blink: lidAt(t, 21), look: think ? q(Math.sin((t - THINK_A) * 2.2), 4) : 0,
      wave: wv, facing: 1 }, {}));
  blob(out, TRAV_P[0], TRAV_P[1], TRAV_P[2]);
  const gExpr: Expr = t > 29.2 ? "smile" : t > 12.7 && t < 16.6 ? "grin" : "stern";
  out.places.push(person(cam, { i: 12, o: GUARD, okey: "g" } as Who, GUARD_P[0], GUARD_P[1], GUARD_P[2], { side: false, mirror: false },
    { mode: "stand", expr: gExpr, mouth: mouthFor("guard", t, gExpr === "stern" ? "frown" : "smirk"), blink: lidAt(t, 12), facing: -1 }, {}));
  blob(out, GUARD_P[0], GUARD_P[1], GUARD_P[2]);
  // the apples: two get scooped into the traveler's hands, one stays on the table
  const k0 = pop(t, 3.6);
  AX.forEach((x, i) => {
    const table: V3 = [x, AY, AZ];
    let p = table, w = 0.24 * (t < 3.6 ? 1 : Math.max(1, k0));
    if (i < 2 && t >= TAKE[i]) {
      const low: V3 = [TRAV_P[0] - 0.34 + i * 0.16, 1.0 + i * 0.04, TRAV_P[2] - 0.1];
      const up: V3 = [TRAV_P[0] - 0.5 + i * 0.17, 1.86 - i * 0.05, TRAV_P[2] - 0.1];
      const u1 = glide((t - TAKE[i]) / 0.45);
      p = lerp3(table, low, u1);
      if (raised) { const u2 = glide((t - RAISE) / 0.3); p = [low[0] + (up[0] - low[0]) * u2, low[1] + (up[1] - low[1]) * u2, low[2]]; }
      w = 0.22;
    }
    out.fx.push({ key: "apple", cw: 200, ch: 200, draw: fxApple, x: p[0], y: p[1], z: p[2], w, h: w });
  });
  // red X over the traveler on each wrong answer
  WRONG.forEach((t0) => {
    const k = pop(t, t0);
    if (k <= 0.01 || t > t0 + 1.4) return;
    out.fx.push({ key: "X", cw: 200, ch: 200, draw: fxX, x: TRAV_P[0] + 0.5, y: 2.2, z: TRAV_P[2] - 0.1, w: 0.4 * k, h: 0.4 * k });
  });
  if (think) { const u = q(((t - THINK_A) * 0.8) % 1, 24); out.fx.push({ key: `think${u}`, cw: 300, ch: 300, draw: (p) => fxThink(p, u), x: TRAV_P[0], y: 2.45, z: TRAV_P[2] - 0.05, w: 0.75, h: 0.75 }); }
  return out;
};

const houses: Film["houses"] = [];
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, 14, Math.PI, 7, 8, [7, 9.8, 8.4][k % 3], k]);
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, -22, 0, 7, 8, [8.4, 7, 9.8][k % 3], k + 2]);
for (const s of [-1, 1]) for (let k = 0; k < 4; k++) houses.push([s * 14, -12 + k * 8.5, s > 0 ? -Math.PI / 2 : Math.PI / 2, 8, 8, [7, 9.8, 8.4][k % 3], k + (s > 0 ? 1 : 4)]);
const trees: Film["trees"] = [["tree_oak", -7, 7, 6.5], ["tree_fat", 7.5, 7.5, 6], ["plant_bushLarge", -4.5, 5, 1.3], ["plant_bushLarge", 4.6, 5.2, 1.3], ["tree-high-round", -9, -8, 7], ["tree_cone", 9, -9, 7]];

export const APPLES: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), houses, trees,
  plaza: [-10, 10, -14, 10],
};
export const APPLES_FRAMES = TOTAL;
