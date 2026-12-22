# QA GATE — no reel is scheduled or posted until it PASSES every item

Written from viral short-form patterns (hook in <3 s, watch-through, sends/shares, loops, clear audio).
Run it on the finished final.mp4 (ffprobe + ~8 frames looked at + captions/audio checked). Score each item PASS/FAIL.
If ANY item fails: fix the film/voice/mix, re-render, re-run the whole gate. Never post "good enough".
Write the filled checklist into state.json under the episode ("qa": {...}) and tell the owner it passed.

## A. Hook & retention (dopamine)
1. Frame 0-1 s is already interesting (character + action or the question on screen), no slow intro/logo.
2. A curiosity gap or stake is clear by 3 s ("Can 1 puppy beat 100,000 bears?" / a puzzle to solve).
3. Something new happens on screen every 2-4 s (cut, camera move, reveal, SFX hit).
4. A payoff/twist lands in the last third; no dead air over 1.5 s.
5. Puzzle/riddle reels: visible "pause and think" countdown (5 s) BEFORE the answer; answer reveal has a satisfying hit.
6. Ending sets up a loop or a next part (cliffhanger / "comment your answer"), and the last frame flows toward frame 0.
7. Length 25-50 s (puzzles 40-50 s ok); no filler.

## B. Story / puzzle correctness
8. Original story, kid-friendly, no copyrighted characters, no real creator's video copied.
9. Logic is airtight: puzzle answer is actually correct and verified step by step in writing; story has cause -> effect.
10. Engagement mechanic is clear (like/comment/share promise) and matches what the NEXT part will deliver.
11. Series continuity: names, characters, outcome of earlier parts respected (state.json).

## C. Voice & audio
12. Locked cast voices only (narr af_heart, general am_michael, puppy af_bella ...); each character recognisable.
13. Lip-sync/mouth moves when that character speaks; no overlapping lines; no cut-off words; no robotic glitches.
14. Voice clearly louder than music (ducking works); loudness ~ -14 LUFS (ffmpeg loudnorm measure), no clipping.
15. SFX sit on the visual hits (impact, countdown ticks, reveal); no silent gaps > 2 s.

## D. Visual quality
16. Glitch scan = 0 flagged frames; looked at 8 frames across the reel by eye.
17. Faces never covered by captions/numbers; nothing important cropped in 9:16; text readable at phone size.
18. Captions: accurate to the spoken words, big, high contrast, in sync, inside Instagram safe zone.
19b. VISUAL_FX.md applied: emissive+bloom, procedural textures, particles + 2 scene-fitting effects, checked on stills, within render budget.
19. Camera/framing: subject centred, no characters out of frame in wides, no clipping/z-fighting.

## E. Post readiness
20. Caption: strong first line (hook), 1-line setup, clear CTA (comment/save/send), 5-6 relevant hashtags, "PART N" for series.
21. File: 1080x1920, H.264/AAC, 30 fps, correct duration, plays from Buffer preview.
22. Account fit: snip_farming = bears/puppy series; viral_ai_clash = puzzles/riddles/stories. Scheduled time per owner (snip 19:00 IST; clash 08:00 + 19:00 IST).
23. Not a duplicate of an already-posted puzzle/episode.

## Retry rule
Up to 3 improvement rounds per reel. If it still fails after 3 rounds, do NOT post: message the owner what failed.
Items needing human taste (voice feel, story feel) that can't be machine-checked: take the best honest look/listen
(transcribe the final audio with the voice script text to confirm lines, view frames) and say what you checked.
