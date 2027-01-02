# Progress

- 2027-01-02 (afternoon) USB-C Short FINISHED in full quality (1080x1920, 30 a second, 46.6 s, 1,399 pictures, 44 pieces on 20 machines, 13:31-14:23 UTC) and sent; text in docs/UPLOAD_METADATA.md 17. Pieces: branch claude/usb-final-parts; join with videos/usb-cable-short/scene/final_join.sh. Wrench: script v3 OK, voice alex_v4 sent, waiting for the owner on the voice, then the new version is built. Then stapler.
- 2027-01-02 Traffic Short FINISHED in full quality (1080x1920, 40.6 s, 1,218 pictures made on 12 machines, assemble_final.py) and sent. USB: new hook "You just killed your cable. Again!", no pizza, Alex voice recorded (audio/alex_v6.mp3), rough_v4 being built on claude/build-usb-cable. Wrench rough_v1 sent (claude/backlog-impact-wrench), waiting for the owner on speed and sounds.
- 2026-12-30 (late) Everygen voice for both videos (audio/everygen_v6.mp3 traffic, everygen_v3.mp3 USB). Traffic script v6 follows 8r4GfbQUSY0 beat by beat; scene/full.py = whole animation, scene/render_full.sh + assemble_full.py make the rough version (running). USB rough_v1 done; helper makes rough_v2 with the new voice.
- 2026-12-30 (night) Traffic: first 5 s made and sent; owner wants a more playful voice, a pause in the hook, and the line "The guy in front of you just caused a traffic jam". 3 hook versions sent, waiting for the pick (hook + voice), then full rough version. USB: script v3 with a phone; helper session builds the rough version on claude/build-usb-cable with a temporary voice. Drafts of impact wrench, stapler, jet nozzle merged; next = impact wrench, waiting for the owner's OK.
- 2026-12-30 (evening) Owner OK'd: USB cable Short next (videos/usb-cable-short) and a test of 3 helper cloud sessions, one video each up to script + 2 stills: branches claude/backlog-impact-wrench, claude/backlog-stapler, claude/backlog-jet-nozzle (review, show the owner, then merge into claude/channel-brain). Traffic jam: script v5, first 5 s clip rendering.
- 2026-12-30 (later) Owner OK'd the traffic jam; rule: build on proven videos. Script v2 + stills 1_v2 and 4_v2 made (green gap car, shiny road), waiting for OK on v2, then voice + animation.
- 2026-12-30 Traffic jam Short started (videos/traffic-jam-short): market check, script v1, sources, 4 stills. Waiting for the owner's OK on the look and script; nothing animated yet. Stick-to-lock on hold.

- 2026-12-26 CRUSH_FULL_V2.mp4 made and sent (refs/3d/crush_v5): 18.4 s, soft uneven laugh, Mia notices Jake then smiles at the end, heartbeat a phone can play (4 beats in the last shot). s1-s5 and s9 re-rendered, s6-s8 kept from V1 (their blurred classmates still have the old laugh movement). Waiting for the owner's notes and OK to publish. NOT published.

- 2026-12-25 (8) Owner: take off "SHE JUST DID", then full quality. Done: end text gone, hook title on one line (faces clear), sound evened out (-16.1 -> -13.9 LUFS), Mia's slit-like pupil reflections and flat lip colour fixed (`polish` in scene.py). FULL QUALITY RUNNING HERE: `videos/crush-short/v5/render_full.sh <blends> <out>` (720x1280x16, ~6 h, safe to re-run, finished shots land in refs/3d/crush_v5/full/). Same shots also queued on Kaggle at 1080x1920x48. Then: `assemble.py <out dir> <mp4>` and send. Not published without the owner's OK.

- 2026-12-25 (7) ROUGH_MOTION_4.mp4 made and sent (refs/3d/crush_v5): 18.2 s, every frame, 0% still time (ROUGH_3 was 59%, half of that from doubled frames). Waiting for the owner's notes; then full quality (Kaggle run is still queued and holds OLD shots: re-push first). Owner installed a Blender connector on their computer; it is not reachable from this cloud session.

- 2026-12-25 (6) Owner on ROUGH_MOTION_3: close, but the end is weird, movement blocky, dead space near the end, make the hook strong (all 3 hooks: picture, words said, words on screen). Rebuilt in crush v5: 18.2 s (was 21.2), 9 flowing shots, springy movement (Actor.life), flying / whip camera + motion blur, hook = fly in on Jake laughing + text HOW TO SPOT A CRUSH, ending = Jake sad in front while Mia turns and looks at him + SHE JUST DID. Fourth rough render (every frame) running -> ROUGH_MOTION_4.

- 2026-12-25 (5) ROUGH_MOTION_3.mp4 made and sent (refs/3d/crush_v5). Waiting for the owner's notes; then the full-quality render (re-push to Kaggle, the queued run is old).

- 2026-12-25 (4) Owner on ROUGH_MOTION_2: better, but Mia and Leo way more spaced out; laughs a bit weird; classmates darker / faded, our three in vibrant colours. Done in scene.py: Leo on seat (1,2) with an empty desk between, Jake red / Mia yellow / Leo blue, fade() on classmates, darker neutral room, softer giggle + shoulder shake (chuckle()), camera swings Mia -> Leo (s6), two real crowd laughs only. Third rough render running -> ROUGH_MOTION_3.

- 2026-12-25 (3) ROUGH_MOTION_2.mp4 made and sent (refs/3d/crush_v5). Waiting for the owner's notes; then the full-quality render (re-push to Kaggle, the queued run is old).

- 2026-12-25 (2) Owner on ROUGH_MOTION_1: beeping sounds bad; random faces, make it clear WHO he looks at; laughs demonic. Fixed: real recorded heartbeat + crowd laughs (voice/sfx, vidIQ free library), shots rebuilt (s1 s2 s3 s4a s4b s5 s6 s7 s8 s9 s10; over-the-shoulder and two-in-one-frame), Leo now sits beside Mia, laughs = eyes squeezed shut. New rough render running locally -> ROUGH_MOTION_2. The run queued on Kaggle is OLD: re-push before using it.

- 2026-12-25 First MOVING version of the crush Short (rough, 288x512, 12 fps, rendered here in ~28 min): refs/3d/crush_v5/ROUGH_MOTION_1.mp4, sent to the owner for a motion check. Leo's shot s6 was too still: now his smile grows, head moves, two blinks (scene.py). NOTE: the run queued on Kaggle has the OLD s6, so re-render s6 with the final. Next: owner's motion notes, then the HD render.

- 2026-12-24 (later) Owner OK on the still draft; Mia's laugh redone (refs/3d/crush_v5/MIA_LAUGH_FIX_2.jpg). Moving preview of all 13 shots sent to Kaggle (kernel forge-class-render, 576x1024) + HD timing test. Next: download, assemble with v5/assemble.py, check motion, send to the owner, then the HD render.

