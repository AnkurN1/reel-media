// Festive maths trap: a present and a bow cost $1.10 together; the present costs $1.00 more than the bow. Bow? Answer 5 cents
// (b + (b + 1.00) = 1.10 -> 2b = 0.10 -> b = 0.05; present 1.05; 1.05 - 0.05 = 1.00, 1.05 + 0.05 = 1.10).
// Same stall set as rooster.ts. Board: present + bow with price tags; check panel (10c -> $1.20 too much); flips to the answer card.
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
import VO from "./data/gift.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const TOP = 0.85, CS = 0.62, CZ = 2.0, FACE = CZ - CS / 2 - 0.012;
const AZ = CZ - 0.36;
const BX = -0.8, BW = 0.8, BH = 1.0, BY = D0 + TOP + BH / 2 + 0.01;   // board
const TOT_T = 5.4, REL_T = 7.9, Q_T = 9.6, WRONG = 12.85;
const CK: number[] = [14.2, 16.1, 17.9];                              // check lines: bow 10c, present 1.10, total 1.20 X
const THINK_A = 19.8, THINK_B = 27.4, CD = 21.85;
const FLIP = 30.85, AN: number[] = [31.2, 32.4, 34.1, 35.6];          // answer: bow 5c, present 1.05, diff 1.00 ok, total 1.10 ok
const TRAV_P: V3 = [-2.45, D0, 1.05], GUARD_P: V3 = [0.15, D0, 2.95];

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 120, light: "day" }, { id: 2, a: 120, b: 285, light: "day" }, { id: 3, a: 285, b: 342, light: "day" },
  { id: 4, a: 342, b: 384, light: "day" }, { id: 5, a: 384, b: 408, light: "day" }, { id: 6, a: 408, b: 591, light: "day" },
  { id: 7, a: 591, b: 654, light: "day" }, { id: 8, a: 654, b: 820, light: "day" }, { id: 9, a: 820, b: 850, light: "day" },
  { id: 10, a: 850, b: 924, light: "day" }, { id: 11, a: 924, b: 1122, light: "day" }, { id: 12, a: 1122, b: 1165, light: "day" },
  { id: 13, a: 1165, b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },
];
const XFADE: Record<number, number> = { 13: 10 };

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
const pop = (t: number, t0: number) => { const u = clamp01((t - t0) / 0.25); if (u <= 0) return 0; const x = u - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };
const present = (p: Pen, x: number, y: number, s: number) => {
  if (s <= 0.01) return;
  p.poly([[x - 60 * s, y], [x + 60 * s, y], [x + 60 * s, y - 100 * s], [x - 60 * s, y - 100 * s]], "#e0303a", 6);
  p.poly([[x - 66 * s, y - 100 * s], [x + 66 * s, y - 100 * s], [x + 66 * s, y - 124 * s], [x - 66 * s, y - 124 * s]], "#ff5a4a", 6);
  p.poly([[x - 11 * s, y], [x + 11 * s, y], [x + 11 * s, y - 124 * s], [x - 11 * s, y - 124 * s]], "#ffd34a", 4);
  p.ell(x - 22 * s, y - 136 * s, 22 * s, 13 * s, "#ffd34a", 4, 0, 360, 0.4); p.ell(x + 22 * s, y - 136 * s, 22 * s, 13 * s, "#ffd34a", 4, 0, 360, -0.4);
};
const bow = (p: Pen, x: number, y: number, s: number) => {
  if (s <= 0.01) return;
  p.poly([[x - 8 * s, y - 40 * s], [x - 30 * s, y], [x - 14 * s, y - 2 * s], [x, y - 36 * s]], "#c0207a", 4);
  p.poly([[x + 8 * s, y - 40 * s], [x + 30 * s, y], [x + 14 * s, y - 2 * s], [x, y - 36 * s]], "#c0207a", 4);
  p.ell(x - 34 * s, y - 52 * s, 34 * s, 22 * s, "#ff4aa8", 5, 0, 360, 0.35); p.ell(x + 34 * s, y - 52 * s, 34 * s, 22 * s, "#ff4aa8", 5, 0, 360, -0.35);
  p.ell(x, y - 50 * s, 13 * s, 13 * s, "#c0207a", 4);
};
const tag = (p: Pen, x: number, y: number, label: string, col: string, s = 1) => {
  if (s <= 0.01) return;
  p.poly([[x - 64 * s, y - 24 * s], [x + 64 * s, y - 24 * s], [x + 64 * s, y + 24 * s], [x - 64 * s, y + 24 * s]], "#ffffff", 5);
  txt(p, label, x, y + 2, 38 * s, col);
};
const row = (p: Pen, y: number, s: string, k: number, col = "#2c2733") => { if (k > 0.01) txt(p, s, 200, y, 33 * Math.min(1.1, k), col, k > 1.02 ? 0 : 0); };
const tick = (p: Pen, x: number, y: number, ok: boolean, k: number) => { if (k > 0.01) txt(p, ok ? "\u2713" : "\u2717", x, y, 44 * Math.min(1.1, k), ok ? "#2f9f5a" : "#e0303a", 6); };
/** question board (400 x 500); mode 0 = setup, 1 = the 10c check */
const fxGift = (p: Pen, tot: number, rel: number, qk: number, c: number[]) => {
  p.poly([[8, 8], [392, 8], [392, 492], [8, 492]], "#f4ecd8", 9);
  txt(p, "HOW MUCH IS THE BOW?", 200, 40, 29, "#6a3fb5");
  present(p, 118, 210, 1); bow(p, 292, 200, 1.15);
  const check = c[0] > 0;
  tag(p, 118, 248, check && c[1] > 0 ? "$1.10" : "?", check ? "#e0303a" : "#6a3fb5");
  tag(p, 292, 248, check ? "10\u00a2" : "?", check ? "#e0303a" : "#6a3fb5", check ? 1 : 1 + 0.12 * qk);
  if (!check) {
    row(p, 340, "TOGETHER = $1.10", tot);
    row(p, 400, "PRESENT = BOW + $1.00", rel);
  } else {
    row(p, 320, "IF BOW = 10\u00a2", c[0]);
    row(p, 372, "PRESENT = $1.10", c[1]);
    row(p, 424, "TOTAL = $1.20", c[2], "#e0303a"); tick(p, 340, 424, false, c[2]);
    if (c[2] > 0) {
      const g = p.g, s = Math.min(1, c[2]); g.save(); g.translate(200, 140); g.rotate(-0.18); g.scale(s, s);
      g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(-125, -30, 250, 60); g.strokeStyle = "#e0303a"; g.lineWidth = 8; g.strokeRect(-125, -30, 250, 60);
      g.fillStyle = "#e0303a"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TOO MUCH!", 0, 3); g.restore();
    }
  }
};
/** answer card (400 x 500) */
const fxAnswer = (p: Pen, a: number[]) => {
  p.poly([[8, 8], [392, 8], [392, 492], [8, 492]], "#f4ecd8", 9);
  if (a[3] > 0) txt(p, "BOW = 5\u00a2!", 200, 42, 40 * Math.min(1.1, a[3]), "#2f9f5a", 7); else txt(p, "THE ANSWER", 200, 40, 34, "#6a3fb5");
  present(p, 118, 210, 1); bow(p, 292, 200, 1.15);
  tag(p, 118, 248, a[1] > 0 ? "$1.05" : "?", "#2f9f5a", a[1] > 0 ? Math.min(1.1, a[1]) : 1);
  tag(p, 292, 248, a[0] > 0 ? "5\u00a2" : "?", "#2f9f5a", a[0] > 0 ? Math.min(1.15, a[0]) : 1);
  row(p, 330, "$1.05 - 5\u00a2 = $1.00", a[2]); tick(p, 370, 330, true, a[2]);
  row(p, 400, "$1.05 + 5\u00a2 = $1.10", a[3]); tick(p, 370, 400, true, a[3]);
};
/** speech bubble (360 x 220) */
const fxGuess = (p: Pen) => {
  p.poly([[20, 20], [340, 20], [340, 160], [120, 160], [70, 205], [80, 160], [20, 160]], "#ffffff", 8);
  const g = p.g; g.fillStyle = "#e0303a"; g.font = "bold 84px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("10\u00a2!", 180, 94);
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
  const reveal = clamp01((t - FLIP) / 0.6) * clamp01((37.4 - t) / 0.6);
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
const S9 = (f: number) => dolly([-2.05, 1.6, -1.2], trEye, Math.exp(-0.0024 * (f - 654)), { fov: 36 });
const HOLD = (f: number, f0: number) => dolly([-2.2, 1.68, -1.25], [TRAV_P[0] - 0.22, 1.66, TRAV_P[2]], pushK(f, f0, 0.002, 0.007, 20), { fov: 40 });
const WIDE2 = (f: number, f0: number) => dolly([0.0, 1.75, -6.6], [0.0, 1.45, 2.0], pushK(f, f0, 0.0008), { fov: 70 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => WIDE(f, 0) }], 2: [{ f: 120, s: (f) => MAP(f, 120) }], 3: [{ f: 285, s: (f) => GCL(f, 285) }], 4: [{ f: 342, s: (f) => TCL(f, 342) }],
  5: [{ f: 384, s: (f) => GCL(f, 384) }], 6: [{ f: 408, s: (f) => MAP(f, 408) }], 7: [{ f: 591, s: (f) => WIDE(f, 591) }],
  8: [{ f: 654, s: S9 }], 9: [{ f: 820, s: (f) => WIDE(f, 820) }], 10: [{ f: 850, s: (f) => HOLD(f, 850) }],
  11: [{ f: 924, s: (f) => MAP(f, 924) }], 12: [{ f: 1122, s: (f) => GCL(f, 1122) }], 13: [{ f: 1165, s: (f) => WIDE2(f, 1165) }],
};
const KICKS: [number, number][] = [[WRONG, 0.6], [27.4, 0.5], [FLIP, 0.55], [CK[2], 0.5], [AN[3], 0.4], [TOT_T, 0.25]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 120, cInf: 10, focus: () => board }, { f: 285, cInf: 14, focus: () => gEye }, { f: 342, cInf: 14, focus: () => trEye },
  { f: 384, cInf: 14, focus: () => gEye }, { f: 408, cInf: 10, focus: () => board }, { f: 591, cInf: 0 }, { f: 654, cInf: 13, focus: () => trEye },
  { f: 820, cInf: 0 }, { f: 850, cInf: 12, focus: () => trEye }, { f: 924, cInf: 10, focus: () => board }, { f: 1122, cInf: 14, focus: () => gEye }, { f: 1165, cInf: 0 },
];

