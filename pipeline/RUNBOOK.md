# >>> CURRENT PLAN (owner, 2026-12-24) - SUPERSEDES ANYTHING BELOW THAT DISAGREES <<<

## >>> STICKMAN = 3D CUTOUT SKILL for EVERY reel on BOTH accounts (owner, 29 Dec 2026) >>>
Owner: "keep this skill for all the things, remember this for stickman renders". This replaces the cartoon toonkit look
AND the cinematic lite3d style below (use those only if the owner asks, or as a last resort if the skill cannot be had,
and then tell the owner). Get the skill: account skill `3d-cutout-shorts`; else Google Drive connector, search the title
`3d-cutout-shorts.zip`, download, unzip in a new folder (never commit its files: no licence, public repo).
Cloud setup + finishing: pipeline/cutout/README.md. Templates (ours): pipeline/cutout/clockq (puzzle question),
pipeline/cutout/clockans (puzzle answer: recap, trap, answer, board, podium top 3, CTA), tickle2 (curiosity).

## >>> LOOK: CARTOON STYLE (owner approved 26 Dec 2026) - EVERY new reel on BOTH accounts uses it <<<
Flat 2D cartoon characters (our own designs) standing in the 3D world, black ink outlines, lens blur, glides + slow push-ins.
Study source: github.com/mromidev/claude-animated-shorts (look and pacing only; never its characters, scripts or shots).
Build: write the film as before (copy the closest template project, shots.js with makeHuman characters), then
  `python3 <repo>/pipeline/zach/toonkit/build.py <project_dir> /home/claude/zach/toon_<name>; ln -s /home/claude/zach/node_modules /home/claude/zach/toon_<name>/node_modules`
and render THAT folder. Output is already 1080x1920 (finish.sh still used for audio/loudness). ~2 s per frame per worker: a 60 s reel
takes ~30 min on 2 workers, so start the earliest slot first.
- toonkit/toon.js: CAST = per character (keyed by cloth colour: hat, hair, dress, default face). BEATS = face changes by time, keyed by
  the project folder name. Add entries for each new film so faces react to every line; no character may keep one face all film.
- Check stills for every shot: heads inside frame, hook frame shows a face, signs/boards readable.
Script shape: In This Town 45-60 s (section below); What-if 55-65 s ("If X, you'd..." -> 3 bigger
consequences -> "You see," + everyday comparison -> twist); Puzzle 25-30 s; Adventure recap 55-65 s (danger first -> 4 beats -> cliffhanger).
Keep captions and the comment/follow ending. Fast steady narration.