- 2026-12-24 Mia + Leo approved by the owner ("all is good", only Mia's laugh to fix → fixed). Crush Short v5 STARTED: 3D classroom scene (videos/crush-short/v5/scene.py, 13 shots), edit + sound + captions (v5/edit.py, 21.2 s), 3 voice options (v5/voice). Kaggle: tools/kaggle/push_class.py. Next: owner OK on the storyboard + voice, then the full render, then assembly. Never publish without the owner's ✓.

- 2026-12-22 (night) Jake's 9 s video v3 with the friendly laugh DONE and sent: refs/3d/JAKE3_EXPRESSIONS_9s_v3.mp4. Mia + Leo are now built FROM JAKE'S OWN MODEL (owner's decision, free, no credits): tools/jake3d/cast.py, sheet refs/3d/CAST3_SHEET.jpg. The realistic pictures (CAST_PICK, mia6, leo) and the image-to-3D plan are DROPPED. Next: owner verdict on Mia + Leo, then classroom stills for the crush Short, then the Kaggle render.

- 2026-12-22 Jake's laugh fixed (friendly squint, softer mouth): refs/3d/JAKE3_LAUGH_FIX.jpg (full 9 s v3 video still rendering). Sad face approved by the owner, do not change. Next: owner verdict on the laugh, then Mia + Leo.

- 2026-12-18 Jake eyes fixed (shader-drawn eyes, low gloss): refs/3d/JAKE2_EYES_FIX.jpg. Next: Zack side-by-side (needs i.ytimg.com allowed), then hair.

- 2026-12-18 Jake v3 made (buzz cut, older face, open grin, brighter light): refs/3d/JAKE3_SHEET.jpg + ZACK_VS_JAKE3.jpg. Waiting on owner thumbs-up; then same recipe for Mia and Leo.

- 2026-12-18 Jake v3 9-second expression test rendered: refs/3d/JAKE3_EXPRESSIONS_9s.mp4 (silent, 720x1280). Next: owner verdict, then Mia + Leo with the same recipe.

- 2026-12-21 Jake v3 expressions v2 rendered (smirk, laugh, sad, deadpan clearly readable): refs/3d/JAKE3_EXPRESSIONS_9s_v2.mp4. Next: owner verdict, then Mia + Leo.

## USB Short rough_v2 sent to the owner 2026-12-30 (script v4, 24 fps, 48.8 s). Traffic rough_v1 (44.8 s) sent the same day. Wrench script v2 approved, being built on claude/backlog-impact-wrench. Stapler script v2 + storyboard sent, waiting for OK.

## Now
- **2026-12-15: airplane long final delivered to the owner** (2:08, chapters aligned to scenes). Thumbnail: later (vidIQ has 4 credits,
  a thumbnail costs 22; refill Dec 30). Owner to decide the title wording ("crashed" vs "failed").
- **2026-12-12 (later): Crush Short v3 = real Zack-style 3D (Blender, free).** Own human builder tools/human/build_human.py
  (MakeHuman CC0 body data + our own hair, eyes, teeth, clothes, rig, expressions), classroom scene videos/crush-short/v3/scene.py
  (10 shots, ~1 s cuts), captions (make_captions.py), code-made music bed with a sad 'womp' at the twist (music.py), assemble.sh.
  DONE 2026-12-13: yt videos/15 - crush short/crush_v3_zack.mp4 (14.3 s, 1080×1920, captions + music) sent to owner for ✓. Also: niche research (RESEARCH.md) + channel re-audit
  (docs/CHANNEL_REAUDIT_2026-12-12.md, name pick "So That's How"). Next: owner's notes/✓ on v3 (possible polish: brows on the boy's close-ups); owner picks the channel name + whether Rick stays.
- **2026-12-08 (owner: "thumbnails awful", 30-s lock Short, why views come in bursts):** new long-video thumbnails —
  airplane "THEY ALL FELL." (guy falling off a tower with paper wings) and escalator "HIDDEN HALF?!" (whole 3D escalator,
  red ring, guy pointing); old A/B removed from yt videos/8 + 9. Lock-picking Short v12: voice starts at 0.04 s, big
  "HOW TO PICK A LOCK / IN 30 SECONDS" title on frame 0, 36.0 s rendered → 1.2× = 0:30.0. Research answer on view bursts
  in docs/ANALYTICS_NOTES.md (seed-audience tests; March 2025 view-count change). Master key + heist are SCHEDULED (0 views = normal).
  Next: owner sends Studio "stayed to watch" for the airplane Short + "60 years" clip, and says which old channel he means.
- **2026-12-07 night: owner review fixes done** — master key v11 (new hook: key turns, CLICK, every door bursts open; no Otto in 3D;
  0:26), heist (natural pauses, 'Because' + crossfade, slower ending with a pause, pillar fix, clean first frame; 0:42), lock picking v3
  (tutorial script 'How to pick a lock in 20 seconds…', 0:22). All in yt videos/, sent to owner. Next: owner posts after 12-08.
- **2026-12-07 (later): next 3 posts READY** (owner): master key 0:26 → heist 0:42 → lock picking 'How to Pick a Lock in 20 Seconds' (bigger
  pick motion from frame 1, loops). Spoken channel endings trimmed off both 2D teasers. Titles/descriptions/pinned comments: docs/UPLOAD_METADATA.md.
  Sent all 3 to the owner. Next: owner posts after the 12-08 unpickable clip.
- **2026-12-07: lock-picking Short v2** (videos/pick-short; v1 backed up in v1/) — data-driven: 24.6 s (was 27), voice 1.1×, no spoken
  'full video on my channel' (long video gets ~1 impression), tools moving from frame 1 (IQ lost 68% in sec 1), last frame = first frame
  (escalator rewatched >100%). Sent to owner for ✓. Next: owner ✓ → post after the 12-08 unpickable clip; Liam voice after ~Dec 18.
- **2026-12-03 evening: lock "why" Short v1 RENDERED** → "yt videos/13 - lock why short/" (78.9 s at 1.05×), sent to owner
  for ✓ (style check, never published without ✓). Also wrote docs/VIDEO_SYSTEM.md v0 (topic gate, script beats, visual
  playbook, long-form spine) + docs/CHROME_RESEARCH_PROMPT.md (owner runs it in the Claude Chrome extension; 23 videos,
  no vidIQ credits). Advice given: keep posting the finished Shorts 1/day; hold escalator/airplane topics for 3D remakes.
  Next: owner ✓ on the Short; owner pastes the Chrome report → finalize VIDEO_SYSTEM v1.
- **2026-12-03 afternoon: lock "why" Short v1 (videos/lock-why/v1, ~79 s)** — owner asked to remake the lock video in The Why
  Side's format: realistic 3D lock models (wooden 2,700-year-old pin lock, iron warded lock + skeleton key, Bramah's slider
  lock + his toilet, shop window sign, Hobbs picking it, modern pin lock), our own script + Otto & Gus burglar ending. Voice:
  old Liam lines + 4 new vidIQ lines (14 credits; vidIQ now 5 left, ElevenLabs 21 chars). Research: docs/COMPETITORS_3D.md
  (Molli Kroni, Tekto Explains, Infinite Desk, Discover Inside…). Blender is free and runs here but 46 s/frame on CPU → stay
  on Three.js. Next: owner ✓ on the Short + decide "switch all Shorts to 3D-first explainers" (recommended).
- **2026-11-30 ~00:50 (owner, before sleeping): silences.** Airplane long v13 (2:08): the 1.5 s pause after "120 feet" is gone,
  every line gap ≤ 0.3 s (except the asked-for pause before "Hold that thought"), silences inside lines squeezed, ending 0.3 s
  after the last word; the only silence > 0.4 s left is the asked-for one. Escalator long v10: the 1 s silent end cut to 0.35 s.
- **2026-11-29 ~22:40: round-3 review (07: 6, 08: 5, 09: 7) → picture fixes:** 07 v7 (Otto shocked not grinning at the drop,
  lift arrow fits in the close shots), 09 v12 (real astronaut, bike shop with bicycles + 'WRIGHT CYCLE CO.', the camera
  holds still for Lilienthal's 15 m fall with a height marker), 08 v9 (3D labels 1.3× bigger). Story items → docs/STORY_FIXES_FOR_OWNER.md §6b.
- **2026-11-29 late: picture-only round (owner goal: every video > 7/10; docs/NICHE_PLAYBOOK.md)** — 07 Short v6: two
  cut-backs to Otto inside the explanation (smug "LIFT ✓"; jolt + coffee hops "THE DROP ↓"), visible gusts, punch-ins and
  wide↔close camera cuts on key words. 09 airplane long v11: front-view Flyer ROLLS as its wingtips twist ("BANKS RIGHT/LEFT"),
  first flight gets a moment (flash, "IT FLEW.", Wilbur cheering, camera push). 08 escalator long v8: hero lap — only the
  highlighted step rides the chain, camera follows it close, keyed to "flat / underneath / gear". Story/voice rewrites wait
  for the owner.
- 2026-11-29 night (Clips chat): channel audit done (docs/AUDIT_2026-11-29.md: 01 6, 02 6, 03 6.5, 04 7.5, 05 6, 06 7, 07 6, 08 5, 09 7)
  and picture fixes applied to 01–06 (all in yt videos/). 07–09 notes with the Production chat. [V] fixes wait for voice (~Dec 22).
- **2026-11-29 night: audit fixes for 7/8/9 (docs/AUDIT_2026-11-29.md)** — 09 airplane long v10 (2:16): candle + book instead of
  a laptop-looking lamp, name cards at the inventors' table, tower-jumper list builds up, newspaper waits for the splash, bigger
  pressure labels, "STEERED, NOT JUST LIFTED ✓" at Kitty Hawk, wingspan comparison held ~2.5 s, 1 s deadpan stare at the end.
  08 escalator long v7 (2:01): ends on a held 1 s deadpan stare (no cut to black), ambient hum/crowd/clack beds cut, readable
  captions, 1.085×, chapters rescaled. 07 airplane Short v5: on "Until," the cabin trembles + Otto's smirk cracks (loop now
  pays off), lift arrow drops and springs on "jumps up and down", hum/air beds cut, readable captions. [VOICE] notes wait.
- **2026-11-29 night: Airplane LONG v9 (2:15)** — owner: "Sooo… why did the air let go?" (new 7-char Liam clip, stretched to
  ~0.8 s, line g8s), 1903 Flyer now faces the way it flies with Orville lying prone on the lower wing, last second cut, speed
  1.085× (not 1.1×). ElevenLabs ≈ 21 chars left until ~Dec 22. In "yt videos/9" (v8 → old drafts). Next: owner ✓.
- **2026-11-29 evening: Airplane LONG v8 (2:13)** — owner: plane-seat scene looked weird → rebuilt (Otto sits in a properly sized
  seat, armrest at elbow height, seat in front); wind/air/water/crowd/hum SFX cut (hits only, mixed lower); whole video 1.1×.
  In "yt videos/9" (v7 → old drafts). Next: owner ✓.
- 2026-11-29 evening (Clips chat, owner ✓): skeleton-key beat in the heist + King redesign → long lock video re-rendered (3:20,
  chapters re-timed), heist clip re-rendered (0:57), thumbnail A remade with the new King. Fresh-eyes review #3 on the heist clip.
- **2026-11-29 night: Airplane LONG v5** (owner away: "fix the first part", then fresh-eyes review v4 = 6.5/10). Done: Liam voice
  (not Kokoro), real scale, new opening (jump → broken leg → "people tried this for 1,000 years"), Eilmer really flies, named plans
  (Leonardo / Montgolfier / Maxim) each with a short failure, glider pitches up → tumbles (pilot stays with the glider to the
  ground), "Why did the air let go?" ‖ "Hold that thought.", big Langley splashes with the camera following, brighter workshop +
  gull + "LILIENTHAL'S TABLES" + bigger wind tunnel, Otto reaction bubbles in every history chapter, Flyer redrawn (2 wings in
  depth, props, rudder, elevator) + pilot in the 12 s replay, big cockpit pilot, Europe/Africa map, 2 s closing beat.
  SOURCES.md written. Fresh-eyes v5: 6/7/6 → v6 picture fixes: monk tests his wings then jumps on "jumped", Lilienthal
  visibly glides down the hill (fixed wide camera), wreck lies on the ground, Langley's machine visibly plunges and hits the
  water on "river" (both tries), lift arrow collapses on "collapses", readable not-yet-spoken caption words, wind-tunnel counter
  from 1, bird/newspaper/bubbles off faces, 3/4 jumbo jet. Review #5 (6/6.5/5) → v7 bug fixes: "1 WING", Leonardo signature inside the frame, closer glider camera + no seam line,
  edge-cropped wall wheels removed, bigger wing twist, runway under the jumbo-wing comparison, 1969 / 66 YEARS apart, Flyer moves
  across the frame, Otto sits back in his plane seat. v7 in "yt videos/9". Next: owner ✓. Script ideas for the owner
  (need new voice lines): say why bike makers (balance + steering = control).
