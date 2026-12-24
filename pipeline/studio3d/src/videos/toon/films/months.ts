// Trick question: some months have 31 days, some have 30. How many months have 28 days? Answer: ALL 12
// (every month reaches day 28; only February has ONLY 28 (29 in a leap year), but the question asks which months HAVE 28 days).
// Same stall set as gift.ts / race.ts. Board: a 12-month calendar grid (days per month); check rows; flips to the
// answer card where every month gets a "28" tick one by one.
// VISUAL_FX: emissive festoon (bloom), alpha-masked grass tufts, procedural textures, curl-flow particles, god rays.
import * as THREE from "three";
import { Film } from "../world";
import { FPS, D0, V3, ShotDef, Key, Dof, runKeys, pushK, dolly, kickAt, applyKick, dofFrom, glide, q, clamp01, talkAt, Voice } from "../base";
import { Stage, CamInfo, person, blob, lidAt, Who } from "../cast";
import { Pen, townsfolk, Outfit, Expr, MouthK } from "../toon";
import { fxThink, fxX } from "../critters";
import { boxGeo, V, lam } from "../build";
import { ctex } from "../paint";
import { Flow } from "../fx/particles";
import { GodRays } from "../fx/godrays";
import { Tufts } from "../fx/grass";
import { Festoon } from "../fx/festoon";
import VO from "./data/months.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const TOP = 0.85, CS = 0.62, CZ = 2.0, FACE = CZ - CS / 2 - 0.012;
const AZ = CZ - 0.36;
const BX = -0.8, BW = 0.8, BH = 1.0, BY = D0 + TOP + BH / 2 + 0.01;   // board
const R31 = 4.26, R30 = 6.29, Q_T = 8.09, WRONG = 13.22, GUESS = 11.13;
const CK: number[] = [14.5, 15.9];                                    // check rows: "ONLY 28?" vs "HAS 28?"
const THINK_A = 17.34, THINK_B = 24.94, CD = 19.39;
const SOLVED = 25.95, FLIP = 27.6, TK0 = 28.2, TKD = 0.42, ALL_T = 33.4; // month ticks every 0.42 s, then ALL 12 title
const TRAV_P: V3 = [-2.45, D0, 1.05], GUARD_P: V3 = [0.15, D0, 2.95];

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 125, light: "day" }, { id: 2, a: 125, b: 275, light: "day" }, { id: 3, a: 275, b: 333, light: "day" },
  { id: 4, a: 333, b: 393, light: "day" }, { id: 5, a: 393, b: 418, light: "day" }, { id: 6, a: 418, b: 518, light: "day" },
  { id: 7, a: 518, b: 580, light: "day" }, { id: 8, a: 580, b: 745, light: "day" }, { id: 9, a: 745, b: 775, light: "day" },
  { id: 10, a: 775, b: 826, light: "day" }, { id: 11, a: 826, b: 1050, light: "day" }, { id: 12, a: 1050, b: 1093, light: "day" },
  { id: 13, a: 1093, b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },
];
const XFADE: Record<number, number> = { 13: 10 };

