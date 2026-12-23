// "Which way does the egg roll?": a rooster lays an egg on the peak of a barn roof. Answer: neither - roosters don't lay eggs.
// Same stall set as polar.ts. Board: barn roof + rooster + arrows + egg; flips to a HEN vs ROOSTER reveal card.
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
import VO from "./data/rooster.json";

const VV: Voice = VO as unknown as Voice;
const TOTAL = Math.ceil(VO.total * FPS);
const T = (f: number) => f / FPS;
const TOP = 0.85, CS = 0.62, CZ = 2.0, FACE = CZ - CS / 2 - 0.012;
const AZ = CZ - 0.36;
const BX = -0.8, BW = 0.8, BH = 1.0, BY = D0 + TOP + BH / 2 + 0.01;   // board
const ROOF_T = 3.3, ROO_T = 4.4, AL_T = 6.45, AR_T = 7.75, EGG_T = 9.9, QM = 17.1;
const WRONG = 16.27;
const THINK_A = 20.4, THINK_B = 28.0, CD = 22.45;                    // countdown digits CD+0.5 .. CD+5.5
const FLIP = 31.1, STAMP = 33.9, NOEGG = 36.0;
const TRAV_P: V3 = [-2.45, D0, 1.05], GUARD_P: V3 = [0.15, D0, 2.95];