- **2026-11-29 late: Escalator LONG v5** (owner: brandy + coffee cut as unfunny; clipped words fixed by re-cutting every line at real
  silences (recut.py) + word-by-word check; more engaging: Otto reaction bubbles, camera punch-ins, ONE isolated step + level line for
  the two tracks, Otto's own sneaker jams the comb, Moscow tunnel + clock, bigger Hong Kong escalator). Fresh-eyes #3 on v4: 6/10.
  Next: render v5 → "yt videos/8" → review #4 → send.
- **Airplane LONG (this chat builds the film; Clips chat owns the voice):** videos/airplane-long/v1/film.js (12 scenes) +
  lib/components/wing3d.js (lift, pressure, stall). Draft 1 review 6/10 → draft 2 fixes (Wright shop acts every beat + Otto in the
  doorway, wing-twist + bird, WRONG numbers, 200-wing counter, Flyer lift-off with shadow, Lilienthal aftermath, Otto's hand out of a
  car window, Otto reaction bubbles, stronger downwash). Voice = Kokoro scratch until the owner picks the final voice (Liam take
  2,413 chars fits the ~2,550 left). Script notes sent to the Clips chat (p7/p8 merge, "Meanwhile" for l1, "wasn't").
- 2026-11-29 14:20 (Clips chat): master-key teaser now has the spoken ending + "FULL VIDEO: CLICK HERE" label (yt videos/4).
  Airplane LONG film → Production chat; this chat keeps its voice (words.js pushed; final Liam take waits for the owner).
- **Lock clips v4 (2026-11-29, Clips chat):** heist "Why Nothing Was Safe From Thieves 300 Years Ago" (0:55, no pardon part)
  + "The Lock Nobody Could Pick for 60 Years" (0:50); fresh-eyes review #1 fixes in; calm CTA (cta2); review #2 running.
  Long lock video: 1851 lock placards fixed (spliced). Next for this chat: airplane LONG (videos/airplane-long/, Kokoro
  scratch voice until the owner picks the voice). Team chat: docs/TEAM_CHAT.md.
- **2026-11-29: Escalator LONG v1 RENDERED (2:20, 8 chapters, loops to the hook) → "yt videos/8 - escalator long/" + chapters.txt; waiting
  for owner ✓.** Build: videos/escalator-long/v1 (film.js, sfx_long.py; node tools/render.cjs DIR 0 139.691 4 → ./make_video.sh DIR renders/…,
  ≈ 11 min). Next: thumbnail + title test (vidIQ refill Nov 30), clips/teasers after it's public. Airplane Short v2 (legs + pause fix) done.
- **2026-11-29: Airplane Short v1 RENDERED (0:33, true loop) → "yt videos/7 - airplane short/", waiting for owner ✓.** Script
  SCRIPT_SHORT_v5.md (owner: open on turbulence). Build: videos/airplane-short/v1 (split_take.py → assemble.py → tools/linewords.py →
  align.py → sfx_air.py → node tools/render.cjs DIR 0 33.391 4 → ./make_video.sh DIR renders/…). Voice = ElevenLabs Liam, one take
  (732 chars), ×1.2 atempo. Team split (docs/TEAM_CHAT.md): Clips chat = lock clips + airplane LONG (after owner ✓); this chat =
  airplane Short + escalator long. ElevenLabs ≈ 2,970 chars left until ~Dec 22: ask owner before voicing any long.
- **2026-11-29 (owner: clips must be re-told stories):** Lock clips v3 — each clip = pieces of the long + NEW Liam lines (ElevenLabs
  take C, 504 chars) that add context and a true twist, ending on the big idea. "heist" → "The Thief the King Rewarded" (1671 gang →
  heist → furious King → Colonel Blood caught, pardoned, given land → locks were a joke → "the fix is on your front door right now"),
  "unpickable" → toilet-maker's shop-window challenge → 60 years → Hobbs 1851, 16 DAYS → "what's keeping thieves out of your house?".
  No end card: small "FULL VIDEO DOWN HERE ↓" label in the last 2 s while the story plays. Build: videos/lock-long/clips
  (spec.json v3, tools/cut_new_v3.py, ./make_clip.sh NAME). v2 spec kept as spec_v2.json.
- **Airplane (owner 2026-11-29, later): the story goes in the LONG (SCRIPT_LONG.md v2, no loop); the Short is a pure mechanics
  explainer (SCRIPT_SHORT_v4.md, ~35 s, 400-ton jet, lift + flaps + stall, loop). Both waiting for owner ✓.** (Old:) Airplane Short script v3 (owner's new opening: Otto + pyramids postcard → feather wings → falls → inventors' table → Lilienthal
  ("also Otto") → Langley ×2 → Wrights → 3D lift + stall → Moon → postcard loop): videos/airplane-short/SCRIPT_v3.md. Waiting ✓.
- **2026-11-29 (owner feedback on the clips + airplane):** Lock clips v2 rebuilt so each stands alone (owner: v1 gave no
  context). New build: videos/lock-long/clips/spec.json (segments) + build.py (audio + data) + make_clip.sh NAME. 4 new Liam
  lines (ElevenLabs free tier, 352 chars, take A). Rendered, watched (frames + transcript). Another chat did the same task in
  parallel (cut-only v2 + "THE FULL STORY OF…" end banner, now in clip.js too): both are in "yt videos/5…" and "6…" as
  A (cut only) and B (new intro line). Waiting for owner to pick A or B.
- Long lock video: caption bug fixed (h11 "And what happened to him…" showed ~3 s early) → re-rendered, replaces the file in
  "yt videos/2 - lock long/".
- Airplane Short: two script versions — A videos/airplane-short/SCRIPT.md (35 s, stall story, other chat) and B
  SCRIPT_B_owner_outline.md (~55 s, owner's outline incl. the pyramids guy; 42 s cut listed). Long: SCRIPT_LONG.md. **Waiting for owner ✓ before building** (≈ 8 new 2D sets + 3D wing).
- New: docs/SCRIPT_FRAMEWORKS.md (proven frameworks + checklist), linked from CLAUDE.md.
- Content plan written: docs/CONTENT_PLAN.md (6 weeks incl. owner's AI topics: "How AI works" Short + long, "What if 4 AIs took an IQ test" Short) + the formula to refill it.
- **Long lock video v3 BUILT, waiting for owner ✓ on the still before the full render (2026-11-28).** Narration = owner's own
  "Hamza" voice via ViewMax (47 lines, hook 1.0×, rest 1.1×) → 2:39 (video 2:39 + tail). Project: videos/lock-long/v3/
  (lines.json = script, assemble.py = voice, tools/linewords.py + align.py = captions, film.html/film.js = the film,
  lib/components/history2d.js + history2d_b.js = all new 2D scenes, lock3d_long.js = 16:9 3D section, sfx_long.py = SFX +
  music bed, tools/render.cjs = frames, make_video.sh = mix + encode). Still sent: videos/lock-long/stills/v3_heist_still.png.
  **Next: on ✓ run** `node tools/render.cjs frames 0 159.3 4` then `./make_video.sh frames renders/lock-long-v3.mp4` (~7 min), send it,
  copy to "yt videos/2 - lock long/". Push is blocked (session has read-only repo access) — owner must re-run with push access.
- **Long lock video v3 RENDERED & sent (2026-11-28)**: "yt videos/2 - lock long/The 2,700-Year-Old Trick That Keeps Burglars Out of
  Your House.mp4" (2:46, 1080p30, owner's Hamza voice via ViewMax, chapters in chapters.txt). Names on trial: Otto (our guy) + Gus
  (buddy). Open loops: real thief's fate (0:13 → end), "who fixed it / day job" teaser (0:31 → 0:50), "anyone ever open it?",
  your-door payoff. Waiting for owner ✓ / notes. Re-render: videos/lock-long/v3 → node tools/render.cjs <dir> 0 <END> 4 &&
  ./make_video.sh <dir> renders/lock-long-v3.mp4 (~7 min). Changing a line = re-record it in ViewMax (Hamza voice id in
  docs/LESSONS.md), drop it in audio/hamza/<id>.wav, then assemble.py → tools/linewords.py → align.py → sfx_long.py → render.
  Push still blocked (read-only repo access in this session).
- **Long lock video: owner's final scene order saved as videos/lock-long/SCRIPT_v3.md — build it next (see HANDOFF UPDATE 2).**
- **New chat? Read docs/HANDOFF.md.** Script v2 was confusing (timeline + too documentary) → next: script v3
  "You're the King" (see HANDOFF). Not rendering until owner ✓.
- **Long lock video script v2 (owner idea, 2026-11-28)**: time-travelling thief; opens on Colonel Blood's 1671 Crown
  Jewels heist → warded locks/skeleton keys → the 1778–1851 lock war (Barron, Bramah's 60-year challenge, Chubb's
  detector lock, Hobbs at the Great Exhibition) → the 2,700-year-old pin idea revived by Yale → 3D inside your lock →
  twist (door unlocked) → final payoff (the King pardoned Blood). ≈ 4:30. Not rendering until owner ✓.
- **Long video #1 (locks) started 2026-11-28**: research (videos/lock-long/RESEARCH.md: hook in ~8 s, 10/10/10 first
  30 s, open loops kept open and all closed by the end, interrupts every 60–90 s, chapter cliffhangers, title +
  thumbnail as one unit), script v1 with 4 open loops (videos/lock-long/SCRIPT.md, ~650 words ≈ 4½–5 min), sources
  (SOURCES.md — "2,700 years", not 4,000), thumbnail drafts A "2,700 YEARS" / B "WRONG KEY?" (thumbs/). Owner folder:
  "yt videos/" holds the newest file of each video. Build started: 16:9 frames work (Door2D W/H), new lib/components/ancient2d.js (palace + wooden pin lock); scratch
  Kokoro narration per chapter in videos/lock-long/audio/ (3:02 total → ~3½–4 min video). Style stills sent:
  videos/lock-long/stills/. Title pick: "The 2,700-Year-Old Trick That Keeps Burglars Out of Your House". Next: ch1 animation.
  Owner posts the lock Short himself tomorrow or later.
- **Channel setup done by the extension (2026-11-28)**: banner + profile picture live, description, 15 keywords, not
  made for kids, upload defaults (Unlisted, Science & Technology, English, comments held for review), comment filter.
  Owner removed "AI voice / animated in code" from channel + default video descriptions (owner decision).
  Still open (owner): country, phone verification (youtube.com/verify → Intermediate features), optional watermark
  (pick avatar.png). Channel not monetized (needs 500 subs); no ad-category blocking in Studio.
  Next: upload the lock Short with Prompt B (stays Unlisted) → owner watches → Public.
- **Channel setup kit (2026-11-28)**: channel/CHANNEL_SETUP_PROMPT.md (paste into the Claude Chrome extension; it sets
  name/handle/description/keywords/branding/upload defaults = Unlisted, category, comments, playlists; stops for any
  password/code), channel/avatar.png + channel/banner.png (made in code), channel/POST_LAUNCH_ANALYSIS_PROMPT.md
  (read-only Studio numbers 48 h / 7 days after posting). From the owner's reference video (ViewMax analysis of
  "Complete Blueprint to Create a Faceless AI YouTube Channel"): 2-step verification, proper channel setup, phone
  verification, channel keywords, upload as Unlisted then publish, rename the file to the title, auto-dubbing.
  Channel name "Hidden Engineering" is my recommendation — owner can change it before pasting the prompt.
- **Long video #1 plan (awaiting owner ✓)**: videos/lock-long/PLAN.md — ~5½ min, 6 chapters (ancient wooden lock →
  Yale → inside the pins → master keys → why no lock is perfect → better/smart locks), burglar story throughout,
  3 thumbnail variants for Test & Compare. vidIQ check on Nov 30; first long video ≈ Dec 8.
