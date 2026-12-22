# VISUAL FX UPGRADE (owner request 2026-12-22, apply from 2026-12-23 reels onward)
Engine: three.js + Remotion (toon/ folder), software render on 2 CPU, ~0.55 fps. Every effect must be applied PROPERLY (look at stills,
not just enabled) and stay inside the render budget (<= ~2x current frame time; if a reel would exceed ~2.5 h render, drop the costliest
effect for that reel, never ship a glitchy one). Cheap = on by default; costly = only on hero shots / quality-checked.

| # | Effect | How in our engine | Cost | Use it for |
|---|--------|-------------------|------|-----------|
| 1 | Emissive + bloom | MeshStandard/Basic emissive materials + the existing bloom pass; emissive windows, honey glow, jets, mech eyes, countdown, puzzle reveals | low | every reel (default) |
| 2 | Alpha masking | alphaMap/alphaTest cut-outs for leaves, fur cards, grass blades, fences, god-ray cards, stencil reveals/wipes | low | every reel |
| 3 | Procedural textures | canvas/noise generated maps (wood grain, bricks, grass, fur, stone, clouds) via paint.ts; no downloads | low | every reel |
| 4 | Fractal trees | recursive L-system branches (instanced cylinders + leaf cards, seeded, wind sway) for forests/castle grounds | low-med | scenery |
| 5 | Displacement mapping | high-seg plane displaced by noise heightmap for hills, dunes, cobbles, castle mounds (vertex displacement) | med | terrain |
| 6 | Soft shadows (PCSS) | PCSS shader chunk patch on the sun light (variable penumbra) or PCFSoft fallback with bigger radius | med | wides + hero close-ups |
| 7 | Ambient occlusion (GTAO) | GTAOPass from three/examples at half resolution, or baked/contact-AO fallback (blob shadows + vertex AO) | HIGH | hero shots only |
| 8 | Planar reflection | Reflector on water/polished floor/table at half-res, low-opacity blend | med-HIGH | water/table scenes |
| 9 | Flow-map particle system | CPU particles advected by a seeded curl-noise flow field (fireflies, pollen, sparks, snow, magic dust), additive sprites | low-med | ambience + payoffs |
| 10 | Volumetric lighting | cheap god-rays: additive cone/cards with depth fade + noise, or screen-space radial blur of the light; fog density | med | sunsets, castle, reveals |

## Rules
- Every reel uses at least: #1 emissive+bloom, #3 procedural textures, #9 particles, and 2 more that fit the scene (e.g. #4/#5 for outdoors, #10 for sunset/castle, #8 for water/table).
- Add to QA_GATE section D: "D5. Effects look right in stills (no shadow acne, no bloom washing out faces/captions, no reflection leaks, particles not covering faces); render time within budget."
- Test each new effect on 3 check stills BEFORE a full render. Keep effect code in toon/fx/ (one file per effect, seeded, deterministic per frame - frames are rendered out of order).
- Faces and captions stay readable: never let bloom/volumetrics/particles reduce face contrast.
- Log which effects each reel used and its render time in state.json ("fx": [...], "render_min": N) so the next run can tune the budget.