const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 93, light: "day" }, { id: 2, a: 93, b: 270, light: "day" }, { id: 3, a: 270, b: 330, light: "day" },
  { id: 4, a: 330, b: 405, light: "day" }, { id: 5, a: 405, b: 486, light: "day" }, { id: 6, a: 486, b: 510, light: "day" },
  { id: 7, a: 510, b: 609, light: "day" }, { id: 8, a: 609, b: 672, light: "day" }, { id: 9, a: 672, b: 837, light: "day" },
  { id: 10, a: 837, b: 867, light: "day" }, { id: 11, a: 867, b: 930, light: "day" }, { id: 12, a: 930, b: 1080, light: "day" },
  { id: 13, a: 1080, b: 1125, light: "day" }, { id: 14, a: 1125, b: TOTAL, light: "golden", sunAz: 150, sunEl: 30 },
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
const pop = (t: number, t0: number) => { const u = clamp01((t - t0) / 0.25); if (u <= 0) return 0; const x = u - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };
/** chicken icon at (x,y) bottom-centre, size s; rooster = big red comb + wattle + tall tail */
const chicken = (p: Pen, x: number, y: number, s: number, rooster: boolean) => {
  if (s <= 0.01) return;
  const body = rooster ? "#fff4e2" : "#c98a4a", tail = rooster ? "#2f5fa8" : "#8a5a2e";
  // tail
  if (rooster) { for (const [dx, dy, c] of [[-34, -66, "#2f8f5a"], [-40, -52, tail], [-44, -36, "#e0303a"]] as [number, number, string][]) p.ell(x + dx * s, y + dy * s, 14 * s, 30 * s, c, 4, 0, 360, -0.6); }
  else p.ell(x - 32 * s, y - 44 * s, 14 * s, 20 * s, tail, 4, 0, 360, -0.5);
  p.stroke([[x - 6 * s, y - 14 * s], [x - 8 * s, y]], 5 * s, "#e0a030"); p.stroke([[x + 8 * s, y - 14 * s], [x + 10 * s, y]], 5 * s, "#e0a030");
  p.ell(x, y - 36 * s, 34 * s, 26 * s, body, 5);
  p.ell(x + 22 * s, y - 66 * s, 17 * s, 18 * s, body, 5);
  if (rooster) for (const [dx, dy] of [[14, -86], [22, -90], [30, -86]]) p.ell(x + dx * s, y + dy * s, 7 * s, 9 * s, "#e0303a", 3);
  else p.ell(x + 22 * s, y - 84 * s, 6 * s, 5 * s, "#e0303a", 3);
  p.poly([[x + 36 * s, y - 70 * s], [x + 50 * s, y - 65 * s], [x + 36 * s, y - 60 * s]], "#ffc23a", 3);
  if (rooster) p.ell(x + 34 * s, y - 52 * s, 5 * s, 9 * s, "#e0303a", 3);
  p.dot(x + 26 * s, y - 70 * s, 3.5 * s);
};
const egg = (p: Pen, x: number, y: number, s: number, col = "#fff8ea") => { if (s > 0.01) p.ell(x, y - 22 * s, 17 * s, 22 * s, col, 5); };
const arrow = (p: Pen, x0: number, y0: number, x1: number, y1: number, u: number, col: string) => {
  if (u <= 0) return;
  const xe = x0 + (x1 - x0) * u, ye = y0 + (y1 - y0) * u;
  p.line([[x0, y0], [xe, ye]], col, 12);
  const a = Math.atan2(ye - y0, xe - x0), L = 26;
  p.poly([[xe + Math.cos(a) * 10, ye + Math.sin(a) * 10], [xe - L * Math.cos(a - 0.5), ye - L * Math.sin(a - 0.5)], [xe - L * Math.cos(a + 0.5), ye - L * Math.sin(a + 0.5)]], col, 4);
};
/** barn board (400 x 500) */
const fxBarn = (p: Pen, roof: number, roo: number, al: number, ar: number, eg: number, qm: number) => {
  p.poly([[8, 8], [392, 8], [392, 492], [8, 492]], "#f4ecd8", 9);
  p.poly([[28, 70], [372, 70], [372, 472], [28, 472]], "#d9eefb", 5);
  txt(p, "WHICH WAY?", 200, 40, 36, "#6a3fb5");
  const g = p.g; g.fillStyle = "#8fd07a"; g.fillRect(31, 430, 338, 39);
  if (roof > 0) {
    const k = roof;
    const PK: P2 = [200, 250 - 40 * (1 - k)];
    p.poly([[110, 430], [290, 430], [290, 330], [110, 330]], "#d8473a", 6);                  // barn wall
    p.poly([[175, 430], [225, 430], [225, 370], [175, 370]], "#f4ecd8", 5);                 // door
    p.stroke([[175, 370], [225, 430]], 5); p.stroke([[225, 370], [175, 430]], 5);
    p.poly([[80, 340], PK, [320, 340]], "#8a3a2e", 7);                                      // roof
  }
  const PX = 200, PY = 250;
  chicken(p, PX - 8, PY + 4, roo, true);
  arrow(p, PX - 40, PY + 30, 70, 330, al, "#ffd34a");
  arrow(p, PX + 40, PY + 30, 330, 330, ar, "#4ad1ff");
  if (al >= 1) txt(p, "LEFT?", 82, 395, 30, "#ffd34a", 7);
  if (ar >= 1) txt(p, "RIGHT?", 318, 395, 30, "#4ad1ff", 7);
  if (eg > 0) { egg(p, PX + 24, PY + 2, eg * 0.9); txt(p, "?", PX + 24, PY - 58, 50 * Math.min(1, eg), "#ffd34a", 9); }
  if (qm > 0) txt(p, "?!", 200, 140, 110 * Math.min(1.15, qm), "#ffd34a", 12);
};
/** reveal card (400 x 500): u = stamp pop on the rooster */
const fxReveal = (p: Pen, stamp: number) => {
  p.poly([[8, 8], [392, 8], [392, 492], [8, 492]], "#f4ecd8", 9);
  txt(p, "WHO LAYS EGGS?", 200, 42, 34, "#6a3fb5");
  p.poly([[24, 76], [196, 76], [196, 470], [24, 470]], "#e4f6e0", 5);
  p.poly([[204, 76], [376, 76], [376, 470], [204, 470]], "#fbe2e0", 5);
  chicken(p, 100, 300, 1.25, false); egg(p, 150, 300, 0.9);
  txt(p, "HEN", 110, 360, 44, "#2f8f5a", 8); txt(p, "YES!", 110, 420, 36, "#ffffff", 8);
  chicken(p, 280, 300, 1.25, true);
  txt(p, "ROOSTER", 290, 360, 40, "#e0303a", 8); txt(p, "NO EGG!", 290, 420, 36, "#ffffff", 8);
  if (stamp > 0) {
    const s = Math.min(1.0, stamp), g = p.g;
    g.save(); g.translate(290, 205); g.rotate(-0.22); g.scale(s, s);
    g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(-72, -30, 144, 60);
    g.strokeStyle = "#e0303a"; g.lineWidth = 9; g.strokeRect(-72, -30, 144, 60);
    g.fillStyle = "#e0303a"; g.font = "bold 31px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("0 EGGS", 0, 3);
    g.restore();
  }
};
/** speech bubble (360 x 220) */
const fxGuess = (p: Pen) => {
  p.poly([[20, 20], [340, 20], [340, 160], [120, 160], [70, 205], [80, 160], [20, 160]], "#ffffff", 8);
  const g = p.g; g.fillStyle = "#e09a1a"; g.font = "bold 84px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("LEFT!", 180, 94);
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
  const dust = new Flow({ seed: 3, n: 140, box: [-3, 3, 0.4, 3.0, 0.2, 4.2], life: 7, speed: 0.12, drift: [0, 0.05, 0], size: 0.05, color: "#ffe6a0", glow: 1.6 });
  const burst = new Flow({ seed: 9, n: 120, box: [BX - 0.45, BX + 0.45, BY - 0.4, BY + 0.5, AZ - 0.15, AZ + 0.05], life: 2.2, speed: 0.35, drift: [0, 0.22, -0.05], size: 0.045, color: "#fff2b0", glow: 2.6 });
  root.add(dust.pts, burst.pts);
  const rays = new GodRays(V(2.6, 4.6, 4.8), V(-0.9, 0.6, 1.4), { n: 5, width: 1.1, opacity: 0.32, spread: 0.45, color: "#ffe2a8" }); root.add(rays.group);
  SETS.push({ dust, burst, rays, tufts, lights });
};
const pose = (id: number, t: number) => {
  const reveal = clamp01((t - FLIP) / 0.6) * clamp01((37.3 - t) / 0.6);
  for (const { lights, tufts, dust, burst, rays } of SETS) {
    lights.update(t, 1 + 0.6 * reveal);
    tufts.update(t);
    dust.update(t, id === 14 ? 1.3 : 0.9);
    burst.update(t, reveal);
    rays.update(t, id === 14 ? 0.7 : id === 12 ? clamp01((t - FLIP) / 0.6) : 0);
  }
};

