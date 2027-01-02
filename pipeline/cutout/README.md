# 3D cutout style (owner, 28 Dec 2026): use wherever possible

Skill: owner's upload `3d-cutout-shorts.zip` ("3d-cutout-shorts-threejs"). It has NO licence file and this repo is public:
NEVER commit its files here. Only our own `videos/<slug>/` files (scene.js, vo.json) live in this folder.
A fresh session needs the skill from the owner (account skill or re-upload). Without it, use the toonkit cartoon look.

Use for EVERY reel on both accounts (owner, 29 Dec 2026). Puzzle answer template: clockans/.
Skill not in the session: fetch `3d-cutout-shorts.zip` with the Google Drive connector.

## Setup on a no-GPU box
- Copy the skill to a working folder; `npm install three@0.187.0 --no-save --ignore-scripts --omit=optional`
- tools/render.mjs: ANGLE='swiftshader', add '--enable-unsafe-swiftshader','--headless','--no-sandbox', and remove the
  software-renderer exit on '/hello'.
- CHROME=/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell FFMPEG=ffmpeg
- Voice: /home/claude/vo/kvo.py videos/<slug>/vo.json videos/<slug>; script.txt = the lines; `node tools/words.mjs videos/<slug> --align`
- `node tools/render.mjs videos/<slug> --board`, then `--video --blur off` (~0.4 s/frame, 2 workers); loudnorm to -14 LUFS.
- scene.js must export `film({ words, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, build: () => s.build(s) })) })`.

## Finishing (our files)
Copy mix.py and finish.sh into the skill working folder. `bash finish.sh <slug> <shot start times> [bell times]` adds music + SFX,
loudness, checks and a contact sheet. Latest full examples: tickle2/ (curiosity, 31 s) and clockq/ (puzzle question, 21 s).

## Buffer upload (2 Jan 2027)
upload_asset with `file` {name, size} then `curl --fail-with-body -X PUT --data-binary @file <upload.url>` works from the cloud box: no GitHub temp hosting needed. Pass the exact byte size (stat -c %s).
