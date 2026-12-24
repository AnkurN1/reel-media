# Daily reel runbook (snip_farming + viral_ai_clash)

Owner's standing instructions (Ankur, Asia/Kolkata):
- **snip_farming: 1 reel every day, posts at 08:00 IST.** Continues the puppy-vs-bears series (or something new in the same world if the series needs a break).
- **viral_ai_clash: 2 reels every day, at 08:00 and 19:00 IST.** Dopamine content: puzzles, riddles, brain teasers, short twist stories. Always a hook, a **5-second "PAUSE AND THINK" countdown** before the answer (5-4-3-2-1 with ticks + heartbeat, "comment your answer first"), then a satisfying reveal and a CTA (comment / save / send to a friend / follow).
- **Post automatically** (owner chose this). Schedule the finished reel in Buffer with `create_post` mode `customScheduled` at the slot time (or `shareNow` if the slot has passed), `metadata.instagram = {type: "reel", shouldShareToFeed: true}`, `schedulingType: "automatic"`. Never re-post or delete anything already live.
- Content rules: original stories only, never copy another creator's video, characters, script or shots. Classic public-domain puzzles are fine, told in our own words. Kid-friendly, no violence beyond cartoon slapstick (honey, pillows, snacks), no real people, no brands.

## Setup (every run, ~5 min)
```
git clone https://github.com/AnkurN1/reel-media.git /home/claude/reel-media   # or git pull
bash /home/claude/reel-media/pipeline/setup.sh
```
Then read `pipeline/state.json` (series so far, puzzles already used, channel ids).

## Look + engine
`/home/claude/studio3d/src/videos/toon/` is the cartoon-3d-short look (ink outlines, painted town, depth of field, glide
cameras) as a reusable engine. A film is one file in `films/` exporting a `Film`: shots, camera keys, lens (DOF) table,
`stage()` (who stands where doing what, per frame), optional `build()`/`pose()` for set pieces. **Copy the closest
existing film and adapt it**: `bears.ts`/`castle.ts` (army, puppy, general, honey, castle), `riddle.ts` (wall, doors,
guards, traveler, thinking pause via time-remap), `boxes.ts` (table, crates, labels, natural-timing puzzle with countdown).
Characters: `critters.ts` (bear, general, puppy + coat variants, mech, jet, props/fx cards), `toon.ts` (`soldier()` and human
outfits, expressions, mouths). Register new films in `src/Root.tsx`.