// ---------------- cast ----------------
const GUARD: Outfit = { ...townsfolk(2), jacket: "#6a3fb5", hat: "tophat", moustache: "#2a201a" };
const TRAV: Outfit = { jacket: "#2f8f8a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#3a2a20", skin: "#e8b48a" };
const mouthFor = (who: string, t: number, rest: MouthK): MouthK => { const a = talkAt(VV, who, t); return a < 0.18 ? rest : a < 0.55 ? "o" : "O"; };
const grow = (t: number, a: number, d: number) => q(glide((t - a) / d), 16);
const stage = (_id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const think = t >= THINK_A && t < THINK_B;
  const solved = t >= 28.4;
  const tExpr: Expr = solved ? "grin" : t >= 27.4 ? "neutral" : think || (t > 12.9 && t < 19.8) ? "nervous" : t > 11.4 && t < 12.85 ? "grin" : "neutral";
  const rest: MouthK = tExpr === "grin" ? "grin" : tExpr === "nervous" ? "wave" : "dash";
  const wv = solved ? q(0.9 * clamp01((t - 28.4) / 0.25), 20) : undefined;
  out.places.push(person(cam, { i: 21, o: TRAV, okey: "trav" } as Who, TRAV_P[0], TRAV_P[1], TRAV_P[2], { side: false, mirror: false },
    { mode: "stand", expr: tExpr, mouth: mouthFor("traveler", t, rest), blink: lidAt(t, 21), look: think ? q(Math.sin((t - THINK_A) * 2.2), 4) : 0,
      wave: wv, facing: 1 }, {}));
  blob(out, TRAV_P[0], TRAV_P[1], TRAV_P[2]);
  const gExpr: Expr = t > 39.0 ? "laugh" : t > 37.4 ? "grin" : (t > 12.85 && t < 14.0) ? "grin" : "stern";
  out.places.push(person(cam, { i: 12, o: GUARD, okey: "g" } as Who, GUARD_P[0], GUARD_P[1], GUARD_P[2], { side: false, mirror: false },
    { mode: "stand", expr: gExpr, mouth: mouthFor("guard", t, gExpr === "stern" ? "frown" : "smirk"), blink: lidAt(t, 12), facing: -1 }, {}));
  blob(out, GUARD_P[0], GUARD_P[1], GUARD_P[2]);
  // board: barn (frame 0: barn + rooster already up for the hook), then the flip to the reveal card
  {
    const u = clamp01((t - FLIP) / 0.36);
    const front = u >= 0.5;
    let w = BW * Math.max(0.04, Math.abs(Math.cos(Math.PI * u))), h = BH;
    if (front) { const g = 1 + 0.08 * Math.max(0, 1 - (t - FLIP - 0.18) / 0.5); w *= g; h *= g; }
    if (!front) {
      const tot = t < TOT_T ? 0 : q(pop(t, TOT_T), 12), rel = t < REL_T ? 0 : q(pop(t, REL_T), 12);
      const qk = t > Q_T && t < WRONG ? q(0.5 + 0.5 * Math.sin((t - Q_T) * 9), 6) : 0;
      const c = CK.map((t0) => (t < t0 ? 0 : q(pop(t, t0), 12)));
      out.fx.push({ key: `gift${tot}|${rel}|${qk}|${c.join(",")}`, cw: 400, ch: 500, draw: (p) => fxGift(p, tot, rel, qk, c), x: BX, y: BY, z: AZ, w, h });
    } else {
      const a = AN.map((t0) => (t < t0 ? 0 : q(pop(t, t0), 12)));
      out.fx.push({ key: `ans${a.join(",")}`, cw: 400, ch: 500, draw: (p) => fxAnswer(p, a), x: BX, y: BY, z: AZ, w, h });
    }
  }
  for (const t0 of [FLIP + 0.15, AN[0], AN[3], TOT_T, CK[2]]) {
    const u = (t - t0) / 0.7;
    if (u > 0 && u < 1) { const uq = q(u, 24); out.fx.push({ key: `burst${uq}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, uq), x: BX, y: BY + 0.2, z: AZ - 0.02, w: 0.7, h: 0.7 }); }
  }
  const BUB: V3 = [TRAV_P[0] + 0.13, 1.99, TRAV_P[2] - 0.05];
  if (t >= 11.45 && t < 14.2) {
    const k = pop(t, 11.45) * clamp01((14.2 - t) / 0.25);
    out.fx.push({ key: "tencents", cw: 360, ch: 220, draw: fxGuess, x: BUB[0], y: BUB[1], z: BUB[2], w: 0.34 * k, h: 0.208 * k });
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

export const GIFT: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), pose, houses, trees,
  plaza: [-10, 10, -14, 10],
};
export const GIFT_FRAMES = TOTAL;
void CD;