- **Owner guide**: channel/OWNER_STEP_BY_STEP.md (7 phases, 33 steps; owner does security/phone/upload; the extension
  does Studio settings via channel/CHANNEL_SETUP_PROMPT.md in parallel).
- **Lock Short v21 (owner 2026-11-28)**: same as v20 but the part after the hook plays at 1.12× (owner couldn't hear
  1.05×) → 25.6 s. Render: renders/lock-short-v21.mp4. Waiting for owner ✓ + title.
- New channel / spam check (owner asked): no official waiting period exists; YouTube's spam policy targets fake
  engagement, bulk/automated uploads and re-uploads, not new channels posting original work. Plan: finish the
  channel basics (name, picture, banner, description), upload by hand, 1–2 Shorts a day max at first, never buy views.
- **Lock Short v20 (owner 2026-11-28)**: stronger effort face while he pulls (new 'maxEffort' expression: squeezed
  eyes, hard brows, clenched teeth; head jerks back on each yank; strain lines). Everything after the hook (5.4 s →
  end) plays at 1.05× (video setpts, audio atempo — voice pitch unchanged) for retention → 26.99 s.
  Render: renders/lock-short-v20.mp4. Waiting for owner ✓ + title.
- **Lock Short v19 (owner 2026-11-28)**: hook "A burglar is sneaking into your house in the middle of the night. But he
  can't get in. And the reason is hiding inside." (Liam take B, starts 0.26 s; anchors 'burglar>wrong', 'but>lock',
  'cant>wont'). Low, hunched tiptoe sneak; freezes at a sound (head snaps, eyes wide, then worried); key in → blocked
  → eyes widen → full-body pull (braced legs, leaning back, rhythmic yanks) while the camera pushes in → keyhole dive.
  Owner feedback saved permanently in docs/OWNER_TASTE.md (linked from CLAUDE.md). View estimate:
  deliver/VIEW_PREDICTION_v19.md (3K–20K most likely). Render: renders/lock-short-v19.mp4.
- **Lock Short v18 (owner 2026-11-28)**: new spoken hook "Your neighbor is sneaking into your house at 2 a.m. But his
  key won't turn. And the reason is hiding inside." (ElevenLabs Liam, eleven_v4, take A, pauses trimmed, ×1.08,
  starts at 0.2 s; 216 free-tier credits). Approach = three bursts of quick steps (3+3+2) with stops to look around
  (behind him, at the camera); key in on "key", struggle fills "won't turn", let-go + deadpan + gesture + keyhole dive
  on "the reason is hiding inside". Everything after 5.4 s is unchanged from v17 (only 0–5.4 s re-rendered).
  Files: transcript_v18.json, voice_v18.wav, words-liam18.js (sets window.FILM_ORDER aliases 'neighbor>wrong',
  'key>lock'), v7_events_liam18.json (ORDER env), door2d_events_v18.json, sfx_v7_liam18.wav.
  Render: renders/lock-short-v18.mp4. Waiting for owner ✓ + title.
- **Lock Short v17 (owner ✓ night look, 2026-11-28)**: all outside shots at night (porch lamp + lit window + a little
  moonlight, darkness mask), close low camera, door cropped like a wall. Bush far away: he rises from it and takes six
  careful steps (~2.5 s) out of the dark into the lamp light, glances over his shoulder, then the key goes in on "lock".
  Real struggle (turn blocked → other way → jiggle → hand braced on the door, hard turn on "won't" → lets go, sighs →
  deadpan look). To fit the walk the voice starts 1.2 s later: transcript_v17.json / voice_v17.wav / words-liam17,
  events v7_events_liam17.json, SFX sfx_v7_liam17.wav (D2EV=assets/audio/door2d_events_v17.json). The 3D middle is
  reused from v9 shifted by 36 frames (only the 2D parts were rendered). Render: renders/lock-short-v17.mp4.
  Rebuild: `python3 build_v7.py assets/transcript_v17.json assets/audio/voice_v17.wav liam17`.
- **Night look concept (owner 2026-11-28, late)**: owner: too cartoonish → make it NIGHT, no walkway running off to
  the right, crop so the door reads like a wall he's sticking the key into. Built in door2d.js (night palette + porch
  lamp light + falloff; day kept behind window.DOOR2D_DAY). One still sent for approval:
  videos/lock-short/deliver/night-concept-frame.png. Next: on owner ✓, tighten all outside shots to this close crop and
  re-render v17.
- **Lock Short v16 (owner notes 2026-11-28, evening)**: camera low (near eye level) facing the house front, starting
  between the bush and the door and moving in close; he rises from the bush, walks a few steps along the walkway,
  stops, glances over his shoulder and at the camera, then puts the key in (at "lock", 1.42 s) and twists 5×.
  Grown-up faces: smaller eyes, no gritted teeth / star eyes / bug eyes; door-open reaction = cool smirk + small fist
  pump. Render: videos/lock-short/renders/lock-short-v16.mp4. Waiting for owner ✓ + new title. Owner says the
  video will be adjusted again later.
- **Lock Short v15 (owner notes 2026-11-28)**: camera raised and to his right so the yard, a wide sidewalk and the
  front step are clearly visible; he peeks over a bush, takes three big sneaky steps along the sidewalk, faces the
  door; taller/slimmer; clean V cheer with star eyes; bug eyes when the key pops; keyhole zoom lands on the slot.
  Render: videos/lock-short/renders/lock-short-v15.mp4. Waiting for owner ✓ + new title.
- Reference Short (youtube.com/shorts/_vcLT_kLGUk) analysed with ViewMax: 3D cel-shaded stickman "You are…" story,
  hard cut every 3–6 s with 1–2 s sub-cuts, camera always moving, extreme expressions (star eyes, bug eyes, sweat).
  Notes in docs/LESSONS.md.
- **Lock Short v13 (2D outside, owner request 2026-11-26)**: every outside shot is now flat 2D cartoon (lib/components/
  guide2d.js character with bendy rubber-hose limbs + lib/components/door2d.js house-front scenes). Story: hides in a bush,
  peeks, tiptoes to the door, puts the key in and keeps twisting (6 tries, gets desperate, foot on the door), freezes,
  deadpan stare, points at the keyhole, camera dives into the keyhole → the 3D pin explanation (unchanged). Right key →
  door swings open, he jumps and cheers. End: twists the wrong key, yanks, it pops, pratfall, deadpan stare, back to the
  bush (loops). Only segments A (0–4.2 s), B (19.2–19.87 s), C (24.07 s–end) re-rendered and spliced into v9 →
  videos/lock-short/renders/lock-short-v13.mp4 (sound: new tiptoe steps + bush rustle, sfx_v13.py). Turn 2D off with `window.DOOR2D = false`.
- Waiting for the owner: ✓ on v13 + a new title (copycat uses "How a Lock Knows Your Key"). Owner's earlier message
  cut off ("So then just maybe make…"); Creative Engine Parts B–E never arrived.
- Older renders (v6–v12, 3D outside scenes) are kept in videos/lock-short/renders/ for comparison only.
- Rebuild: `python3 build_v7.py assets/transcript_v6.json assets/audio/voice_v6.wav liam` (copies of guide2d.js and
  door2d.js live in videos/lock-short/assets/components/ — copy again from lib/ after edits).

