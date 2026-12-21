// "Three Wrong Labels": three crates on a market table, every label wrong, one fruit to fix them all.
// Table at z = 2 facing -z (the camera side). Times are seconds of voice (data/boxes.json).
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, glide, q, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, person, blob, lidAt, Who } from "../cast";
import { soldier, Outfit, Expr, MouthK } from "../toon";
import { fxX, fxApple, fxThink } from "../critters";
import { boxGeo, V, lam } from "../build";
import { ctex } from "../paint";
import VO from "./data/boxes.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const TOP = 0.85, CS = 0.62, CZ = 2.0, FACE = CZ - CS / 2 - 0.012;
const CX = [-1.15, 0, 1.15];
const OLD = ["APPLES", "ORANGES", "MIXED"], NEW = ["ORANGES", "MIXED", "APPLES"];
const FIX_T = [38.6, 35.3, 29.6]; // when each crate's label flips to the truth
const X_T = [5.15, 5.4, 5.65];
const THINK_A = 15.35, THINK_B = 21.9;
const TRAV_P: V3 = [-2.0, D0, 0.3], GUARD_P: V3 = [2.6, D0, 2.7];

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 129, light: "day" }, { id: 2, a: 129, b: 189, light: "day" }, { id: 3, a: 189, b: 313, light: "day" },
  { id: 4, a: 313, b: 388, light: "day" }, { id: 5, a: 388, b: 457, light: "day" }, { id: 6, a: 457, b: 663, light: "day" },
  { id: 7, a: 663, b: 730, light: "day" }, { id: 8, a: 730, b: 838, light: "day" }, { id: 9, a: 838, b: 921, light: "day" },
  { id: 10, a: 921, b: 1102, light: "day" }, { id: 11, a: 1102, b: 1224, light: "day" }, { id: 12, a: 1224, b: 1252, light: "day" },
  { id: 13, a: 1252, b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },
];
const XFADE: Record<number, number> = { 13: 10 };

// ---------------- set ----------------
const label = (txt: string, fixed: boolean) => ctex(`lbl${txt}${fixed}`, 320, 120, (g) => {
  g.fillStyle = fixed ? "#2f9e55" : "#f4ecd8"; g.fillRect(0, 0, 320, 120);
  g.strokeStyle = "#2c2733"; g.lineWidth = 8; g.strokeRect(4, 4, 312, 112);
  g.fillStyle = fixed ? "#ffffff" : "#2c2733"; g.font = "bold 62px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(txt, 160, 64);
});
const labels: { old: THREE.Mesh; neu: THREE.Mesh }[] = [];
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
  add(boxGeo(V(-1.9, D0 + TOP - 0.08, CZ - 0.5), V(1.9, D0 + TOP, CZ + 0.5), 1), wood);
  for (const [x, z] of [[-1.75, CZ - 0.4], [1.75, CZ - 0.4], [-1.75, CZ + 0.4], [1.75, CZ + 0.4]]) add(boxGeo(V(x - 0.06, D0, z - 0.06), V(x + 0.06, D0 + TOP - 0.08, z + 0.06), 1), wood);
  CX.forEach((x, i) => {
    add(boxGeo(V(x - CS / 2, D0 + TOP, CZ - CS / 2), V(x + CS / 2, D0 + TOP + CS, CZ + CS / 2), 1), crate);
    const mk = (txt: string, fixed: boolean) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.19), new THREE.MeshLambertMaterial({ map: label(txt, fixed) }));
      m.position.set(x, D0 + TOP + CS * 0.55, FACE); m.rotation.y = Math.PI; root.add(m); return m;
    };
    labels.push({ old: mk(OLD[i], false), neu: mk(NEW[i], true) });
  });
};
const pose = (_id: number, t: number) => labels.forEach((l, i) => { const fixed = t >= FIX_T[i]; l.old.visible = !fixed; l.neu.visible = fixed; });