## >>> CINEMATIC STYLE "3d-animator-lite" (owner, 27 Dec 2026): use it wherever it can work, from 28 Dec on <<<
Engine + rules + licence + speed notes: pipeline/lite3d/README.md (READ IT; never commit the skill's files). It draws sea, sky,
storm, rain, mist, light and things, but NO people, animals, faces, text or sound, and it is slow (~6.7 s/frame at 720x1280).
1. snip_farming 08:00 CURIOSITY = fully in this style (several shots cut together + our narrator, ASS captions with big fact titles,
   mixer.py music/SFX). It is made the day BEFORE, because a 45 s reel takes ~2.5 h to render: by a separate LITE3D afternoon
   run if the owner adds that scheduled task, otherwise by the MORNING RUN as its LAST step (step 5 below: after today's reels and
   stories are scheduled, make TOMORROW's curiosity reel and schedule it for tomorrow 08:00 + story 08:20). The morning run SKIPS this slot when Buffer already has it; only if it is missing does the morning run make a
   cartoon curiosity reel as a fallback (and tells the owner). Topics must suit the engine: oceans, waves, storms, lightning,
   weather, light, the sky, lighthouses, ships/boats as objects. Done: biggest waves (28 Dec), lightning hits the sea (29 Dec). Ideas: how deep is the ocean (Mariana
   Trench); why is the sea salty; what happens when lightning hits the sea; how fast raindrops fall; why sunsets are red; the
   biggest hailstones; the Bermuda Triangle (myth vs facts); why a paper boat floats (and when it sinks); tsunami vs normal wave;
   how a lighthouse beam reaches 40 km. Verified facts only, sources in state.json.
2. MOVIE RECAP 19:00 and IN THIS TOWN 19:00: add 1-2 CINEMATIC INSERTS (3-5 s each, no characters) made with the engine at the
   start of the morning run, cut into the cartoon reel: e.g. the ship alone on a golden sea, a storm with lightning, an island in
   mist, a lighthouse beam, the town's sky at sunset. Budget: at most ~250 frames (~28 min) of insert rendering per run; skip the
   inserts if the 19:00 reels would otherwise be late. Grade them warm/cool to sit next to the cartoon shots.
3. Puzzle question / answer reels stay cartoon (they need text boards, faces and the podium), but every cartoon reel follows the
   engine's look rules where it can: one low light source beside/behind the subject, shade a different colour from the light, haze
   between near and far, one smooth camera move per shot, something new every 2 s, no burnt-white or black patches.

## >>> snip_farming 19:00 = "IN THIS TOWN" (owner, 26 Dec 2026) - REPLACES TINY TOWN from 27 Dec <<<
LOOK (owner, 28 Dec 2026): blocky 3D story style (owner's uploaded "blocky-3d-story-video" skill) for In This Town / In This World
reels. Story files: pipeline/blocky/<town>/.
Read pipeline/blocky/STYLE.md first (story formula + next stories; its formula replaces the 'Shape' below) and
pipeline/blocky/CLOUD_RENDER.md. The skill engine is NOT in this repo (no licence to publish it): if a run does not
have the skill, use the toonkit cartoon look and say so.
Owner asked for "in this town / in this world" rule-story reels instead of Tiny Town. Do NOT make new Tiny Town episodes.
Each reel is a standalone story in a new town (or world) with one impossible rule. 45-60 s, our own rules and characters only
(never copy another creator's story, characters or game look). Cartoon toonkit look.
Shape: (1) line 1 = "In this town, <rule>." with the rule visible on screen at 0 s; line 2/3 = "... except me." (kid narrator);
(2) show the rule working on two townsfolk, one small joke each; (3) the town's life under the rule (status, habits);
(4) the biggest person pushes the rule too far; (5) crisis; the narrator's "weakness" is what solves it; (6) promise + funny
twist that breaks it again; (7) "What would you ...? Tell me below, and follow for the next town."
Template: pipeline/zach/town1 (EP1 "Balloon Town": brag -> balloon grows; 27 Dec), VO pipeline/vo/k_town1.json
(voice "milo" in vo/kvo.py), sound cues_town1 in aud/mixer.py. Fonts/captions as the other reels.
Story (19:20): hook frame, "NEW TOWN!" / "IN THIS TOWN..." / "WATCH ON OUR PAGE".
Rule ideas (use each once; record in state.json in_this_town.done): every lie grows your nose a flower; you can only speak in
questions; yawns freeze time; your shadow does the opposite of you; kindness makes you glow and the power runs on it; whatever you
draw comes true at noon; everyone gets one rewind a day; the more you complain the smaller you get.

## Daily schedule (Asia/Kolkata) - 5 reels/day, all in the 3D engine (pipeline/zach, see "3D engine" section)
| account | 08:00 | 19:00 | 21:00 |
|---|---|---|---|
| snip_farming (6b2534cdb77058c0400f9823) | CURIOSITY reel (3d-animator-lite, made the afternoon before) | IN THIS TOWN story | - |
| viral_ai_clash (6b268b21b77058c0402400b3) | PUZZLE QUESTION only | MOVIE RECAP Part N | PUZZLE ANSWER + leaderboard |
Plus an Instagram STORY 20 min after every reel (pipeline/stories/mkstory.py, hook frame, never the answer).

## Runs
1. MORNING RUN (trigger fires ~05:47 IST, right after the usage limit resets): make the day's reels, in this order, scheduling each
   as soon as it passes QA: (a) puzzle question 08:00, (b) curiosity 08:00, (c) In This Town 19:00, (d) recap part 19:00. If an 08:00
   reel cannot be ready by 08:00, post it with shareNow as soon as it passes (never skip it). Reels for a slot that already has a post
   in Buffer are skipped (check list_posts first; some may have been made the day before).
   (b) is normally already scheduled the day before (cinematic style); make a cartoon curiosity reel only if the slot is empty.
   Render the cinematic inserts for (c)/(d) first (CINEMATIC STYLE item 2), while the puzzle builds.
   (e) LAST STEP, from 28 Dec: if tomorrow's snip_farming 08:00 slot is empty, make TOMORROW's curiosity reel in the
   3d-animator-lite style (pipeline/lite3d/README.md), schedule it for tomorrow 08:00 + story 08:20, and push state after each
   rendered shot so a later run can resume. Tell the owner in the final message.
2. ANSWER RUN (trigger ~20:03 IST): make the 21:00 answer reel for that morning's puzzle.
   FIRST check list_posts: if a 21:00 answer reel is already scheduled (the owner may send the screenshot in another chat), do nothing.
   Latest answer template: pipeline/zach/ans2 (cartoon look, avatars in src/avatars.js which is gitignored: never commit commenter pictures).
   Comment data: the owner emails himself a screenshot of the puzzle's comments with subject "PUZZLE COMMENTS" (Gmail, ankurnarwade1@gmail.com)
   around 20:00. Search Gmail for it (today), download the image attachment(s), READ them, and extract: the first 3 commenters whose answer is
   correct (in comment order, oldest first; use Instagram's relative times shown), their @username, their answer, the relative time, and crop
   each profile picture from the screenshot for the podium medal (avatarTex -> use the crop instead of initials). Count all correct answers;
   NEVER say or show how many others got it right (owner, 26 Dec): after the top 3 say "and many more of you got it right too". Also note the most common WRONG answer for the "Most people said X" beat.
   If there is no email / no correct answers: make the answer-only version (skip the podium beats; say "Winners get featured from tomorrow,
   comment fast!"). Never invent commenters in a real post.
   Template: pipeline/zach/ans1 (answer) and pipeline/zach/q1 (question); fill DATA + VO (vo/k_ans_*.json) and re-render.
3. Both runs: QA_GATE.md (adapted: no countdown needed in the question reel - it ends with "comment your answer, first 3 correct get featured
   tonight at 9"), commit state.json after each reel, message the owner at the end (SendUserMessage + PushNotification summary).

## Series state
- Movie recap (2 Jan): NOW JOURNEY TO THE CENTRE OF THE EARTH (Verne, PD), Part 1 posted 2 Jan 19:00 (pipeline/cutout/jce1; cave(), iceland() crater sets); plan in state.json recap.status.
- (done) Movie recap (30 Dec): AROUND THE WORLD IN 80 DAYS (Verne, PD). Part 1 posted 30 Dec 19:00 in the 3D cutout style (pipeline/cutout/w80p1: elephant, train, ship, clock props; Fogg/Passepartout/Fix/Aouda cards). Plan for Parts 2-3 in state.json recap.status. Captions: build words from kvo timeline with pipeline/cutout/tlwords.py when lines have several voices (words.mjs --align drifted on the multi-voice recap).
- Movie recap (27 Dec): NOW TREASURE ISLAND (Stevenson, public domain). Part 2 posted 28 Dec 19:00 (pipeline/zach/ti2 = island/jungle/fort/rowboat sets, Ben Gunn, Captain). Part 1 posted 27 Dec 19:00 (pipeline/zach/ti1 = latest recap template: inn set, night/day ship deck with deckCam(), barrel, chest, map, Jim/Billy/Silver/pirates; toon CAST adds tricorn/bandana hats + Silver's peg leg). Plan for Part 2/3 in state.json recap.status.
- (done) Movie recap: THE ODYSSEY (Homer, public domain; own 3D designs, not the Nolan film's look). Part 1 posted 24 Dec 19:00, Part 2 25 Dec 19:00 (pipeline/zach/ody2), Part 3 = FINALE 26 Dec 19:00 (pipeline/zach/ody3). SERIES COMPLETE - next recap slot starts a NEW adventure at Part 1 (read the Part 3 comments for votes).
  Part 2 = bag of winds (Aeolus), Circe turns the crew into pigs, the sirens (tied to the mast) + Scylla/Charybdis; ends on shipwreck cliffhanger.
  Part 3 = Calypso's island, home to Ithaca as a beggar, the dog Argos, Penelope's bow test, arrow through 12 axes, reunion (kid-safe: suitors
  flee, no killing). Then pick the next public-domain adventure (Treasure Island, Journey to the Centre of the Earth, Around the World in 80 Days,
  Sinbad...). Each part 40-60 s, ends "Follow so you don't miss Part N+1". Engine project: pipeline/zach/ody1 (copy and extend).
- Tiny Town (RETIRED after EP3, 26 Dec; replaced by In This Town): EP1 posted 24 Dec (Mochi sat on the town hall -> yarn -> bakery); EP2 25 Dec (sneeze -> Mayor's hat lands on Mochi; project pipeline/zach/tiny2); EP3 26 Dec (sleepy Mochi lured down with yarn, hat slides back to the Mayor; pipeline/zach/tiny3 = latest template). 
- In This Town (snip 19:00): EP1 Balloon Town 27 Dec; EP2 complain = shrink 28 Dec (pipeline/zach/town2: Kit, speech bubbles, drain, stairs). Next: a new town and rule each day.
- Curiosity (snip 08:00): "what if" / surprising facts explained in 3D, 30-50 s, hook question on frame 0, verified facts only, CTA
  "would you...? comment / send / follow". Done: hole through the Earth (25 Dec, zach/hole1), Earth stops spinning (26 Dec, zach/spin1 = globe + plaza template), Moon disappears (27 Dec, zach/moon1: cartoon Moon with a face, night plaza).
- Puzzle: question 08:00 + answer 21:00 the same day. Never reuse a puzzle in state.json viral_puzzles_done.

## 3D engine (zach-d-films, pipeline/zach) - how a reel is built (written by the 25 Dec morning run)
1. `mkdir -p /home/claude/zach && cd /home/claude/zach && npm init -y && npm i three @fontsource/montserrat`, then link the
   PRE-INSTALLED playwright (never npm-install playwright): `ln -s $(npm root -g)/playwright node_modules/playwright`.
2. Copy the closest template: `cp -r <repo>/pipeline/zach/<tpl> /home/claude/zach/<name>; ln -s /home/claude/zach/node_modules <name>/node_modules`.
   Film = `src/shots.js` (SHOTS with start/end/build, each build returns {scene, camera, update(t,T)}). Humans face +z; use a
   front-of-face camera helper (frontCam in ody2, shotCU in tiny2) - otherwise you film the backs of heads.
3. VO: write `/home/claude/vo/k_<name>.json`, `python3 kvo.py k_<name>.json k<name>`, then
   `python3 <repo>/pipeline/zach/tools/mkvoenv.py /home/claude/vo/k<name> /home/claude/zach/<name>/src/voenv.js` (ENV mouth envelopes, L line starts,
   TOTAL, CAPS captions; captions are drawn by the page itself).
4. Check stills: `node render.mjs stills 1.5,4.5,... /tmp/x` (~1.4 s/frame), contact-sheet, LOOK, fix cameras.
5. (Never SIGSTOP a worker - playwright times out and it dies. Files over 100 MB: re-encode at -b:v 11-15M.) Render in 2 workers: `nohup node render.mjs video out/a.mp4 30 0 <mid> &` and `... out/b.mp4 30 <mid> &` (~1.3-2 s/frame each), concat
   (ffmpeg concat demuxer). Kill workers by PID only (a pkill pattern like "out/a.mp4" also kills other films' workers).
6. Audio: music `uv run $BEATS <name> --synth --mode .. --tonic .. --flavor lofi` in /home/claude/aud (needs <name>/film.json with duration),
   SFX cues `cues_<name>()` + CONF entry in aud/mixer.py, `python3 mixer.py <name>`.
7. Final: `pipeline/zach/tools/finish.sh v.mp4 /home/claude/aud/<name>/mix.wav final.mp4` (upscales 720x1280 -> 1080x1920, -14 LUFS),
   glitch scan with /home/claude/studio3d/glitch_scan2.py on 54x96 frames, then QA gate, host, schedule.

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