## Next up
- Pick a fresh title (not "How a Lock Knows Your Key" — taken by a copycat).
- Escalator Short with the stickman (component, script, sources ready), then the Sunday long video.
- Bonus 6–10 s silent "right key vs wrong key" loop.
- Renders take ~40 min for a 27 s Short with the 3D guide: run with a 90-minute background limit.

## 2026-11-28 — long lock video v4 done
- v4 rendered (3:54), watched with the watch-video skill (frames + transcript), one fix (Bramah-vs-Yale "line up" diagram), sent to owner.
- File: "yt videos/2 - lock long/The 2,700-Year-Old Trick That Keeps Burglars Out of Your House.mp4" (+ chapters.txt). v3 moved to old drafts.
- .claude/settings.json (permissions allow-list) written on disk; commit/push was blocked by the safety check — owner to decide.
- Next: owner review of v4 → upload long video first, then a 45–60 s 9:16 teaser Short (heist + front-door payoff) with the long video as its Related video.

## 2026-11-28 (night) — long lock video v5 + thumbnails
- Owner's v4 review → all points turned into standing rules in docs/OWNER_TASTE.md ("Rules from the v4 review").
- v5: narration only (character lines cut), "The lesson?" replaced, King shown furious (no speech), voice ×1.06–1.1 and
  tighter pauses (3:54 → 3:18), blink bug fixed (eyes were stuck closed), sneaky/smug/furious/embarrassed faces, crown held
  in the hands, 2–3-stride getaway, ladder for the window thief, "16 DAYS!" slam, light "Heh." after the punchline,
  ends 0.8 s after the last line.
- Thumbnails A (main) / B / C in "yt videos/2 - lock long/" + THUMBNAILS.md (why). vidIQ scoring after the Nov 30 refill.
- Next: owner review of v5 → upload long (A thumbnail, B/C in Test & Compare) → teaser Short.
- v5 final (2026-11-28, late): emotional "Sixteen DAYS!!" (take 6 of 6), Colonel Blood carries the crown in his hands.
  Owner: video approved → saved in "yt videos/2 - lock long/" next to the lock Short; post later once monetization
  features are eligible.

## 2026-11-29 — next video started: master-key Short (teaser for the lock long)
- videos/master-key-short/SCRIPT.md (v1, ~32 s, 13 shots, Otto finds the janitor's key → 3D master wafer → building
  re-keyed, Otto locked out) + SOURCES.md. Waiting for owner ✓ on the script + vidIQ outlier check (credits refill
  2026-11-30 00:15 UTC). Then: Liam voice (ViewMax) → 9:16 build reusing v3 2D rig/sets + lock 3D with a master wafer.

## 2026-11-29 — escalator Short v2 built (owner ✓ on script)
- videos/escalator-short/v2: Liam voice (ViewMax, 1.1×; "About HALF the steps are upside DOWN!" = most emotional of 3
  takes) → 29.9 s; film.html/film.js (1080×1920): 2D mall ride (Otto + coffee, riders) → x-ray of the upside-down return
  run → white-flash dive into the 3D cutaway (Escalator3D; followed step glows yellow, coffee cup stays level on the
  slope, labels) → stairs payoff (Otto stomps up annoyed, rider sips coffee, Otto wheezes) + "Heh." · sfx_esc.py (no music).
- Still sheet sent (videos/escalator-short/v2/stills/escalator_v2_sheet.jpg). Next on ✓: node tools/render.cjs <dir> 0 30.21 4
  — DONE: rendered, checked, sent; in "yt videos/3 - escalator short/" + UPLOAD_QUEUE (waiting for owner ✓).
- 2026-11-29 21:15: deep review (story first) of all 9 done → docs/DEEP_REVIEW_2026-11-29.md (best 06 7.5, worst 08 5).
  Next: vidIQ niche pace research at 00:25 UTC (scheduled) → targets in docs/PACING_AUDIT.md; then the owner picks which
  rebuilds go first (02 Otto-as-burglar spine, 08 rebuild, Shorts turns/loops).
- 2026-11-29 night (owner: "get everything above 7"; sleeping): picture-only deep-review fixes. Heist clip v7 (near-miss:
  King snorts; Otto files the skeleton key in a vice; big bright lock diagram; 50 s). Unpickable clip v7 (window: push-in,
  passer-by points, "200" stamps in, pan to lock; Hobbs followed + tag fixed; slider model 3× bigger). Lock long v8 (Hobbs
  16-day beat +3 s: calendar runs, day/night, sweat; chapters re-timed). Escalator Short v6 (glowing step, others ghosted,
  side-on flip, coffee cup falls off at the flip, no white flash). Master-key v6 (6 big named doors, smaller plug turn, Otto
  in the 3D part). Story fixes needing new voice → docs/STORY_FIXES_FOR_OWNER.md. Next: fresh-eyes re-review of the new files.
  Round-3 fresh review after those fixes: 02 = 5, 03 = 6.5, 04 = 6, 05 = 5, 06 = 6.5. Story is the ceiling. Next: owner session on
  docs/STORY_FIXES_FOR_OWNER.md (lock Short turn, lock long spine or retitle, master-key 'Otto lost it', teaser CTA choice).
- 2026-11-30: AI IQ Short v1 DRAFT (owner "go, use the real logos"): videos/ai-iq-short/v1 (film.js 2D: Otto's room with the 4
  real logos under him → his computer, each AI alone lowest→highest with puzzle screen + cursor + grade card + IQ ruler →
  "internet" library + SEEN IT → new puzzles, −15 → Otto still on question 1 → loops). Logos: Wikimedia Commons SVGs
  (assets/logos, logos.js). Scratch Kokoro voice; scores PROVISIONAL (Grok 142, ChatGPT 144, Gemini 145, Claude 148 from
  mixed reports) → confirm on trackingai.org, re-voice with Liam. 37.5 s, silence rule OK. Next: owner feedback + fresh review.
- 2026-11-30 AI IQ Short v5 (owner notes): Liam voice (vidIQ voiceover; "Clawd"/"A.I." spellings fixed pronunciation), envelope
  lies on the desk (not through the screen), ending: "And Otto?" → frantic test 0.9 s → "12 IQ · DANGEROUSLY LOW" ON his screen,
  raging → cut 0.6 s later; whooshes on scene cuts + quiet music bed (other chat's research: videos/lock-short/RESEARCH.md).
  vidIQ credits left ≈ 28. Scores still to confirm on trackingai.org.
- 2026-11-30 AI IQ Short v7 (final in yt videos/10): after "12 IQ · DANGEROUSLY LOW" Otto double-fist SMASHES the desk (top splits
  and caves in, monitor tips with the 12 still on it, splinters, camera shake) exactly on the music's beat drop (track drop at
  16.08 s; bed1_long.wav offset so the 2nd drop hits T_PUNCH), then ~1 s of the beat before the cut. Fresh review of v6: 6/10
  (story 5): fixes proposed (round-2 twist line, set up Otto's bet early) wait for owner OK (voice lines).
- 2026-11-30 late: built 2 new Shorts end-to-end (Liam voice, music drop on the payoff, 1.05× per owner): yt videos/11 "How AI
  Actually Works in 30 Seconds" (0:32) and 12 "How ChatGPT Picks the Next Word" (0:28); AI IQ final re-made at 1.05× (0:35, old
  1.0× in archive/). Each has SOURCES.md. Elevator Short script written, NOT voiced (needs a new 3D elevator + ~14 credits).
  Next: owner ✓ on 10/11/12 → upload queue; confirm AI IQ scores on trackingai.org; fresh-eyes review of 11/12.
- 2026-12-01: AI works Short v2 (owner): voice now ends on "...makes things up."; then a ~0.8 s flash of Otto's homework with the
  WHOLE false sentence ("It is made of cheese, mostly cheddar.") circled + red F on the beat drop (rewatch bait); the screen only
  ever shows the true sentence before that. Final 0:29 at 1.05× in yt videos/11 (v1 in archive/). vidIQ has NO YouTube channel
  connected (owner must open the connect link); 14 vidIQ credits left until Dec 30 (each Studio analytics read = 5).
- 2026-12-01: owner connected the channel to vidIQ: "Reverse Engineer Everything" @reverseengineereverything, id UCWH2A1dhJg8DtsH-_L0RMCw
  (0 videos yet). Analytics plan: ~3 days after the first posts, read Shorts stayed-to-watch vs swiped-away
  (vidiq_channel_analytics_extended shorts_stayed_to_watch; needs the vidIQ browser extension open) + one retention curve
  (vidiq_channel_analytics report audience_retention). 5 credits each; 14 left until Dec 30, so ≤2 reads before the refill.