// ---------------- cameras ----------------
const trEye: V3 = [TRAV_P[0], 1.55, TRAV_P[2]], gEye: V3 = [GUARD_P[0], 1.72, GUARD_P[2]];
const lblP = (i: number): V3 => [CX[i], D0 + TOP + CS * 0.55, FACE];
const S1 = (f: number) => dolly([-0.6, 2.0, -4.8], [-0.6, 1.45, 2.0], pushK(f, 0, 0.0016), { fov: 58 });
const S2 = (f: number) => { const u = glide((f - 129) / 60), x = -1.15 + 2.3 * u; return { pos: [x * 0.9, 1.35, -0.6] as V3, look: [x, 1.2, FACE] as V3, fov: 40 }; };
const S3 = (f: number) => dolly([1.9, 1.78, 0.4], gEye, pushK(f, 189, 0.002), { fov: 34 });
const S4 = (f: number) => dolly([-1.5, 1.6, -1.9], trEye, pushK(f, 313, 0.002, 0.006, 25), { fov: 34 });
const S5 = (f: number) => dolly([-1.3, 2.3, -5.0], [-0.6, 1.4, 2.0], pushK(f, 388, 0.0016), { fov: 58 });
const S6 = (f: number) => dolly([-1.4, 1.6, -2.2], trEye, Math.exp(-0.0026 * (f - 457)), { fov: 36 });
const S7 = (f: number) => dolly([-2.8, 1.75, -1.5], [1.15, 1.2, 2.0], pushK(f, 663, 0.0018), { fov: 36 });
const S8 = (f: number) => dolly([1.0, 1.42, 0.25], lblP(2), pushK(f, 730, 0.0025), { fov: 40 });
const S9 = (f: number) => dolly([-1.4, 1.62, -2.1], [TRAV_P[0], 1.62, TRAV_P[2]], pushK(f, 838, 0.002, 0.007, 22), { fov: 38 });
const S10 = (f: number) => dolly([0.15, 1.42, 0.25], lblP(1), pushK(f, 921, 0.0022), { fov: 40 });
const S11a = (f: number) => dolly([-1.0, 1.42, 0.25], lblP(0), pushK(f, 1102, 0.0025), { fov: 40 });
const S11b = (f: number) => dolly([-0.6, 1.9, -4.6], [-0.6, 1.45, FACE], pushK(f, 1175, 0.0015), { fov: 58 });
const S12 = (f: number) => dolly([-1.55, 1.6, -1.5], trEye, pushK(f, 1224, 0.003), { fov: 32 });
const S13a = (f: number) => dolly([-0.6, 1.9, -4.6], [-0.6, 1.45, FACE], pushK(f, 1252, 0.0012), { fov: 58 });
const S13b = (f: number) => dolly([4, 6, -9], [0, 1.0, 2], pushK(f, 1300, 0.001), { fov: 44 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }], 2: [{ f: 129, s: S2 }], 3: [{ f: 189, s: S3 }], 4: [{ f: 313, s: S4 }], 5: [{ f: 388, s: S5 }], 6: [{ f: 457, s: S6 }],
  7: [{ f: 663, s: S7 }], 8: [{ f: 730, s: S8 }], 9: [{ f: 838, s: S9 }], 10: [{ f: 921, s: S10 }],
  11: [{ f: 1102, s: S11a }, { f: 1175, cut: true, s: S11b }], 12: [{ f: 1224, s: S12 }], 13: [{ f: 1252, s: S13a }, { f: 1300, dur: 100, s: S13b }],
};
const KICKS: [number, number][] = [...X_T.map((t) => [t, 0.5] as [number, number]), ...FIX_T.map((t) => [t, 0.6] as [number, number]), [28.1, 0.5]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 129, cInf: 12 }, { f: 189, cInf: 14, focus: () => gEye }, { f: 313, cInf: 14, focus: () => trEye }, { f: 388, cInf: 0 },
  { f: 457, cInf: 12, focus: () => trEye }, { f: 663, cInf: 8, focus: () => lblP(2) }, { f: 730, cInf: 12, focus: () => lblP(2) },
  { f: 838, cInf: 13, focus: () => trEye }, { f: 921, cInf: 12, focus: () => lblP(1) }, { f: 1102, cInf: 12, focus: () => lblP(0) },
  { f: 1175, cInf: 4 }, { f: 1224, cInf: 14, focus: () => trEye }, { f: 1252, cInf: 4 }, { f: 1300, dur: 100, cInf: 0 },
];

