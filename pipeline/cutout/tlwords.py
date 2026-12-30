#!/usr/bin/env python3
"""tlwords.py <videos/slug>: words.json/words.js from kvo timeline.json (per line, spread by syllable-ish length)."""
import json,sys,re
d=sys.argv[1]; tl=json.load(open(f"{d}/timeline.json")); out=[]
for L in tl['lines']:
    ws=L['text'].split(); wt=[max(2,len(re.sub(r'[^A-Za-z0-9]','',w)))+ (3 if re.search(r'[,.!?]$',w) else 0) for w in ws]
    T=L['end']-L['start']; s=sum(wt); t=L['start']
    for w,k in zip(ws,wt):
        dt=T*k/s; out.append({"i":len(out),"w":w,"start":round(t,3),"end":round(t+dt*0.92,3)}); t+=dt
json.dump(out,open(f"{d}/words.json","w"))
open(f"{d}/words.js","w").write("export default "+json.dumps(out)+";\n")
print(' '.join(f"{x['i']}:{x['w']}@{x['start']:.2f}" for x in out))
