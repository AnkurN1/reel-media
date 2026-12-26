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
    "  H.setMouth(0);\n  root.traverse(o => { if (o.isMesh) o.userData.body = true; });\n  (globalThis.__humans ||= []).push({ h: human, opts });\n  return human;")
m = f'{out}/src/main.js'
sub(m, "import { SHOTS,", "import { applyToon, addClouds } from './toon.js';\nimport { SHOTS,")
sub(m, "composer.addPass(renderPass);\ncomposer.addPass(bokeh);", open(f'{kit}/post.js').read())
sub(m, "  composer.render();\n  // captions", "  applyToon(shot.scene, cam); addClouds(shot.scene, cam);\n  bokeh.enabled = false;\n  prepass(shot.scene, cam, r.focus);\n  composer.render();\n  // captions")
sub(m, "renderer.setPixelRatio(1);", "renderer.setPixelRatio(window.devicePixelRatio);")
s = open(m).read().replace("samples: 4, type: THREE.HalfFloatType });\nconst composer", "samples: 4, type: THREE.HalfFloatType });\nconst composer")
if 'qhens' in src: s = s.replace("maxR: { value: 9 * PR / 1.5 }", "maxR: { value: 2 * PR / 1.5 }")   # puzzle text must stay sharp
open(m, 'w').write(s)
sub(f'{out}/render.mjs', "viewport: { width: 720, height: 1280 } });", "viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1.5 });")