// ---------------- cast ----------------
const GUARD: Outfit = soldier(2, { jacket: "#3f6fb5", moustache: "#2a201a" });
const TRAV: Outfit = { jacket: "#e0a030", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#3a2a20", skin: "#f5c9a0" };
const mouthFor = (who: string, t: number, rest: MouthK): MouthK => { const a = talkAt(VV, who, t); return a < 0.18 ? rest : a < 0.55 ? "o" : "O"; };
const pop = (t: number, t0: number) => { const u = clamp01((t - t0) / 0.25); if (u <= 0) return 0; const x = u - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };
const stage = (_id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const think = t >= THINK_A && t < THINK_B;
  const tExpr: Expr = t >= 40.8 ? "grin" : t >= 28.1 && t < 31 ? "laugh" : think || (t > 10.5 && t < 13) ? "nervous" : t > 22 ? "grin" : "neutral";
  const rest: MouthK = tExpr === "grin" ? "grin" : tExpr === "laugh" ? "laugh" : tExpr === "nervous" ? "wave" : "dash";
  const holding = t >= 28.1 && t < 31.5;
  out.places.push(person(cam, { i: 21, o: TRAV, okey: "trav" } as Who, TRAV_P[0], TRAV_P[1], TRAV_P[2], { side: false, mirror: false },
    { mode: "stand", expr: tExpr, mouth: mouthFor("traveler", t, rest), blink: lidAt(t, 21), look: think ? q(Math.sin((t - THINK_A) * 2.2), 4) : 0,
      wave: holding ? 0.9 : t > 22.3 && t < 24.2 ? q(0.6 + 0.2 * Math.sin(t * 6), 20) : undefined, facing: 1 }, {}));
  blob(out, TRAV_P[0], TRAV_P[1], TRAV_P[2]);
  const gExpr: Expr = t > 28 ? "smile" : "stern";
  out.places.push(person(cam, { i: 12, o: GUARD, okey: "g" } as Who, GUARD_P[0], GUARD_P[1], GUARD_P[2], { side: false, mirror: false },
    { mode: "stand", expr: gExpr, mouth: mouthFor("guard", t, gExpr === "smile" ? "smirk" : "frown"), blink: lidAt(t, 12), facing: -1 }, {}));
  blob(out, GUARD_P[0], GUARD_P[1], GUARD_P[2]);
  // red X stamps on the wrong labels until each is fixed
  X_T.forEach((t0, i) => {
    const k = pop(t, t0);
    if (k <= 0.01 || t >= FIX_T[i]) return;
    const [x, y] = lblP(i);
    out.fx.push({ key: "X", cw: 200, ch: 200, draw: fxX, x, y, z: FACE - 0.03, w: 0.34 * k, h: 0.34 * k });
  });
  if (think) { const u = q(((t - THINK_A) * 0.8) % 1, 24); out.fx.push({ key: `think${u}`, cw: 300, ch: 300, draw: (p) => fxThink(p, u), x: TRAV_P[0], y: 2.45, z: TRAV_P[2] - 0.05, w: 0.75, h: 0.75 }); }
  if (holding) { const k = pop(t, 28.1); out.fx.push({ key: "apple", cw: 200, ch: 200, draw: fxApple, x: TRAV_P[0] - 0.42, y: 1.88, z: TRAV_P[2] - 0.08, w: 0.26 * k, h: 0.26 * k }); }
  return out;
};

const houses: Film["houses"] = [];
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, 14, Math.PI, 7, 8, [7, 9.8, 8.4][k % 3], k]);
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, -22, 0, 7, 8, [8.4, 7, 9.8][k % 3], k + 2]);
for (const s of [-1, 1]) for (let k = 0; k < 4; k++) houses.push([s * 14, -12 + k * 8.5, s > 0 ? -Math.PI / 2 : Math.PI / 2, 8, 8, [7, 9.8, 8.4][k % 3], k + (s > 0 ? 1 : 4)]);
const trees: Film["trees"] = [["tree_oak", -7, 7, 6.5], ["tree_fat", 7.5, 7.5, 6], ["plant_bushLarge", -4.5, 5, 1.3], ["plant_bushLarge", 4.6, 5.2, 1.3], ["tree-high-round", -9, -8, 7], ["tree_cone", 9, -9, 7]];

export const BOXES: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), pose, houses, trees,
  plaza: [-10, 10, -14, 10],
};
export const BOXES_FRAMES = TOTAL;