- 2026-12-01: AI works ending trimmed 0.2 s more (homework flash now 0.65 s before 1.05×). Final 0:28.7.
- 2026-12-01: AI works v4 (owner): voice ends "...makes things up. Like Ottos homework..." → homework flash 0.65 s (circled + F on the beat drop). Final 0:29.8.
- 2026-12-01: Portal Part 1 v1 built (49.6 s, animation + subtitles, no voices; owner: voices later). Autopilot tasks created but OFF (need Composio + vidIQ connectors added by owner, and his go after feature eligibility). Next: owner review of Part 1 → build Part 2 → post both the same night.
- 2026-12-01: Portal Part 1 v3 rendered (41.4 s): 2D storm hook (lightning frame 1, RUN!!) → house → small portal, Gus grabs hand, arm sucked (slide-whistle whoa), snap → dive → 3D white universe, bonks, crash, hole home with Gus, cube + light-blue F = m·a, PART 2. No music. Waiting for owner review.
- 2026-12-01: Portal hook test v4 (7 s, front sprint/side/house/knob/burst) rendered; honest limit found: the procedural Guide2D rig (single-curve limbs, no knees/elbows, no squash) can't reach Alan-Becker fluidity — proposed a rig upgrade before rebuilding Part 1. Hook audit of all Shorts in docs/HOOK_AUDIT.md.
- 2026-12-01: hook test v6: Gus slams the door the second they're in, camera whip-pans to the portal; sound lowered (−20 LUFS).
- 2026-12-02: FIRST POST scheduled (lock Short, i2PeBLTZJfA, public 1:00 am Riyadh Dec 3). Route that worked end-to-end: vidiq_video_upload(localFile)+tools/vidiq_push.sh → Composio workbench upload_local_file → YOUTUBE_MULTIPART_UPLOAD_VIDEO (account youtube_tiff-allie, unlisted) → vidiq_update_video(private+publishAt, 5 credits). vidIQ credits left: 9.
- 2026-12-03: lock long (86haCgrJRZ0) put on YouTube's own scheduler → public Dec 4 1:00 am Riyadh (Composio quota exhausted, so the planned flip could have failed). Owner saw it 'private' and thought it was a mistake — it was deliberately private until its day.
- 2026-12-03 late: lock copy v1 (their exact script, blocky) sent as a reference only (NEVER publish). Lock v2 realistic engine works
  (videos/lock-copy/v2: ES-module Three.js, rounded edges, turned brass, window light, depth of field, grain); proof frames sent.
  docs/IDEAS_50.md: 6-format style mix (Teardown / Why-every-X-got-beaten / What-if / Genius invention / Scale / Rick vs the machine),
  reused-content safety rules, approval workflow (script + 3–4 frames → ✓ → build), 50 ideas + first 5 picks.
  NEXT: owner to name "this idea" (no link arrived) + pick ideas; write lock v2 script (theirs improved), voice, port all stations to v2 look, render.
- 2026-12-03 late: owner asked for more scenes + smoother edges + no white background → rounder boxes (4 segments), bevelled mouldings,
  brick wall, darker frame; 6 frames sent (anc/rom/lev/pt/mod wide/mod close). Small-channel research in docs/NICHE_PLAYBOOK.md.