// ---------------- props ----------------
const sign = ctex("riddleSign", 320, 120, (g) => {
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 320, 120);
  g.strokeStyle = "#2c2733"; g.lineWidth = 8; g.strokeRect(4, 4, 312, 112);
  g.fillStyle = "#6a3fb5"; g.font = "bold 58px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("RIDDLES", 160, 64);
});
const txt = (p: Pen, s: string, x: number, y: number, px: number, col = "#2c2733", stroke = 0) => {
  const g = p.g; g.font = `bold ${px}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  if (stroke) { g.lineWidth = stroke; g.strokeStyle = "#2c2733"; g.lineJoin = "round"; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y);
};
const pop = (t: number, t0: number) => { const u = clamp01((t - t0) / 0.25); if (u <= 0) return 0; const x = u - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const tick = (p: Pen, x: number, y: number, ok: boolean, k: number) => { if (k > 0.01) txt(p, ok ? "\u2713" : "\u2717", x, y, 44 * Math.min(1.1, k), ok ? "#2f9f5a" : "#e0303a", 6); };
/** one month tile: header strip + days number; hl = highlight 0..1, mark = "28" tick 0..1 */
const tile = (p: Pen, i: number, x0: number, y0: number, w: number, h: number, hl: number, col: string, mark: number, dim: boolean, qk = 0) => {
  const s = 1 + 0.1 * Math.min(1, hl) + 0.08 * qk, cx = x0 + w / 2, cy = y0 + h / 2, W = (w - 10) * s / 2, H = (h - 10) * s / 2;
  p.poly([[cx - W, cy - H], [cx + W, cy - H], [cx + W, cy + H], [cx - W, cy + H]], mark > 0 ? "#dff5e4" : dim ? "#e4dccb" : "#ffffff", 4);
  p.poly([[cx - W, cy - H], [cx + W, cy - H], [cx + W, cy - H + 26 * s], [cx - W, cy - H + 26 * s]], hl > 0.01 ? col : "#6a3fb5", 4);
  txt(p, MON[i], cx, cy - H + 14 * s, 19 * s, "#ffffff");
  if (mark > 0.01) { txt(p, "28", cx - 12, cy + 14, 32 * Math.min(1.15, mark), "#1f7a45"); tick(p, cx + 26, cy + 14, true, mark); }
  else txt(p, String(DAYS[i]), cx, cy + 14, 36 * s, dim ? "#9a9184" : hl > 0.01 ? col : "#2c2733");
};
const grid = (p: Pen, top: number, rows: number, cell: (i: number) => [number, string, number, boolean, number]) => {
  const w = 120, h = rows === 4 ? 98 : 76;
  for (let i = 0; i < 12; i++) { const [hl, col, mark, dim, qk] = cell(i); tile(p, i, 20 + (i % 3) * w, top + Math.floor(i / 3) * h, w, h, hl, col, mark, dim, qk); }
};
/** question board (400 x 500) */
const fxCal = (p: Pen, r31: number, r30: number, qk: number, c: number[]) => {
  p.poly([[8, 8], [392, 8], [392, 492], [8, 492]], "#f4ecd8", 9);
  txt(p, "HOW MANY HAVE 28 DAYS?", 200, 40, 26, "#6a3fb5");
  const check = c[0] > 0;
  grid(p, 66, check ? 3 : 4, (i) => {
    const d = DAYS[i];
    if (check) return [d === 28 ? 1 : 0, "#e0303a", 0, d !== 28, 0];
    return [d === 31 ? r31 : d === 30 ? r30 : 0, d === 31 ? "#e07a20" : "#2f7fd0", 0, false, d === 28 ? qk : 0];
  });
  if (check) {
    if (c[0] > 0.01) { txt(p, "ONLY 28 DAYS? = 1", 190, 410, 30 * Math.min(1.1, c[0])); }
    if (c[1] > 0.01) { txt(p, "HE ASKED \"HAVE 28\"", 190, 458, 30 * Math.min(1.1, c[1]), "#e0303a"); tick(p, 370, 410, false, c[1]); }
  }
};
/** answer card (400 x 500): m[i] = month i's "28" tick, all = title */
const fxAnswer = (p: Pen, m: number[], all: number) => {
  p.poly([[8, 8], [392, 8], [392, 492], [8, 492]], "#f4ecd8", 9);
  if (all > 0) txt(p, "ALL 12 MONTHS!", 200, 42, 36 * Math.min(1.1, all), "#2f9f5a", 7); else txt(p, "THE ANSWER", 200, 40, 34, "#6a3fb5");
  grid(p, 66, 4, (i) => [0, "#2f9f5a", m[i], false, 0]);
};
/** speech bubble (360 x 220) */
const fxGuess = (p: Pen) => {
  p.poly([[20, 20], [340, 20], [340, 160], [120, 160], [70, 205], [80, 160], [20, 160]], "#ffffff", 8);
  const g = p.g; g.fillStyle = "#e0303a"; g.font = "bold 84px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("JUST 1!", 180, 94);
};
const fxBurst = (p: Pen, u: number) => {
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2, r0 = 40 + 90 * u, r1 = r0 + 50 * (1 - u);
    p.stroke([[150 + r0 * Math.cos(a), 150 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 150 + r1 * Math.sin(a)]], 14 * (1 - 0.6 * u), "#ffd34a");
  }
};

// ---------------- set + VISUAL_FX ----------------
type FxSet = { dust: Flow; burst: Flow; rays: GodRays; tufts: Tufts; lights: Festoon };
const SETS: FxSet[] = [];   // one per World (cross-fades mount two); pose() updates all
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
  // festoon poles + bulbs (emissive -> bloom)
  for (const x of [-2.3, 2.3]) add(boxGeo(V(x - 0.05, D0, 3.75), V(x + 0.05, D0 + 2.95, 3.85), 1), wood);
  const lights = new Festoon(V(-2.3, 2.9, 3.8), V(2.3, 2.9, 3.8), 16, 0.4); root.add(lights.group);
  // alpha-masked grass tufts around the stall
  const spots: [number, number, number][] = [];
  for (let k = 0; k < 22; k++) { const a = k * 2.39996, r = 2.2 + (k % 5) * 0.45; spots.push([Math.cos(a) * r * 1.2, 2.2 + Math.sin(a) * r * 0.9, 0.22 + (k % 3) * 0.08]); }
  const tufts = new Tufts(5, spots.filter(([x, z]) => !(Math.abs(x + 2.45) < 0.5 && Math.abs(z - 1.05) < 0.5) && z > 0.4)); root.add(tufts.group);
  // curl-flow particles: ambient golden dust + reveal sparkle
  const dust = new Flow({ seed: 4, n: 220, box: [-3.5, 3.5, 2.6, 3.6, -0.5, 4.5], life: 8, speed: 0.18, drift: [0.03, -0.38, 0], size: 0.045, color: "#ffffff", glow: 1.25 });
  const burst = new Flow({ seed: 9, n: 120, box: [BX - 0.45, BX + 0.45, BY - 0.4, BY + 0.5, AZ - 0.15, AZ + 0.05], life: 2.2, speed: 0.35, drift: [0, 0.22, -0.05], size: 0.045, color: "#fff2b0", glow: 2.6 });
  root.add(dust.pts, burst.pts);
  const rays = new GodRays(V(2.6, 4.6, 4.8), V(-0.9, 0.6, 1.4), { n: 5, width: 1.1, opacity: 0.32, spread: 0.45, color: "#ffe2a8" }); root.add(rays.group);
  SETS.push({ dust, burst, rays, tufts, lights });
};
const pose = (id: number, t: number) => {
  const reveal = clamp01((t - FLIP) / 0.6) * clamp01((36.4 - t) / 0.6);
  for (const { lights, tufts, dust, burst, rays } of SETS) {
    lights.update(t, 1 + 0.6 * reveal);
    tufts.update(t);
    dust.update(t, id === 13 ? 1.3 : 0.9);
    burst.update(t, reveal);
    rays.update(t, id === 13 ? 0.7 : id === 11 ? clamp01((t - FLIP) / 0.6) : 0);
  }
};

// ---------------- cameras ----------------
const trEye: V3 = [TRAV_P[0], 1.55, TRAV_P[2]], gEye: V3 = [GUARD_P[0], 1.72, GUARD_P[2]];
const board: V3 = [BX, BY, AZ];
const WIDE = (f: number, f0: number) => dolly([-1.1, 1.9, -4.3], [-1.1, 1.3, 2.0], pushK(f, f0, 0.0014), { fov: 58 });
const GCL = (f: number, f0: number) => dolly([-0.15, 1.74, 0.6], gEye, pushK(f, f0, 0.0022, 0.008, 18), { fov: 34 });
const TCL = (f: number, f0: number, punch = 0) => dolly([-2.05, 1.6, -1.0], trEye, pushK(f, f0, 0.002, punch, 22), { fov: 34 });
const MAP = (f: number, f0: number) => dolly([BX, BY + 0.02, AZ - 2.35], [BX, BY, AZ], pushK(f, f0, 0.0006), { fov: 40 });
const S9 = (f: number) => dolly([-2.05, 1.6, -1.2], trEye, Math.exp(-0.0024 * (f - 580)), { fov: 36 });
const HOLD = (f: number, f0: number) => dolly([-2.2, 1.68, -1.25], [TRAV_P[0] - 0.22, 1.66, TRAV_P[2]], pushK(f, f0, 0.002, 0.007, 20), { fov: 40 });
const WIDE2 = (f: number, f0: number) => dolly([0.0, 1.75, -6.6], [0.0, 1.45, 2.0], pushK(f, f0, 0.0008), { fov: 70 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => WIDE(f, 0) }], 2: [{ f: 125, s: (f) => MAP(f, 125) }], 3: [{ f: 275, s: (f) => GCL(f, 275) }], 4: [{ f: 333, s: (f) => TCL(f, 333) }],
  5: [{ f: 393, s: (f) => GCL(f, 393) }], 6: [{ f: 418, s: (f) => MAP(f, 418) }], 7: [{ f: 518, s: (f) => WIDE(f, 518) }],
  8: [{ f: 580, s: S9 }], 9: [{ f: 745, s: (f) => WIDE(f, 745) }], 10: [{ f: 775, s: (f) => HOLD(f, 775) }],
  11: [{ f: 826, s: (f) => MAP(f, 826) }], 12: [{ f: 1050, s: (f) => GCL(f, 1050) }], 13: [{ f: 1093, s: (f) => WIDE2(f, 1093) }],
};
const KICKS: [number, number][] = [[WRONG, 0.6], [THINK_B, 0.5], [FLIP, 0.55], [CK[1], 0.5], [ALL_T, 0.4], [R31, 0.25]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 125, cInf: 10, focus: () => board }, { f: 275, cInf: 14, focus: () => gEye }, { f: 333, cInf: 14, focus: () => trEye },
  { f: 393, cInf: 14, focus: () => gEye }, { f: 418, cInf: 10, focus: () => board }, { f: 518, cInf: 0 }, { f: 580, cInf: 13, focus: () => trEye },
  { f: 745, cInf: 0 }, { f: 775, cInf: 12, focus: () => trEye }, { f: 826, cInf: 10, focus: () => board }, { f: 1050, cInf: 14, focus: () => gEye }, { f: 1093, cInf: 0 },
];

// ---------------- cast ----------------
const GUARD: Outfit = { ...townsfolk(2), jacket: "#6a3fb5", hat: "tophat", moustache: "#2a201a" };
const TRAV: Outfit = { jacket: "#2f8f8a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#3a2a20", skin: "#e8b48a" };
const mouthFor = (who: string, t: number, rest: MouthK): MouthK => { const a = talkAt(VV, who, t); return a < 0.18 ? rest : a < 0.55 ? "o" : "O"; };
const stage = (_id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const think = t >= THINK_A && t < THINK_B;
  const solved = t >= SOLVED;
  const tExpr: Expr = solved ? "grin" : t >= THINK_B ? "neutral" : think || (t > WRONG && t < THINK_A) ? "nervous" : t > GUESS && t < WRONG ? "grin" : "neutral";
  const rest: MouthK = tExpr === "grin" ? "grin" : tExpr === "nervous" ? "wave" : "dash";
  const wv = solved ? q(0.9 * clamp01((t - SOLVED) / 0.25), 20) : undefined;
  out.places.push(person(cam, { i: 21, o: TRAV, okey: "trav" } as Who, TRAV_P[0], TRAV_P[1], TRAV_P[2], { side: false, mirror: false },
    { mode: "stand", expr: tExpr, mouth: mouthFor("traveler", t, rest), blink: lidAt(t, 21), look: think ? q(Math.sin((t - THINK_A) * 2.2), 4) : 0,
      wave: wv, facing: 1 }, {}));
  blob(out, TRAV_P[0], TRAV_P[1], TRAV_P[2]);
  const gExpr: Expr = t > 36.6 ? "laugh" : t > 35.1 ? "grin" : (t > WRONG && t < WRONG + 1.2) ? "grin" : "stern";
  out.places.push(person(cam, { i: 12, o: GUARD, okey: "g" } as Who, GUARD_P[0], GUARD_P[1], GUARD_P[2], { side: false, mirror: false },
    { mode: "stand", expr: gExpr, mouth: mouthFor("guard", t, gExpr === "stern" ? "frown" : "smirk"), blink: lidAt(t, 12), facing: -1 }, {}));
  blob(out, GUARD_P[0], GUARD_P[1], GUARD_P[2]);
  {
    const u = clamp01((t - FLIP) / 0.36);
    const front = u >= 0.5;
    let w = BW * Math.max(0.04, Math.abs(Math.cos(Math.PI * u))), h = BH;
    if (front) { const g = 1 + 0.08 * Math.max(0, 1 - (t - FLIP - 0.18) / 0.5); w *= g; h *= g; }
    if (!front) {
      const r31 = t < R31 ? 0 : q(pop(t, R31), 12), r30 = t < R30 ? 0 : q(pop(t, R30), 12);
      const qk = t > Q_T && t < WRONG ? q(0.5 + 0.5 * Math.sin((t - Q_T) * 9), 6) : 0;
      const c = CK.map((t0) => (t < t0 ? 0 : q(pop(t, t0), 12)));
      out.fx.push({ key: `cal${r31}|${r30}|${qk}|${c.join(",")}`, cw: 400, ch: 500, draw: (p) => fxCal(p, r31, r30, qk, c), x: BX, y: BY, z: AZ, w, h });
    } else {
      const m = MON.map((_, i) => { const t0 = TK0 + i * TKD; return t < t0 ? 0 : q(pop(t, t0), 12); });
      const all = t < ALL_T ? 0 : q(pop(t, ALL_T), 12);
      out.fx.push({ key: `mans${m.join(",")}|${all}`, cw: 400, ch: 500, draw: (p) => fxAnswer(p, m, all), x: BX, y: BY, z: AZ, w, h });
    }
  }
  for (const t0 of [FLIP + 0.15, ALL_T, R31, CK[1]]) {
    const u = (t - t0) / 0.7;
    if (u > 0 && u < 1) { const uq = q(u, 24); out.fx.push({ key: `burst${uq}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, uq), x: BX, y: BY + 0.2, z: AZ - 0.02, w: 0.7, h: 0.7 }); }
  }
  const BUB: V3 = [TRAV_P[0] + 0.13, 1.99, TRAV_P[2] - 0.05];
  if (t >= GUESS && t < 14.4) {
    const k = pop(t, GUESS) * clamp01((14.4 - t) / 0.25);
    out.fx.push({ key: "first", cw: 360, ch: 220, draw: fxGuess, x: BUB[0], y: BUB[1], z: BUB[2], w: 0.34 * k, h: 0.208 * k });
  }
  { const k = pop(t, WRONG); if (k > 0.01 && t < WRONG + 1.4) out.fx.push({ key: "X", cw: 200, ch: 200, draw: fxX, x: BUB[0], y: BUB[1], z: BUB[2] - 0.02, w: 0.24 * k, h: 0.24 * k }); }
  if (think) { const u = q(((t - THINK_A) * 0.8) % 1, 24); out.fx.push({ key: `think${u}`, cw: 300, ch: 300, draw: (p) => fxThink(p, u), x: TRAV_P[0], y: 2.45, z: TRAV_P[2] - 0.05, w: 0.75, h: 0.75 }); }
  return out;
};

const houses: Film["houses"] = [];
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, 14, Math.PI, 7, 8, [7, 9.8, 8.4][k % 3], k]);
for (let k = 0; k < 5; k++) houses.push([-16 + k * 8, -22, 0, 7, 8, [8.4, 7, 9.8][k % 3], k + 2]);
for (const s of [-1, 1]) for (let k = 0; k < 4; k++) houses.push([s * 14, -12 + k * 8.5, s > 0 ? -Math.PI / 2 : Math.PI / 2, 8, 8, [7, 9.8, 8.4][k % 3], k + (s > 0 ? 1 : 4)]);
const trees: Film["trees"] = [["tree_oak", -7, 7, 6.5], ["tree_fat", 7.5, 7.5, 6], ["plant_bushLarge", -4.5, 5, 1.3], ["plant_bushLarge", 4.6, 5.2, 1.3], ["tree-high-round", -9, -8, 7], ["tree_cone", 9, -9, 7]];

export const MONTHS: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), pose, houses, trees,
  plaza: [-10, 10, -14, 10],
};
export const MONTHS_FRAMES = TOTAL;
void CD;