Hard-won rules:
- Vertical 9:16 frames are narrow: horizontal half-FOV is ~12.7° at fov 44. Check every character you need is actually in frame (wide shots: fov 58, centre the camera on the group).
- The camera looks along +z from the -z side, so **+x appears on screen LEFT**. A character's raised (wave) hand is on screen right → put held props at x − 0.4.
- Captions/countdown must never cover faces (countdown number sits at `\pos(200,840)`).
- Never pitch-shift voices (that's what made them sound like old TTS).

## Voice (locked cast, Kokoro, free, offline)
`/home/claude/vo/kvo.py` — narrator `af_heart` (female, owner loves it), bears / male heroes `am_michael` (owner picked "option 1"),
puppy `af_bella`, a second male `am_fenrir`. Do not change the cast. Write `k_<name>.json` (lines with who/text/gap; give the
countdown line a ~2.2 s gap, then a "Time's up!" line) and run `python3 kvo.py k_<name>.json k<name>`. Copy timeline+env into
`films/data/<name>.json` (see how boxes.json was made: `{"total","lines","env"}`). Lip sync reads `env`.

## Build → check → render (budget ~90 min)
1. Write the film; `npx tsc --noEmit -p tsconfig.json`; `npx remotion bundle src/index.ts --out-dir build_<name>`.
2. Render ~10 check stills with `restill.mjs` (2 workers), contact-sheet them, LOOK at them, fix framing; repeat until right.
3. Full render: **only ever with `restill.mjs`** (one page per browser; the `remotion render --concurrency` path produced
   mosaic-glitch frames). Two workers: `SKIP_EXISTING=1 node restill.mjs build_<name> <Comp> all.json out/<name>/frames 0 2` and `... 1 2`,
   run under nohup (the workspace can restart; SKIP_EXISTING resumes). ~0.55 frames/s total.
4. `python3 glitch_scan2.py <scan dir of 54x96 pngs> bad.json` on downscaled frames; re-render anything flagged.
5. Music: `uv run $BEATS <name> --synth ...` inside /home/claude/aud (see pipeline.env), SFX cue list + entry in `mixer.py` CONF,
   captions mapping in `subs.py`, then `./finish2.sh <name> <frames dir>`. ffprobe the result, pull 5 frames and look.
6. **QA GATE (mandatory): open `pipeline/QA_GATE.md`, run every item on the final mp4, fix + re-render until all PASS (max 3 rounds). Record the result in state.json. NEVER host/schedule/post before it passes.**
7. Host the mp4 for Buffer: copy to `videos/` in reel-media, commit, push, use the commit-pinned raw URL
   (`https://raw.githubusercontent.com/AnkurN1/reel-media/<sha>/videos/<file>`), `upload_asset`, then `git rm` it again.
8. Schedule in Buffer (see above), verify status, then append to `state.json` (episode / puzzle + post id) and commit + push.

## Captions for posts
Hook line, one-line setup, CTA (comment answer / save / send to the smartest friend / follow), 5-6 hashtags.
Series reels: "PART N" + the engagement mechanic.


## DAILY PRODUCTION (all 3 reels, one run) - read this first on every scheduled run
Usage limits can kill a run, so production is front-loaded and catch-up runs finish anything missing.
1. Pull repo, run setup.sh, read state.json. Work out TODAY's (Asia/Kolkata) status: which of the 3 slots already have a reel posted/scheduled
   in Buffer (list_posts on both channels): clash 08:00, snip 19:00, clash 19:00. Only make what is MISSING.
2. Do the trend + analytics step in `pipeline/GROWTH.md` once per day (skip if state.json "trends" already has today's date).
3. Make missing reels in this order: clash-morning, snip, clash-evening. Start the next film's voice/build while the previous one renders, but
   never run more than 2 render workers at once (2 CPU). Each reel: build -> check stills -> render -> finish -> QA gate (QA_GATE.md) -> growth items (GROWTH.md) -> schedule.
4. Schedule each as soon as it PASSES (customScheduled at its slot; shareNow only if the slot time already passed). Do not wait for the others.
5. After each reel: commit state.json (+ qa result + learning). If you run low on time/limit, stop cleanly after pushing state; the catch-up runs continue.
6. Never post anything that has not passed QA_GATE.md. If a reel can't pass in 3 rounds, skip it and tell the owner.

## Visual upgrade (from 2026-12-23)
Read `pipeline/VISUAL_FX.md` before building any film; implement missing effects as modules in toon/fx/ and use them as specified.

## CHANGE 2026-12-23: snip_farming plan
The bear/puppy series is STOPPED (do not make Part 6). snip_farming now posts 2/day: 08:00 Tiny Town (pipeline/SERIES_TINYTOWN.md) and
19:00 Fruit drama (pipeline/SERIES_FRUIT.md). viral_ai_clash is unchanged (puzzles 08:00 + 19:00). While state.json snip_plan.approved is false,
build the snip reels but do not schedule them; message the owner for approval.

## CHANGE 2026-12-24 (owner, live): new formats + stories
- snip_farming: Fruit drama DROPPED. Tiny Town APPROVED (EP1 posted 24 Dec 19:00). Testing two new tracks as samples (owner reviews before posting):
  1. **Movie recap series**: animated recap of an adventure story, split into PARTS (Part 1, 2, 3... by story beats), each ends
     "follow so you don't miss Part N+1". Use public-domain stories only (Homer's Odyssey first, riding Nolan's film); never copy a
     film's characters/look. Film: films/odyssey.ts (Part 1 = shots up to Poseidon's revenge).
  2. **Curiosity facts / "what if"** (owner reference: @spoonradioo, IG blocks our tools, ask owner for top reel links). Film: films/hole.ts.
- **Instagram STORIES after every reel**: 20 min after each reel slot, schedule a story (Buffer create_post, metadata.instagram
  {type:"story", shouldShareToFeed:false}, schedulingType automatic) with a 1080x1920 image from `pipeline/stories/mkstory.py
  <frame.png> <out.png> "NEW PART!" "<title>" "WATCH ON OUR PAGE"`. Use a frame from the HOOK, never the answer/reveal.
  Host the png like the reels (commit-pinned raw URL -> upload_asset -> git rm).