- 2026-12-03 night: OWNER DECISIONS (delegated "you can make it"): lock v2 script as written (SCRIPT.md), NO cartoon cameo, title
  "The 2,700-Year War Between Locks and Thieves". Still a style-check: send render for ✓ before scheduling.
  BACKLOG PLAN (owner, 2026-12-03): before grade 11 (months away) build a big backlog of Shorts for grades 11–12. Posting = upload
  private + publishAt (YouTube's own scheduler; no daily bot). Related video can't be set by API → link in description; owner/Chrome
  sets it in Studio monthly. After the first batch is uploaded: create a weekly check task (queue full? analytics notes).
- 2026-12-03 ~17:00: lock v2 RENDERED (videos/lock-copy/v2/lock_v2.mp4, 70.3 s) and sent for owner ✓ (style check, not scheduled).
  Draft scripts sent for ✓: videos/bolt-short (#27; owner to OK the Potters Bar hook) and videos/plane-door-short (#19).
  Some facts in both were checked only via search snippets (sites blocked) → recheck before publishing.
  NEXT: owner ✓ on lock v2 → upload private + publishAt (backlog); build bolt/plane once scripts are ✓.
- 2026-12-03 ~19:00: lock v2 final = lock_v2_1.1x.mp4 (63.6 s, owner's new ending line, 1.1× speed). Remix table (theirs vs ours) in
  videos/lock-copy/v2/REMIX_TABLE.md. Recommended to owner: lead with the new realistic style, hold the old white-background Shorts,
  unlist the first lock Short after v2 posts, owner records own voice for the backlog. Waiting: owner ✓ + voice decision.
- 2026-12-03 (late): lock v2 re-rendered and sent (lock_v2_1.1x.mp4, 66 s). Changes: pauses in "Too low… stuck. Too high… stuck.", new ending "It was just meant to send him to another house.", punch-in cuts and drift. Then mix at 1.1× → lock_v2_1.1x.mp4 → owner ✓. Voice is still Kokoro (placeholder).
- Next: owner ✓ on lock v2; pick a better voice (ViewMax voice test, or ElevenLabs after Dec 18); watch the pick-a-lock Short (ArS, credits matiri3d) once the owner attaches the file or OKs the copy. "Our guy vs the machine" format dropped from plan (owner: stay 3D).
- Voice: owner chose ViewMax "Everygen" voice, but ViewMax credits = 0. Revoice lock v2 with it when credits return (or use ElevenLabs after Dec 18). Never buy credits without the owner's OK.
- 2026-12-04: escalator Short posted by the owner (by hand). Lock v2 now has flash-forwards + caption from frame 0 (re-sent). Still blocked on a good voice. Research saved: docs/RESEARCH_TOP_3D_CHANNELS.md — use it for every new script (bolt, plane door, safes).
- 2026-12-05: AI IQ Short posted as is (it already has the Liam voice; pinned comment "What would YOU score?"). Escalator v3 script (realistic 3D remake that fixes the first second) → videos/escalator-short/SCRIPT_v3.md, waiting for owner ✓ before building. Voice credits are 0 everywhere until Dec 18 (ElevenLabs) / vidIQ renewal.
- 2026-12-05: Escalator v3 (realistic mall remake, SCRIPT_v3.md) built in videos/escalator-v3 (scenes.js mall + escalator3d.js copy with
  merged step meshes, orange highlights, x-ray cladding; film.js 11 shots). Look-check stills sent to owner. Next: owner OK on the look →
  sfx.py cue map → full render (~1,000 frames) → mix → send. Kokoro voice is a placeholder until voice credits return.
- 2026-12-06: IQ flop analysed (ANALYTICS_NOTES). Lock long: new thumbnail + title ready (yt videos/2 - lock long). Next to post:
  airplane Short (AI Shorts skipped: off-niche). Next to build: realistic 3D lock-picking Short (binding pin), Related video = lock long.
  Escalator v3 on hold (owner: escalator is not a proven winner).
- 2026-12-06: Unpickable teaser v8 ("on my channel" ending) sent to owner for Dec 8. Next: binding-pin 3D Short (end with "full video on my channel").
- 2026-12-06 (evening): Lock-picking Short v1 (realistic 3D, 27 s, Kokoro placeholder voice) → "yt videos/14 - lock picking short", sent to owner for ✓. Heist + master-key teasers re-made with the "it's on my channel" ending (Liam snippet reused, no credits). 2D Shorts left before the realistic ones: airplane (Dec 7), unpickable (Dec 8), heist, master key. Next: owner ✓ on the pick Short; swap in Liam after ~Dec 18; next realistic Short.
- 2026-12-07 (late): lock-picking Short re-voiced with ViewMax **Brian** (owner pick; Everygen too jolly, Jon/Antoni/Alex tested). 0:28. Owner's own cloned voice test sent (voice_test/YOUR_OWN_VOICE_test.mp3) — swap if he prefers it. ViewMax credits ≈ 58 left.
- 2026-12-08: lock-picking v5 done (Mark, no SFX, 0:29) in yt videos/14. Owner deciding channel display name (vidIQ shows 'Reverse Engineer Everything'; owner says 'Reverse Engineer Anything', considering 'REA'). Next: master key → heist → lock picking posting order.
- 2026-12-08: lock-picking v6 rendering (Alex voice, reference script line by line, 2 cuts, pick visible, ends on 'Ethan's room' line, 0:37). Title still 'in 20 seconds' (owner's call; suggested 'under 40' like the reference).
- 2026-12-08: lock-picking v7 = v6 + last line 'Ethan's mom's room easily. So...' + whole video at 1.10x (0:35). Title stays 'in 20 seconds' (owner: 'under 40' would rank the reference above us in search).
- 2026-12-08: lock-picking v8 = v7 at 1.2x (owner), 0:32. Ready to post.
- 2026-12-08: lock-picking v9 = 1.32x (owner wanted ~28–29 s), 0:28.9.
- 2026-12-08: lock-picking v10 = 1.26x (owner), 30.300000s. Ready to post.
- 2026-12-08 (late): Lock picking Short v11 → "How to Pick a Lock in 30 Seconds" (hook re-voiced, 0:30.0), thumbnail made. Airplane long thumbnail made (A "THEY ALL FELL." main, B "1,000 YEARS OF THIS"). AI shorts 11/12 back in the queue (owner). Suggested order: 11 AI (Dec 9) → 9 airplane long (Dec 10) → 8 escalator long (Dec 12) → 14 lock picking (Dec 14) → 12 next word (Dec 16). Next: owner posts; ask Studio screenshots after 48 h.
- 2026-12-11: Hook playbook written (docs/HOOK_PLAYBOOK.md, from the owner's 7 videos + our Studio data; linked in CLAUDE.md;
  NEW RULE: research 3–4 hit Shorts on the same topic, ≥1 tiny channel, before every Short). Airplane long v14: 10 s flash-forward
  hook (old Liam lines, no credits) + owner's vidIQ "LIFT" thumbnail + new title "How a 400-Ton Plane Stays in the Air (Everyone
  Before 1903 Crashed)" → "yt videos/9 - airplane long/POST_THIS.md". Lock picking Short v13: 30-second clock + 5 pin dots (0:30.0).
  Crush Short: RESEARCH.md + SOURCES.md + SCRIPT.md v1 in videos/crush-short — the "laughing room" claim is NOT proven, so the script
  says "people say…" then gives the real study (strangers can tell friend-laugh vs date-laugh). Waiting for owner ✓ on that framing
  + voice choice (Kokoro now, or Liam after ~Dec 18). Next: owner posts 11 AI works / 9 airplane long; build the crush Short (3D).
- 2026-12-11 (later, owner: "you didn't even change the start" / "first 16 s of the airplane are random hooks" / "the laughing room is
  my own observation, I'll say it"): lock picking Short v14 = new start (frame 0 inside the lock, jammed red pin, "YOUR LOCK'S WEAK SPOT",
  first line "That one pin is jammed tight…", promise second, ends diving into the keyhole → loops). Airplane long v15 = 5 s one-idea
  opening (jet → "pilots train for hours to avoid one thing" → Otto). Crush script v2 = owner's observation in his own voice
  (videos/crush-short/RECORD_YOUR_VOICE.md). Next: owner records the crush lines → build the realistic 3D classroom Short.
- 2026-12-12: Crush Short built two ways for the owner to compare (yt videos/15 - crush short/): A = our code animation, Zack-style pace
  (Kokoro Puck 1.2×, 14.3 s, 10 shots); B = ViewMax remix of A (only Mia restyled — 21 of 26 bought credits used, 5 left until Dec 24).
  Airplane long v16 file sent. Next: owner picks A or B (or full remix after Dec 24 refill) and records his voice.
- 2026-12-13: Crush v4 check sheet (13 frames) sent to owner; full render restarted (2×2 threads, ~5 h) into /tmp/claude-0/crushv4 → then `videos/crush-short/v4/assemble.sh /tmp/claude-0/crushv4 "yt videos/15 - crush short/crush_v4_zack.mp4"`, review, send for ✓. Stop the render if the owner vetoes a shot.
- 2026-12-13 (later): Owner said the faces were mediocre (sent a Zack frame). The old-face v4 render was stopped at 201/387 frames. New face detail system works (before/after sent). Waiting on the owner: free Kaggle GPU account yes/no. With a GPU: re-render the crush Short sharp with the new faces. Without one: render faster settings (denoised, fewer samples) and accept softer close-ups.
- 2026-12-14: Owner made a Kaggle account and has an API token. Saving it from this session failed because the session was too long. The owner adds it as a Network secret in the cloud environment settings (host www.kaggle.com, header Authorization: Bearer <token>). NEXT (new session): test the Kaggle API, build a GPU render notebook (Blender + our build_human/scene scripts), re-render the crush Short sharp with the new faces. Backup plan if the faces are still not Zack-level: owner's Higgsfield Plus credits (~705, already paid) for the people shots only; ask the owner before spending.
- 2026-12-14 (new chat): Kaggle key saved as a Network secret (www.kaggle.com) and it works, but Kaggle refuses to run notebooks: "Your account is too new to run notebooks" (Kaggle's wait for new accounts; phone verification may lift it). Built tools/kaggle/ (kg.py = CLI pointed at www.kaggle.com; push_render.py uploads our code as a private dataset + starts a T4×2 GPU notebook; render_crush.py = the notebook: Python 3.11 + bpy 5.0.1 + mpfb2 data, one render process per GPU). build_human.py now takes MPFB_DATA and CYCLES_DEVICE=GPU; crush v3/v4 scene.py use paths relative to the repo. NEXT: owner gives his Kaggle username + verifies phone → `KAGGLE_USERNAME=<name> python3 tools/kaggle/push_render.py bench` (4 test frames, 1080×1920, 128 samples) → check sheet to owner → `... full` → `push_render.py fetch DIR` → videos/crush-short/v4/assemble.sh.
- 2026-12-15: Kaggle works end to end (username hgo123456; www.kaggleusercontent.com added to the Default env's allowed hosts for downloads). Bench run: OptiX on 2× T4, 1080×1920, 128 samples, denoised: scene build ~5.5 min, then ~70–95 s per frame → full 387-frame Short ≈ 8–9 h (under Kaggle's 12 h limit). Frames are sharp and clean, but the LOOK is still not Zack-level: helmet-like hair, scribbled brows, block teeth, odd shirt necklines, stiff arms in the wide shot. Check sheet sent to owner. NEXT: owner picks (a) render the full Short as is, (b) Claude fixes hair/brows/teeth/clothes first (test again on Kaggle), or (c) Higgsfield credits for the people shots (quote cost first).
- 2026-12-15 (later): Owner: faces "look like mice"; fix hair/brows/teeth; OK'd Higgsfield reference pictures. Made 4 refs (1 credit each, gpt_image_2_6) → videos/crush-short/refs/ (reference only, never in a video). Cause of the mouse look: big eyes + forward nose/upper lip + small chin = snout. build_human.py now: eyes normal and closer, mouth/nose pulled back, short upper lip, real chin, slimmer cheeks, big_head 1.02; softer hairline (roots thin out), more hair volume + flyaways, browner hair; brows = many fine hairs + faint base; teeth rounder, ivory, set back. FACE_TRY / BIG_HEAD / EYE_GROW env vars + --shot side for quick tests. Result: no longer mouse-like but still smooth "mannequin" faces, far from the refs. Hand-tuning has hit its limit. Asked owner: try Higgsfield image→3D heads (Rodin Gen-2.5 ~12.5 credits each; Tripo H3.1 18) and wrap our rigged head onto them, one character first.
- 2026-12-15 (evening): Owner: "you're making them look like real people, not Zack D Films people" + sent a Google Images sheet of the Zack look. New stylised Mia refs (refs/mia_style_*.png, 2 credits). Owner OK'd one 3D head test: Higgsfield Rodin Gen-2.5 High from mia_style_front → refs/3d/mia_head.glb (12.5 credits; ~686 left). New tools/human/wrap_head.py + scan_head.py: fit OUR rigged head onto the scan (eyes/mouth landmarks from texture colours → ICP x/z scale, depth tied → push head-skin verts onto scan SKIN along normals; lids/mouth/helpers interpolate), scan hair (by colour) becomes its own mesh on the head bone, scan colours baked onto our UVs (gaps filled). Enable: preset wrap= or env WRAP_TEEN_GIRL=path.glb. Result (refs/3d/mia_wrap_test_v6.jpg): upper face + hair look like the stylised ref and she keeps our eyes/blinks/expressions; mouth + chin still smeared when laughing → next fix. Owner (latest): only SLIGHTLY more Zack-like, natural (never robotic) motion is the MOST important thing, watch 3 YouTube videos for useful lessons, and ask before any long job.
- 2026-12-15 (late): Watched the owner's 3 YouTube links (free transcripts via Composio yt-dlp subs). Takeaways saved in docs/HOOK_PLAYBOOK.md
  (3 "jails", triple hook, pick the reaction first, proven ideas beat new ones, wait 2–3 weeks before judging). Motion audit of crush v4:
  characters only move pose→pose, nothing "alive" in between (no breathing, weight shift, eye darts, overlap) and the cameras move LINEAR →
  that's the robotic feel. NEXT (waiting for owner's OK): (1) mouth/chin fix on Mia's head, (2) a slightly more Zack look done in code (free),
  (3) a "never robotic" motion layer + a short test clip, (4) then 3D heads for the others (~12.5 Higgsfield credits each) + 9 h Kaggle render.
- 2026-12-15 (night): Mia eyes + mouth fixed per owner (refs/3d/mia_wrap_test_v20.jpg): features moved to the cartoon's positions
  before wrapping, our own lips + sockets kept, relaxed lids, clean colours. Test renders: build_human.py --shots face:neutral,side:neutral,face:laugh
  (one build, several shots, ~1 min at 400x600/16 samples). Waiting on owner's verdict, then motion layer.
- 2026-12-15 (late): Mia saved as the recurring female character (docs/CHARACTER.md bottom). Wider face built in. Smile/laugh
  now from the CC0 muscle units (homemade 'grin' made cheek lumps). v39 sent. Open: cheek "mask edge" line, small/gappy
  laugh teeth, bigger laugh. Owner asked for new channel name + description ideas (8 made-up names offered; waiting on a shortlist).
- 2026-12-15 v45: wider face (WRAP_WIDEN 1.18), softer cheeks (the "goggle" rim came from leaving too big a zone round the
  eyes unprojected: eye_keep 1.7 → 1.3; plus Taubin cheek smoothing), cleaner white teeth in a tight row. Sent to owner.
- 2026-12-15 (night): Owner paused the face-wrap work (still "too thick", lines on cheeks) and asked for the perfect intro, made
  with Higgsfield + our characters (owner-approved exception to rule 5). Made 2 four-second hooks (Seedance 2.5, 480p draft,
  12 credits each, ~663 left): intros/introA_eye_slide.mp4 + introB_mid_fall.mp4; plan + reasons in videos/crush-short/INTROS.md.
  NEXT: owner picks A or B (or both for a test); finish the pick at 1080p if wanted; decide if more shots go through Higgsfield.
- 2026-12-15 Owner asked for the v45 "sculpted" girl back: fixed by image edit (refs/mia3d_fixed_front/laugh.png, jobs a03ebddb…/da765775…) + closer-to-Zack option (refs/mia_zack2_front.png, d623879b…); sheet refs/mia_fixed_options.jpg. Wrote docs/MASTER_CHECKLIST.md (whole channel plan, ~1 week). NEXT: owner answers Phase 0.
- 2026-12-15 Owner rejected round 2 (Pixar look, heartbeat inaudible, not across the room). Made Zack-style Mia options (refs/mia_zack_options.jpg); fixed heartbeat. NEXT: owner picks option 1/2, then intro = wide classroom, she sits confused, muffled laughs + loud heartbeat, slowly looks ACROSS the room, boy staring from the far side.
- 2026-12-15 Crush intros round 2: stylised Jake/teacher/narrator refs (refs/*_style.png); intros A v2, B v2 and C (owner's heartbeat idea) drafted with sound; C finished at 1080p (intros/introC_heartbeat_FINAL.mp4). Voice is temp Kokoro. NEXT: owner picks intro + voice (own or Kokoro); then build the rest of the Short with the same stylised cast. Balance 621 cr.

- 2026-12-15 Rebrand drafts in channel/rebrand/: 3 profile pics (pfp1 code logo H+gear, pfp2 Mia, pfp3 3D cutaway H) + 2 banners (A machines+body, B machines+Mia), name HABART + tagline "How everything really works"; sheet channel/rebrand/REBRAND_PREVIEW.jpg. Mia v3 (6 Zack refs, refs/mia_v3_*.png): laugh is the most natural yet, front eyes too big; sheet refs/mia_compare_v3.jpg. Edge-instead-of-controversy written in docs/HOOK_PLAYBOOK.md §12. NEXT: owner picks pfp + banner + Mia version; check @Habart is free; then upload.
- 2026-12-16 Mia "game cutscene" look (owner refs + fixed Mia): refs/mia_game2_close.png + mia_game2_desk.png, sheet refs/mia_game2_compare.jpg. Owner's channel angle note: "revealing stuff that isn't known" (light angle). Research: docs/ZACK_STYLE_RESEARCH.md. NEXT: owner judges the new Mia; if ✓ make her the master ref and redo Jake + teacher in the same look, then the crush intro.
- 2026-12-16: Mia v5 B is the OFFICIAL Mia (owner ✓). Guy made in 2 versions (refs/guy_A.png new guy, refs/guy_B_jake.png Jake), compare sheet refs/guy_compare.jpg. NEXT: owner picks A or B → then the teacher in the same look → crush intro.
- 2026-12-16: Owner asked (no Higgsfield now): can code make the realistic cast? Answer: no, characters = Higgsfield clips, machines/arrows/captions/SFX = code. Cost est. ~175–225 credits per crush-type Short (8 × 4 s clips at 480p draft + retakes + 3-cr upscale). Proposed cast: guy A = narrator 'me', guy B = Jake. Scene plan = SCRIPT.md v2 with heartbeat hook. NEXT: owner OK on rule-5 change + go-ahead.
- 2026-12-16: Crush script v3 = guy-in-the-back POV, no arrows (videos/crush-short/SCRIPT.md; v2 kept as SCRIPT_v2.md); Mia's POV = Part 2. Preferences saved in OWNER_TASTE.md. CLAUDE.md rule 5 (no AI video) NOT changed yet: needs the owner's explicit OK. NEXT: owner OKs (a) the rule change and (b) a free test: LivePortrait on Kaggle animating our pictures (hook shot).
- 2026-12-16: Crush script v3.1 (~21 s): sad-fade ending + emotional last line, 'make them laugh, watch their eyes' tip, title 'How To Tell If Someone Likes You 👀'. Still waiting: owner OK on the AI-people-clips rule + free LivePortrait test.
- 2026-12-16: Crush storyboard v1 sent (11 stills, 13 credits incl. guy A realism + classroom; ~571 left). Clip budget est. ~170–240 credits. Waiting on owner: frame fixes, realism level, voice pick.
- 2026-12-16: Crush storyboard v2 (room from code blockout + 3 character close-ups edited from approved pics) sent; 23 image credits used today, ~561 left. NEXT: owner OK → remaining 7 frames → animate.
- 2026-12-16: Owner: v2 still too realistic, wants GTA-style game look; chaotic class; Jake = sad guy in back. Style test A/B/C sent (3 cr, ~558 left). NEXT: owner picks level → redo frames as edits from the picked lineup.
- 2026-12-18: Owner showed competitor @superlabs01 animating rigged ready-made characters in Blender (Zack-like faces). Gap for us = no ready-made quality 3D character models + no hand animator/GPU; AI stills drift per image. Options given: (1) real 3D cast once (Daz Studio free / Character Creator trial / MetaHuman on owner's PC, or image-to-3D + auto-rig) → Blender + Kaggle GPU; (2) lock one AI style (A/B/C) for this Short. Waiting: owner's PC specs + route pick.
- 2026-12-18: Owner asked "can Higgsfield make the character models?" Answer: yes, partly. Higgsfield generate_3d (Meshy image_to_3d / multi_image_to_3d) gives a textured GLB with a body skeleton in A-pose: 35 credits per character (free preflight). Also on offer: Rodin Gen-2.5, Tripo, Hunyuan3D. Catch: no face rig, so no blinks, eye moves or smiles out of the box. Faces would need shape keys added in Blender, or LivePortrait on close-ups. Proposed a 1-character test (Jake, ~1 credit for the A-pose picture + 35 for the model). Waiting on the owner's OK.
- 2026-12-18: Jake 3D test done (36 credits). The body is good and game-like. The skeleton bends cleanly (arms, head). Weak spots: lumpy "bubble" hair up close, flat painted eyes, no finger bones, no face controls. Sent JAKE_3D_TEST.jpg. Waiting on the owner's verdict before Mia and Leo.
- 2026-12-18: The owner says the Jake 3D test is "close" and asked what to change based on Zack's and the competitors' look. Proposed changes:
  - In the picture (~1 credit) + re-3D (35–44 credits): slightly bigger head and eyes, softer rounder face, matte cotton tee, soft defined curls.
  - In Blender (free): glossy real eyeballs and eyelids, soft skin material, matte fabric, hair fix, finger bones (Rigify), Zack-style lighting (soft key + rim, blurred background).
  - Animation: blinks, eye-leads-head turns, brows, breathing/weight shifts, smiles via shape keys or LivePortrait close-ups.
  - Waiting for the owner's thumbs up.
- 2026-12-18: Jake v2 done (46 credits). Better picture (bigger eyes, defined curls) → meshy_v7 rigged model → Blender (tools/jake3d/jake_scene.py).
  - Added: real glossy eyeballs in cut eye holes, per-part materials, Zack-like light, classroom set, seated poses aimed at desk points, smile + worried-brow shape keys.
  - Sent JAKE2_BLENDER_TEST.jpg.
  - Known gaps: hair still clay-like; the texture has a painted smile line, so sad faces read weak (next characters: ask for a straight neutral mouth); no blink or lid shapes yet; no finger bones.
  - Waiting on the owner's verdict.
- 2026-12-22: Full channel review written (docs/CHANNEL_REVIEW_2026-12-22.md). Recommendation: park the crush Short, make realistic machine Shorts, elevator first. Waiting for the owner's decision. Kaggle graphics-card test for Jake is running (tools/kaggle/push_jake.py).
- 2026-12-22 OWNER DECISION: finish the crush Short in the realistic 3D style first, THEN pivot to the machine topics (docs/CHANNEL_REVIEW_2026-12-22.md). Mia + Leo redrawn to match Jake: refs/3d/CAST_PICK.jpg (mia6_A job 05e36157-5211-4c82-9dd0-e417ccb0e845, mia6_B 1c856acf-8297-4e0a-9c03-5cabd03910c0, leo_A c4fdd1c5-9862-4978-8fe4-d79e528f810c, leo_B 5857578f-9dac-4534-b760-c0c6a30ba47a). 4 credits used, ~422 left. Next: owner picks → meshy_v7 3D models (settings = Jake v3's) → faces → classroom stills → owner OK → full render on Kaggle.
- 2026-12-26 Crush Short FULL QUALITY v1 delivered: videos/crush-short/refs/3d/crush_v5/CRUSH_FULL_V1.mp4 (18.2 s, 436 frames, rendered 720x1280 and enlarged to 1080x1920, -13.8 LUFS). End text removed; Leo's and Mia's arms fixed in s6 / s4. Rendered on 7 cloud computers (v5/helper.sh). NOT published: waiting for the owner's OK. The queued Kaggle run (version 4) still has the old arm poses: don't use it as is.
- 2026-12-27 Crush Short VERSION 3 delivered: videos/crush-short/refs/3d/crush_v5/CRUSH_FULL_V3.mp4 (17.0 s, 408 frames, -13.8 LUFS). Last three shots 5.7 -> 4.3 s, joke posters + whiteboard (v5/posters/), real recorded heartbeat (file not in git, licensed: v5/voice/sfx/heart_human.wav, epidemic_sound:84b44e32-dfcc-41f7-a7d3-e32cf50dad70). NOT published: waiting for the owner's OK.
- 2026-12-27 Crush Short VERSION 4 delivered: videos/crush-short/refs/3d/crush_v5/CRUSH_FULL_V4.mp4 (17.4 s, 418 frames, -13.8 LUFS). Pause before the last line 0.25 -> 0.6 s, real math on the board, 3 joke posters, still camera on the last look. NOT published: waiting for the owner's OK.
- 2026-12-27 Owner OK'd posting crush V4. Composio upload quota full; a vidIQ draft is ready (title 'How To Tell Who Your Crush Likes'), see docs/UPLOAD_METADATA.md #15. NEXT: publish once the owner confirms the shown draft, then verify it is public, log it in CALENDAR + UPLOAD_QUEUE.
- 2026-12-27 Crush Short V4 is LIVE: Vmz5Ei3_kcU. Render helpers closed. NEXT: owner pins the comment; read results after ~48 h (free: Composio Analytics or a Studio screenshot) into docs/ANALYTICS_NOTES.md; then elevator Short + rebrand.
- 2026-12-29 Owner: back to the niche, crush parked, owner uploads by hand. PROPOSED NEXT: falling-elevator Short (object first, lock-picking look, rewrite videos/elevator-short/SCRIPT.md, source every fact). Waiting for the owner's go.
- 2026-12-30 Elevator script v2 written (falls UP twist), waiting for the owner's OK. Saved Shorts list not readable yet (docs/HANDOFF.md, START HERE).
- 2026-12-30 Elevator script v3 ("Your elevator can fall up", real Chile case) replaces v2, waiting for the owner's OK.
- 2026-12-30 Saved Shorts table done (24). Elevator parked. New proposal: 'How a Stick Becomes a Lock' (videos/stick-lock-short), waiting for the owner's OK.
