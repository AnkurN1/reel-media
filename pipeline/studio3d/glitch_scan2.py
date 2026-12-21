#!/usr/bin/env python3
"""Find single-frame render glitches: frame i far from both neighbours while the neighbours agree.
usage: glitch_scan.py <scan_dir_of_pngs> <out.json>"""
import sys, glob, json
import numpy as np
from PIL import Image

files = sorted(glob.glob(sys.argv[1] + "/*.png"))
A = np.stack([np.asarray(Image.open(f).convert("RGB"), dtype=np.float32) for f in files])
d = lambda i, j: float(np.abs(A[i] - A[j]).mean())
bad = []
for i in range(len(A)):
    a = i - 1 if i > 0 else None
    b = i + 1 if i + 1 < len(A) else None
    if a is None or b is None:
        # edge frame: compare with the two frames on its one side
        n1, n2 = (i + 1, i + 2) if a is None else (i - 1, i - 2)
        if d(i, n1) > 18 and d(n1, n2) < 6: bad.append(i)
        continue
    if d(i, a) > 10 and d(i, b) > 10 and d(a, b) < 0.75 * min(d(i, a), d(i, b)):
        bad.append(i)
# runs of two bad frames in a row (neighbours of a pair agree with each other)
for i in range(1, len(A) - 2):
    if i in bad or i + 1 in bad: continue
    if d(i, i - 1) > 14 and d(i + 1, i + 2) > 14 and d(i - 1, i + 2) < 6 and d(i, i + 1) < 6:
        bad += [i, i + 1]
bad = sorted(set(bad))
json.dump(bad, open(sys.argv[2], "w"))
print(len(files), "frames, glitches:", len(bad), bad)
