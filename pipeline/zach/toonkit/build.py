#!/usr/bin/env python3
"""Make a toon-style copy of an engine project: build.py <project_dir> <out_dir>"""
import shutil, sys, re, os
src, out = sys.argv[1], sys.argv[2]
kit = os.path.dirname(os.path.abspath(__file__))
os.makedirs(out, exist_ok=True)
shutil.copytree(f'{src}/src', f'{out}/src', dirs_exist_ok=True)
for f in ('index.html', 'render.mjs'): shutil.copy(f'{src}/{f}', f'{out}/{f}')
shutil.copy(f'{kit}/toon.js', f'{out}/src/toon.js')

def sub(path, old, new):
    s = open(path).read(); assert old in s, (path, old[:60]); open(path, 'w').write(s.replace(old, new, 1))

sub(f'{out}/src/human.js', "  H.setMouth(0);\n  return human;",
    "  H.setMouth(0);\n  human.setMouth = v => { human.mouthV = v; };\n  root.traverse(o => { if (o.isMesh) o.userData.body = true; });\n  (globalThis.__humans ||= []).push({ h: human, opts });\n  return human;")
m = f'{out}/src/main.js'
sub(m, "import { SHOTS,", "import { applyToon, addClouds, neededBack, dolly } from './toon.js';\nimport { SHOTS,")
sub(m, "composer.addPass(renderPass);\ncomposer.addPass(bokeh);", open(f'{kit}/post.js').read())
sub(m, "  composer.render();\n  // captions", """  // framing is decided once per shot, from three moments of it, so it never pumps
  if (shot.back === undefined) {
    let back = 0; const d = def.end - def.start;
    for (const u of [0.1, 0.5, 0.9]) { shot.update(d * u, def.start + d * u); back = Math.max(back, neededBack(shot.scene, cam)); }
    shot.back = Math.min(back, 3.2); shot.update(lt, t);
  }
  dolly(cam, shot.back, lt / (def.end - def.start), (r.dof && r.dof.focus) || r.focus || 6);
  shot.scene.userData.sky.position.copy(cam.position);
  applyToon(shot.scene, cam, t, PROJ); addClouds(shot.scene, cam);
  bokeh.enabled = false;
  prepass(shot.scene, cam, r.focus);
  composer.render();
  // captions""")
sub(m, "const W = 720, H = 1280;", f"const W = 720, H = 1280;\nconst PROJ = '{os.path.basename(os.path.normpath(src))}';")
sub(m, "renderer.setPixelRatio(1);", "renderer.setPixelRatio(window.devicePixelRatio);")
s = open(m).read().replace("samples: 4, type: THREE.HalfFloatType });\nconst composer", "samples: 4, type: THREE.HalfFloatType });\nconst composer")
if any(k in os.path.basename(os.path.normpath(src)) for k in ('qhens', 'ans', 'q1')): s = s.replace("maxR: { value: 9 * PR / 1.5 }", "maxR: { value: 2 * PR / 1.5 }")   # puzzle text must stay sharp
open(m, 'w').write(s)
sub(f'{out}/render.mjs', "viewport: { width: 720, height: 1280 } });", "viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1.5 });")