// ---------------- cameras ----------------
const trEye: V3 = [TRAV_P[0], 1.55, TRAV_P[2]], gEye: V3 = [GUARD_P[0], 1.72, GUARD_P[2]];
const board: V3 = [BX, BY, AZ];
const WIDE = (f: number, f0: number) => dolly([-1.1, 1.9, -4.3], [-1.1, 1.3, 2.0], pushK(f, f0, 0.0014), { fov: 58 });
const GCL = (f: number, f0: number) => dolly([-0.15, 1.74, 0.6], gEye, pushK(f, f0, 0.0022, 0.008, 18), { fov: 34 });
const TCL = (f: number, f0: number, punch = 0) => dolly([-2.05, 1.6, -1.0], trEye, pushK(f, f0, 0.002, punch, 22), { fov: 34 });
const MAP = (f: number, f0: number) => dolly([BX, BY + 0.02, AZ - 2.35], [BX, BY, AZ], pushK(f, f0, 0.0006), { fov: 40 });
const MED = (f: number, f0: number) => dolly([-0.35, 1.55, AZ - 3.6], [-0.35, 1.38, AZ + 0.4], pushK(f, f0, 0.0012), { fov: 50 });
const S9 = (f: number) => dolly([-2.05, 1.6, -1.2], trEye, Math.exp(-0.0024 * (f - 672)), { fov: 36 });
const HOLD = (f: number, f0: number) => dolly([-2.2, 1.68, -1.25], [TRAV_P[0] - 0.22, 1.66, TRAV_P[2]], pushK(f, f0, 0.002, 0.007, 20), { fov: 40 });
const WIDE2 = (f: number, f0: number) => dolly([0.0, 1.75, -6.6], [0.0, 1.45, 2.0], pushK(f, f0, 0.0008), { fov: 70 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => WIDE(f, 0) }], 2: [{ f: 93, s: (f) => MAP(f, 93) }], 3: [{ f: 270, s: (f) => MED(f, 270) }], 4: [{ f: 330, s: (f) => GCL(f, 330) }],
  5: [{ f: 405, s: (f) => TCL(f, 405) }], 6: [{ f: 486, s: (f) => GCL(f, 486) }], 7: [{ f: 510, s: (f) => MAP(f, 510) }],
  8: [{ f: 609, s: (f) => WIDE(f, 609) }], 9: [{ f: 672, s: S9 }], 10: [{ f: 837, s: (f) => WIDE(f, 837) }],
  11: [{ f: 867, s: (f) => HOLD(f, 867) }], 12: [{ f: 930, s: (f) => MAP(f, 930) }], 13: [{ f: 1080, s: (f) => GCL(f, 1080) }],
  14: [{ f: 1125, s: (f) => WIDE2(f, 1125) }],
};
const KICKS: [number, number][] = [[WRONG, 0.6], [28.0, 0.5], [FLIP, 0.55], [STAMP, 0.5], [QM, 0.35], [EGG_T, 0.3]];
const camAt = (id: number, f: number) => applyKick(runKeys(CAMS[id], f), kickAt(T(f), KICKS));
const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 93, cInf: 10, focus: () => board }, { f: 270, cInf: 4, focus: () => board }, { f: 330, cInf: 14, focus: () => gEye },
  { f: 405, cInf: 14, focus: () => trEye }, { f: 486, cInf: 14, focus: () => gEye }, { f: 510, cInf: 10, focus: () => board },
  { f: 609, cInf: 0 }, { f: 672, cInf: 13, focus: () => trEye }, { f: 837, cInf: 0 }, { f: 867, cInf: 12, focus: () => trEye },
  { f: 930, cInf: 10, focus: () => board }, { f: 1080, cInf: 14, focus: () => gEye }, { f: 1125, cInf: 0 },
];

