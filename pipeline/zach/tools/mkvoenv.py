#!/usr/bin/env python3
"""kvo outdir -> voenv.js (ENV, L, TOTAL, CAPS). Word times proportional to word length inside each line."""
import json, re, sys
sys.path.insert(0, '/home/claude/zach/tiny2'); from captions import chunks
od, out = sys.argv[1], sys.argv[2]
tl = json.load(open(f'{od}/timeline.json')); env = json.load(open(f'{od}/env.json'))['env']
caps = []
for ln in tl['lines']:
    ws = [w for w in ln['text'].split() if re.search(r'\w', w)]
    wt = [len(re.sub(r'\W', '', w)) + 1.5 + (2.0 if re.search(r'[.,?!;:]$', w) else 0) for w in ws]
    tot = sum(wt); t = ln['start']; d = ln['end'] - ln['start']; words = []
    for w, k in zip(ws, wt):
        e = t + d * k / tot; words.append({'w': w.replace('...', ''), 's': t, 'e': e}); t = e
    gs = chunks(words)
    for i, g in enumerate(gs):
        txt = re.sub(r'[.,;:]+$', '', ' '.join(x['w'] for x in g)).strip()
        txt = re.sub(r'(?<=\w)[.,;:](?=\s)', '', txt)
        c = [round(g[0]['s'], 2), txt]
        if i == len(gs) - 1: c.append(round(ln['end'] + 0.05, 2))
        caps.append(c)
L = [l['start'] for l in tl['lines']]
open(out, 'w').write(f"export const ENV = {json.dumps(env)};\nexport const L = {json.dumps(L)};\nexport const TOTAL = {tl['total']};\nexport const CAPS = {json.dumps(caps)};\n")
print(len(caps), 'captions; total', tl['total'])