// ---------------- cast ----------------
const GUARD: Outfit = { ...townsfolk(2), jacket: "#6a3fb5", hat: "tophat", moustache: "#2a201a" };
const TRAV: Outfit = { jacket: "#2f8f8a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#3a2a20", skin: "#e8b48a" };
const mouthFor = (who: string, t: number, rest: MouthK): MouthK => { const a = talkAt(VV, who, t); return a < 0.18 ? rest : a < 0.55 ? "o" : "O"; };
const grow = (t: number, a: number, d: number) => q(glide((t - a) / d), 16);
const stage = (_id: number, t: number, _f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const think = t >= THINK_A && t < THINK_B;
  const solved = t >= 29.0;
  const tExpr: Expr = solved ? "grin" : t >= 28.0 ? "neutral" : think || (t > 16.3 && t < 20.4) ? "nervous" : t > 13.5 && t < 16.2 ? "grin" : "neutral";
  const rest: MouthK = tExpr === "grin" ? "grin" : tExpr === "nervous" ? "wave" : "dash";
  const wv = solved ? q(0.9 * clamp01((t - 29.0) / 0.25), 20) : undefined;
  out.places.push(person(cam, { i: 21, o: TRAV, okey: "trav" } as Who, TRAV_P[0], TRAV_P[1], TRAV_P[2], { side: false, mirror: false },
    { mode: "stand", expr: tExpr, mouth: mouthFor("traveler", t, rest), blink: lidAt(t, 21), look: think ? q(Math.sin((t - THINK_A) * 2.2), 4) : 0,
      wave: wv, facing: 1 }, {}));
  blob(out, TRAV_P[0], TRAV_P[1], TRAV_P[2]);
  const gExpr: Expr = t > 38.0 ? "laugh" : t > 35.9 ? "grin" : (t > 16.2 && t < 17.4) ? "grin" : "stern";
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
      const intro = t < 3.0;
      const roof = intro ? 1 : grow(t, ROOF_T, 0.5), roo = intro ? 1 : q(pop(t, ROO_T), 12);
      const al = grow(t, AL_T, 0.6), ar = grow(t, AR_T, 0.6), eg = t < EGG_T ? 0 : q(pop(t, EGG_T), 12), qm = t < QM || t > 20.4 ? 0 : q(pop(t, QM), 12);
      out.fx.push({ key: `barn${roof}|${roo}|${al}|${ar}|${eg}|${qm}`, cw: 400, ch: 500, draw: (p) => fxBarn(p, roof, roo, al, ar, eg, qm), x: BX, y: BY, z: AZ, w, h });
    } else {
      const s = t < STAMP ? 0 : q(pop(t, STAMP), 12);
      out.fx.push({ key: `reveal${s}`, cw: 400, ch: 500, draw: (p) => fxReveal(p, s), x: BX, y: BY, z: AZ, w, h });
    }
  }
  for (const t0 of [FLIP + 0.15, STAMP, ROO_T, EGG_T]) {
    const u = (t - t0) / 0.7;
    if (u > 0 && u < 1) { const uq = q(u, 24); out.fx.push({ key: `burst${uq}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, uq), x: BX, y: BY + 0.2, z: AZ - 0.02, w: 0.7, h: 0.7 }); }
  }
  const BUB: V3 = [TRAV_P[0] + 0.13, 1.99, TRAV_P[2] - 0.05];
  if (t >= 13.6 && t < 16.9) {
    const k = pop(t, 13.6) * clamp01((16.9 - t) / 0.25);
    out.fx.push({ key: "left", cw: 360, ch: 220, draw: fxGuess, x: BUB[0], y: BUB[1], z: BUB[2], w: 0.34 * k, h: 0.208 * k });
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

export const ROOSTER: Film = {
  total: TOTAL, shots: SHOTS, xfade: XFADE, camAt, dofAt: dofFrom(DOF), stage, build: (root) => build(root), pose, houses, trees,
  plaza: [-10, 10, -14, 10],
};
export const ROOSTER_FRAMES = TOTAL;
void CD;
