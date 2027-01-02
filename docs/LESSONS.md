# Lessons (what worked / what failed)

Add 1–3 lines at the end of every run. Newest at the bottom.

## 2026-11-18
- Worked: Three.js scene + flat 2D canvas characters + Playwright frame capture + ffmpeg (vending-machine
  test, 60 s). CPU-only rendering ≈ 5 s per 1080×1920 frame per worker; 4 workers ≈ 30 min for 60 s.
- Worked: HyperFrames (plugin 0.9.65) SVG + GSAP scene drawn from a pure `stateAt(t)` function, driven by
  the timeline's onUpdate + an `hf-seek` listener. `snapshot --at …` gives contact sheets to review.
- Worked: physically-driven lock cutaway (real Schlage-style numbers); unit-test the physics in node
  before animating (gaps 0.000 mm with the right key, 0.762 mm with the wrong one).
- Voice: Kokoro via `kokoro-onnx` + model files from the kokoro-onnx GitHub release (the torch install
  from download.pytorch.org is blocked). ElevenLabs generation works on the free tier, but downloading
  from elevenlabsusercontent.com needs that host allowed AND the download was refused by the
  auto-permission check — fall back to Kokoro or ask the owner.
- faster-whisper: set `HF_HUB_DISABLE_XET=1` (the xet CAS host is blocked); PyAV 19 breaks its file
  decoding — decode with ffmpeg to a 16 kHz float array and pass the array.
- Fact-check: only Wikipedia opened from the build machine; other sites came back as search snippets.
  Mark snippet-only sources in SOURCES.md.
- Draft review lesson: the first layout made the machine and the sidekick too small — hero ≥ 50% of the
  frame, character ≈ 15–20% of the frame height.
- v4 build: offline CSG (three-bvh-csg in node) → JSON geometry loaded by a plain <script>; Three.js r158 UMD
  vendored locally. HyperFrames render of 39 s 9:16 3D at 30 fps: 15m44s on 4 CPU workers (software GL).
- Character rule that fixed most critic notes: guide on top of the machine in wide shots, on the floor for
  push/pull actions, off-camera in close-ups. Pick wide-shot camera distance so machine + guide fit above captions.
- Frame Critic: 3 rounds took the film from mostly 5–7 to mostly 8; the weakest scenes were the ones built
  last (key grid, ancient lock) — schedule extra time for scenes that leave the main machine.
- v5 pacing: anchor every shot to a spoken word (sequential word search) so a new voice re-times the film
  automatically; the pacing checker (lib/critic/pacing_check.py) fails v4 on length, 11 long silences and a dead end.
- ElevenLabs can be down (timeouts / HTTP 500). Never retry a generation after a timeout — it may still charge;
  retry the free usage call first to see if the service is back.

## 2026-11-23
- ElevenLabs Liam (eleven_v4) full Short read = 422 credits for 395 characters (≈ 1.07 credits/char), 29.2 s raw.
  lib/audio/trim_pauses.py cut 11 pauses to 0.18 s → 26.8 s with no silence > 0.2 s. Download from
  elevenlabsusercontent.com worked this time with plain curl.
- Character v2: draw limbs as tapered filled outlines (outline pass, then fill pass) and outline shirt + sleeves
  together so they read as one garment; round end caps must be built as explicit points (SVG arcs flipped the wrong way).
- Door shots: a 168 cm guide next to a lock at ~95 cm can't share a 9:16 frame with lower-third captions. Use an
  extreme close-up (hand + key + lock only) for the hook, and wide shots (≥ 380 cm away) with IK hand-on-key for the story.
- Background renders stop at the 30-minute default limit (v6 died at 93%). Start renders with a 90-minute limit.
- Topic research: search the exact topic sorted by view count with duration=short as well as outliers — the first pass
  missed Zack D. Films' 16.5M "How A Keys Unlocks" Short. Also check for copycats from the last 60 days.

## 2026-11-24
- ElevenLabs voice cloning needs a paid plan (free plan: 0 cloning; Starter ≈ $6/mo) — owner chose to record his own
  voice instead. Vocaroo is blocked by this machine's network; take recordings through Google Drive.
- 3D guide in Three.js: lathe limbs + deformed-sphere head + one sculpted hair shell (hairline mask, swept quiff,
  strand ridges) look far more real than cone spikes. Eyes must sit proud of the head surface or they vanish.
  Euler order 'ZXY' on the shoulder (twist, then forward, then out) makes poses easy to reason about.
- Hand on an object: two-bone IK onto the key bow; in an extreme close-up scale the key up (0.22) and pull the camera
  back (~70 cm) so the real-size hand doesn't hide the key.
- Owner rejected the realistic 3D guide ("awful") and chose a 3D stickman in the signature look (cap + tee). Show
  a pose sheet + face close-up before building scenes around a new character — it took ~20 min to make, vs ~40 min a render.
- 3D ink outlines: inverted hull (BackSide material, vertices pushed along normals in onBeforeCompile) gives the
  2D brand's black line on a 3D figure for free.
- Owner feedback on the stickman: loose pants (not stick legs), many facial expressions, and a cap that doesn't read as a
  police cap (no band, no badge-sized logo, six panels + curved brim). Faces: swap whole parts (white eyes + pupils for
  panic, arcs for joy, gritted-teeth bar, wavy mouth, blush) and add blinks every ~2.3 s.
- View prediction method: compare (A) every same-topic Short from small channels in the last ~2 months (the realistic
  median) with (B) top breakout Shorts in the niche (the ceiling). Lock topic median ≈ 2.4K views; 1 in 14 broke out.
- Toon 3D character (hero3d.js): MeshToonMaterial + a 3-step DataTexture ramp (NearestFilter) + inverted-hull outline
  gives a cel look that still matches the 3D machines. Faces as CanvasTextures on a shell over the head front
  (150°×110° sphere patch, u flipped) make expressions cheap to add. Check close-ups at the right canvas size —
  a mismatched viewport rendered blank frames.
- "Less bot-like" movement, deterministic: evaluate the pose function at t − 0.07 s for the head and t − 0.1 s for the
  arms (overlapping action), add sum-of-sines micro-motion (breath, weight shift, head micro-looks), replace jitter with
  slow smooth effort cycles, and cross-fade pose changes over ~0.3 s. Refined edges = thinner outline (0.4 cm body,
  0.26 cm small parts) + denser geometry (40-segment limbs, 72-segment torso) + heavier bevels on the shoes.
- Natural reactions read better than more motion: react ~0.12 s after the cue word, hold a 0.15 s "freeze" face before
  a big reaction, flick the eyes between object and camera, drop the head before an "oops", and spring (not lerp) into
  the new pose. Release IK before hands go to the head so the arm doesn't snap.
- Hair notes from the owner: "curly" = a curly top with a short taper (ringlet spirals on top falling forward over the
  forehead, close sides), not a dome of blobs. Ask for a reference photo before restyling hair; it saved two rounds.
  Dark-charcoal hair (#33363F) instead of pure black lets the outline show individual curls.
- Owner feedback: personality beats polish. A character "toy" that only poses reads childish; give him intent and
  comedy beats (sneak, yank, pratfall, deadpan stare to camera) with holds. New moves live in Hero3D.ANIM (sneak, tug,
  sit, adjustPhones) and expressions (suspicious, deadpan, annoyed).
- Re-render only what changed: `hyperframes render --start/--end` for the changed shots, then
  `python3 lib/render/splice.py base.mp4 out.mp4 FRAME:seg.mp4 …` (frame-exact, keeps base audio). Door-scene-only
  re-render of the lock Short ≈ 12 min instead of ≈ 40. Pick cut frames inside shot boundaries (30 fps).
- three.js gotcha: materials that differ only in onBeforeCompile share one cached shader program — set
  `customProgramCacheKey` or every outline gets the first one's thickness. (Our outlines were silently thin until fixed.)
- Owner's target style = flat 2D-looking toon (Rick's-Clips-like): 2-step ramp + 50% emissive for flat colour, thick
  outline (1.45 cm body), bold straight eyebrows, black stick limbs; customised with our hair, headphones and tee.
- Never put the character in a void: every story shot needs a place (house front with siding, porch, lawn, bushes,
  window, lamp, sky). Give him something to hide behind or lean on — it creates action and depth for free.
- "Walks like a box" fix: step–pause rhythm with eased steps, knee lift only on the stepping leg, hips side-sway,
  shoulders counter-twist, body rises on each step; keep the root moving with the steps so feet don't slide.
- 2026-11-26: owner rejected the 3D outside scenes ("too boxed", "looks like a bot"). Flat 2D SVG with rubber-hose
  limbs (quadratic curves shoulder→hand, hip→foot) reads flexible and alive instantly, and renders far faster than 3D.
  Feet live in ground space so crouch/bob/sit move only the hip (no sliding). `Guide2D.reach()` puts a hand exactly on a
  point (key bow) — use it for every grab. 2D→3D handoff: exponential zoom into the keyhole + 0.15 s darken, then cut.
- Pin 2D action to the existing SFX times (clacks, pop, thud) so a video-only re-render can keep the old audio.
- 2026-11-28: a 3/4 side view in flat 2D = one oblique projection P3(xw,y,z) for every wall/ground shape; the key
  then points at the character and the twist shows as the bow narrowing. Taller/slimmer: change only guide2d.js
  constants (LEG, BRY, BRX), poses keep working because feet are in ground space.
- YouTube links can't be opened from this workspace; vidIQ's watcher needs credits (10 per Short).
- Pacing reference (owner, 2026-11-28; ViewMax analysis of a stickman story Short): hard cut every 3–6 s, quick
  1–2 s sub-cuts inside a scene, camera never static (dolly/pan/track), comedic gag every 2–3 s, extreme cartoon
  expressions (star eyes on wins, bug eyes + jaw drop on shock, sweat drops on stress), pose-to-pose with short holds.
- 2D staging: owner wants to SEE where he stands. Raise the oblique camera (ZY ≈ 0.5) so the ground plane, sidewalk
  and step read clearly; side-on/edge-on ground (ZY < 0.2) looks like he stands on a thin strip.
- YouTube links can't be fetched here, but ViewMax analyze_video can watch them (≈2 credits for a Short; slow, ~10 min).
- Owner taste (2026-11-28): the camera should sit LOW and CLOSE, like a person standing on the walkway — not high
  and far. Expressions must read mature: small eyes, narrowed lids, small mouths; avoid star eyes, bug eyes, teeth.
- Night look without haze: darken with a normal-blend radial falloff (transparent at the lamp → 70% near-black at the
  edges) and add warmth with an OVERLAY-blend radial gradient. A screen-blend glow washes everything grey.
- Before a long re-render after a big style change, send the owner ONE still frame to confirm the direction.
- Need more time at the start? Delay the voice by a whole number of frames (1.2 s = 36 frames), shift the word
  timings, and reuse the old render's 3D frames shifted by the same count (tpad) — captions shift with them. Only the
  changed 2D segments need rendering.
- In door2d.js, bush() has a local `C` array — use PAL (palette alias) inside it or colours come out "undefined"/black.
- videos/lock-short/package.json is "type":"module": require() the lib/components copies from node scripts instead.
- Changing the spoken hook without touching the rest: make the new hook's last anchor word ("inside") start at the
  same time as before (offset the clip), splice voice = new hook + old voice from the next word, and keep all later
  anchors identical → only the first segment needs rendering. Anchor aliases (window.FILM_ORDER 'key>lock') keep the
  shot list working when the hook's words change.
- Keep owner feedback in ONE standing file (docs/OWNER_TASTE.md) and re-read it before each animation pass — the
  same notes (too cartoonish, camera too high/far, no emotion, not low enough when sneaking) kept coming back.
- Speeding part of a finished video: trim at a frame, setpts=(PTS-STARTPTS)/k + fps=30 for video, atempo=k for the
  mixed audio, then concat. No re-render needed.
- New-channel safety (researched 2026-11-28): no official warm-up period. Flags come from fake engagement, automation /
  bulk uploads, reused content and mass-produced templated videos (July 2026 'inauthentic content' clarification).
  Upload by hand, keep each video clearly original, label AI voice, never buy views.
- YouTube links: yt-dlp is blocked here (proxy), but ViewMax analyze_video watches any public YouTube URL (a 20-min
  video took ~15 min, low credits). Use it for reference videos.
- Channel-setup lessons from a faceless-channel blueprint video: 2-step verification first, set the channel up fully
  before posting (picture, banner, description, keywords), verify by phone, upload as Unlisted, let processing and
  checks finish, then publish; rename the file to the title; turn on auto-dubbing when available.
- YouTube banners: TV shows the full 2560×1440, laptops a full-width strip (y 508–931), phones only the centre (x 507–2053). Fill the laptop strip's sides with decor so it never looks empty.
- YouTube Studio (Nov 2026): embedding, subscriptions-feed, remixing, auto-dubbing and altered-content are no longer in
  Upload defaults — set them per video. "Block links" is now "Hold comments with hashtags and URLs for review".
- Fact-check shapes titles: "4,000-year-old lock" is a popular but weak claim (firm date ≈ 700 BC) → "2,700-year-old".
- The owner's computer isn't attached to this session: deliver files via SendUserFile and keep "yt videos/" in the repo as the owner's upload folder.
- Kokoro am_fenrir reads ~215 wpm: a 650-word script is ~3 min of narration. Time scripts with a scratch voice early.
- Story scripts must be strictly chronological with one cause → effect chain; mixing unrelated true stories (Blood 1671,
  Bramah 1784, Portsmouth 1817) confused the owner. Second person ("You're the King") keeps history from feeling like a documentary.

## 2026-11-28 (long lock video v3)
- Owner's own voice: ViewMax generate_voiceover_batch with saved voice "Hamza" (id 6O0AA47PrvDtOsWCvT2J), ≤12 lines per call,
  1 credit per line. Files live on media.everygen.ai — that host had to be added to the environment's allowed hosts.
  Save each returned clip id to disk immediately (a worker restart lost two un-run batches once).
- Word timings: whisper on the whole track drifts across line boundaries; transcribing each line's own span (tools/linewords.py)
  gives exact per-line words. Number words ("sixteen seventy-one") are spoken text; captions use a separate 'show' text ("1671").
- No HyperFrames plugin in a fresh container: a plain film.html with window.renderAt(t) + Playwright screenshots (4 pages in
  one browser, JPEG q92) renders 1080p 2D at ~70 ms/frame overall; the Three.js section at a similar speed with swiftshader.
- Guide2D now takes pose.outfit (tee, coat, robe, gown, apron, hair: curly/short/long/wig/bald, hat: beanie/crown/tophat/
  bonnet/nightcap/tricorn, beard 0..1, mustache, flush) → one rig for every character (buddy, guards, King, inventors).
- Review sheets (tools/still.cjs t1 t2 …) caught most problems before rendering: a rotated sleeping figure lies outside the bed
  unless you rotate around the feet with the head pointing −x; caption-safe zone = keep labels above y≈780.
- Full 1080p30 render of the 2:46 long video: 4,978 frames in 397 s (4 browser pages, ~80 ms/frame). Single-pass loudnorm landed at -16 LUFS (fine for YouTube).
- Open-loop audit: a payoff with no setup (Blood's fate) doesn't hold viewers — tease it right after the hook. A question answered 1 s later isn't a loop; open it ~15–20 s before the answer.
- watch-video skill: its built-in transcribe step crashes in this container (PyAV version); frames still come out. Transcribe instead with
  /home/user/tts-venv/bin/python + soundfile → WhisperModel('small.en').transcribe(array). Tile frames into 5×3 contact sheets to review 60 frames in 4 looks.
- Splice re-render: delete the affected frame JPEGs (frame = seconds × 30) and re-run render.cjs over that range — it skips existing frames. Make the delete range cover the whole render range, or ffmpeg stops at the first gap.
- Diagram check: draw the "line" at the exact y the parts end at (compute it from the shape code), and keep labels out of the lower-third caption zone.
- BUG (fixed 2026-11-28): blinkAt(t, period, seed) with a NEGATIVE seed (we passed x positions like -760) made the eyes
  closed permanently — JS % keeps the sign. Now wraps negatives. Symptom: "why are their eyes closed during the heist?"
- Faster voice without new credits: ffmpeg atempo on the existing clips (×1.06–1.1) + gaps ×0.6 took the long video
  from 3:54 to 3:18 with no quality loss. assemble.py reads `tempo` and `clip` per line from lines.json.
- Props held in hands: draw body → prop → hands again (Guide2D.drawHands) so the fingers wrap over the prop.
- Thumbnails in code: tools/thumb.cjs renders a scene (no captions) through History2D/History2DB.scene, crops with the SVG
  viewBox, adds an overlay layer (text, glow, X-ray). Check them at phone size (≈250 px wide).
- vidIQ had 0 credits on 2026-11-28 (refill Nov 30): plan paid vidIQ checks for after the refill.
- Emotional single lines (ViewMax Liam): stability 0, style 100, speaker boost; record 3 takes in one batch and pick by
  numbers (loudness jump on the key word, pitch swing, no gap > 0.05 s between words). "..." in the text makes him pause
  (owner disliked "Sixteen... DAYS") — write "Sixteen DAYS!!" instead.
- 9:16 Shorts on the v3 pipeline: copy tools/ + assemble/align/make_video from videos/lock-long/v3, set the viewport to
  1080×1920 in render.cjs/still.cjs, start the voice at 0.08 s. 30 s Short = 906 frames ≈ 6 min (3D frames are the slow part).
- Escalator3D in a cutaway: drive the whole loop by the followed step's loop position (cuts may jump), tint tread + cleats
  (children 0–18) to highlight a step; cameras need dist ≥ 330 cm or the wheels fill the frame.
- Installing yt-dlp / downloading YouTube videos to study outliers was blocked by the safety check (2026-11-29): use vidIQ
  transcripts (5 credits each) for competitor hook/pacing research instead.

## 2026-11-29 (lock clips v2)
- Clips of a long video: re-cut by line ids (spec.json), new voice lines placed over a chosen shot (stretched); voice and SFX
  come from the long's separate voice.wav/sfx.wav so pauses can be set per cut. Watch the shot-start times: a new line's picture
  must start AFTER the shot boundary (F.SHOTS), or the previous scene flashes.
- 9:16 re-framing of 16:9 diagrams: zoom 0.6 fits the warded-lock and Bramah-slider diagrams with labels. Porch scenes
  (Door2D) can render natively at 9:16 (History2DB.porchSize).
- words.js can hold estimated (evenly spaced) times inside a long line: check captions vs lines_timing.json; the h11 line was
  3.4 s off. Fix with per-line whisper.
- Don't re-run build.py while make_clip.sh is encoding: it rewrites the audio file and the MP4 comes out short.
- ViewMax is at 0 credits until Dec 24: new Liam lines via the ElevenLabs connector (voice TX3LPaxmHKxFdv7VOQHJ, eleven_v4),
  ~1 free character each; one read of all lines, split by word timings. Hugging Face rate-limits model downloads: retry after ~2 min.
- vidIQ was at 0 credits (refill 2026-11-30 00:15 UTC); framework research done with web search instead.
- 2026-11-29: faster-whisper's own decode_audio crashes with this PyAV (metadata_errors kwarg) — decode with ffmpeg to a 16 kHz
  wav, read it with soundfile and pass the numpy array to model.transcribe instead.
- 2026-11-29: clips = re-told stories (new context lines + long pieces), built from spec.json segments; a new line plays over a
  picture range whose end meets the next run's start, so the picture never jumps. 9:16 clip render ≈ 45 ms/frame with 4 workers.
- 2026-11-29: whisper word starts can be ~0.3 s late on a soft first syllable ("Until" lost its "Un"): cut voice lines by the
  loudness envelope, not only by whisper's word times. Also: `git stash -u` takes untracked folders (our renders/) with it —
  recreate output dirs before encoding.
- 2026-11-29: 3D airflow that reads well in 9:16: a THIN wing slice (span ±110), ONE layer of thick stream tubes in front of the
  cut face, camera nearly side-on (el ≈ 3–6°) so the downwash bend is visible; 3 depth layers looked like a tangle.
- Fresh-eyes reviewer = a new session with sparse checkout of review/ only (~1.5 min, ~$1). It found 10+ context gaps we
  all missed. Packages: tools/review_package.sh. Use a NEW reviewer for each round (an old one remembers the last version).
- Voice match: librosa pyin median pitch + MFCC distance vs the long's lines (scratch script in LESSONS above); eleven_v4
  short lines can jump an octave; eleven_multilingual_v2 one-take reads stay in range. tools/split_take.py splits a one-read
  take by each line's first word (whisper writes numbers as digits: "300", "16").
- 1851 hall: "CHUBB"/"BRAMAH" tags at head height read as name tags (Bramah died 1814) → now "CHUBB'S LOCK"/"BRAMAH'S LOCK"
  placards on the table front (history2d_b.js). Long spliced: frames 3288–3745 only (19 s).
- 2026-11-29: escalator long render ≈ 680 s for 4,191 frames (3D chapters ~250 ms/frame, 2D ~50 ms). Fixing one chapter = delete its
  frame range and re-run render.cjs (it skips existing frames) → ~30 s, then re-encode.
- 2026-11-29: big on-screen titles at y < 200 collide with the chapter tag (top-left) in 16:9 → keep titles at y ≥ 250.
- 2026-11-29 fresh-eyes review #1 (escalator long 6/10, airplane Short 7/10). Standing fixes: put an "OTTO" name tag on him the
  first time he's named; never let the hook picture contradict the hook line (x-ray on from 0.2 s); a character riding for the whole
  hook needs a long enough escalator (RISE 2000) or he rides off the top; labels must use the narration's words ("front/back wheels",
  not "step/trailer"); never slide two words into each other (it spelled "SCALELEVATOR"); white cut flashes ≤ 55 %; big text away
  from the arrow/labels it explains. Voice-only notes (Park Pobedy pronunciation, "why downhill in the morning", unfinished last
  sentence by design for the loop) are listed for the owner, not fixed (no re-voice: "build as is").
- 2026-11-29 fresh-eyes review #2 (escalator long 7/10, airplane Short 7.5/10): never repeat the caption's words as a big headline
  (it reads as a stutter); two parts that must be told apart need two clearly different colours (blue vs orange), max two labels
  at a time; every name/label needs a leader line to the thing; a slice/cutaway needs a "THE WING, SLICED"-style bridge label;
  every "it stops" in the voice needs a visible stop on screen.
- 2026-11-29: a render that runs alongside other renders can die silently (the escalator v5 render stopped at frame 2,127): always
  check the frame count against the expected total, and resume with the same render.cjs command (it skips frames that exist).
- 2026-11-29: owner + 3 fresh-eyes reviews agree on what makes our long videos boring: the character disappears after the hook,
  static two-person rooms, and fact-list chapters. Fix pattern: keep Otto on screen or reacting (bubble) in every chapter, give
  every person an action on every beat, and show the ONE thing being explained in isolation (one step, one wing).
- 2026-11-29: a shared `ottoBubble(t, [[time, expr]], id, x)` helper made it cheap to keep the guide reacting in every history
  chapter; move it to the right side (x 1730) when people stand bottom-left. A side-view Wright Flyer reads as a ladder: draw both
  wings as parallelograms seen slightly from above + props + rudder. Splashes need a tall water plume, not rings.
- 2026-11-29: a camera that follows a moving thing makes it look still (the glider "stood" on the hill for 9 s): for "he did it
  2,000 times" keep the camera wide and fixed so the motion reads. Time every crash so the impact lands on the spoken word
  ("river"), never between frames. Not-yet-spoken caption words at 30% opacity are unreadable on phones: use ~60% + full stroke.
- 2026-11-29: fresh-eyes reviewers keep finding new things each round (5 rounds on airplane long). Stop after the clear bugs are
  gone and hand the owner the script-level notes; repeated reviews of the same cut give diminishing returns.
- 2026-11-29: speeding a finished long 1.1× in ffmpeg (setpts + atempo) keeps captions/animation in sync for free and the Liam
  voice still transcribes word-perfect; ambient SFX beds hurt more than they help in narration videos.
- 2026-11-29: a one-word ElevenLabs take ("Sooo...", 7 chars) + ffmpeg atempo=0.6 + RMS-matched to its neighbour line slots into
  the one-take Liam voice without a seam; everything after it shifts by a constant (check old vs new words.js).

## 2026-11-29 (channel audit)
- One audit round = 4 fresh reviewer chats on all videos with ONE scoring sheet (review/audit/README.md): consistent scores in ~3 min.
  Machine transcripts mishear names ("Chubb's" → "Brahma's"): verify a "fact error" by transcribing the line with a names hint.
- Never insert code with a trailing `// comment` into the MIDDLE of a long line: it commented out the rest (Otto vanished from the
  master-key ending). Use /* */ or put the insert on its own line.
- Door2D night scenes darken everything outside the lamp pools: labels in the dark corners go black. Use the custom `front` layer
  (drawn above the darkness). Check label positions vs the camera: a label above the frame or under a title tag is invisible.
- A 3D component's colour can be looked up by hex elsewhere (escalator Short `mats.light` by 0x4fa3e8): when adding a colour
  option, update those lookups.
- Fixing a finished HyperFrames-era video without its toolchain: ffmpeg trim/concat + a drawtext caption in Inter Black over a
  blurred strip (lock Short v22).
- 2026-11-29: a looping long video felt "broken" to reviewers: for longs, freeze the last frame (ride(min(0, t − loopEnd))) and
  hold 1 s on a big deadpan-stare bubble. When speeding a long 1.085×, divide every chapter time by 1.085.
- 2026-11-29 deep review (story first): every video scores highest where something happens TO Otto and lowest where he
  just watches; lists ("and then") cost us the middle of every long; 3D cutaways are always the best-liked footage, flat
  diagrams the worst; a spoken "click here" ending is a swipe point. → docs/DEEP_REVIEW_2026-11-29.md.
- 2026-11-29: Escalator3D step materials can't be swapped to glass (setStepMats only touches some children); hiding the other
  steps (st.visible) works, but every 3D chapter must reset visibility itself (workers render frames out of order).
- 2026-11-29 night: YouTube (yt-dlp) and most web pages are blocked here, so niche research = web search + knowledge
  (docs/NICHE_PLAYBOOK.md), with a small capped vidIQ check. Picture fixes that need no new voice: give the climax its own
  silent beat (insert silence into voice.wav, shift words.js/LL_LINES/lines_timing + clip spec `v` times > X, regenerate SFX);
  in 9:16 clips, scenes can return `part` and check `window.CLIP` (PORT) to move labels above/below the diagram so it fills
  the frame; in 3D, ghost every other step (cloned transparent materials) so ONE glowing part reads.
- tools/render.cjs does not clamp END: pass the film's real END (a "999" started a 30,000-frame render).
- 2026-11-29: picture-only fixes did NOT raise scores above ~6.5 (a new, harsher reviewer scored 02/05 at 5). Story structure
  (one spine, Otto wanting something in every scene, payoff inside the Short) caps the score; fix the story before polishing.
  When a clip opens with a flash-forward line, don't reuse a shot that plays again 10 s later (reviewers call it "shown twice").
- 2026-11-30 vidIQ measured (40 credits): Zack D. Films top Shorts = 142–150 words/min, Jared Owen = 156; ours 183–239. Cut
  words, don't speed up. Top Short had only 3 hard cuts in 30 s but constant camera motion (a change every 1.5–2.5 s);
  captions 1–2 words in the lower third. vidIQ costs: channel_videos 5, transcript 5, watch_shortform 10, balance/job_poll 0.
- 2026-11-30: measure silences in the FINAL file (RMS < 0.01 over 10 ms, runs > 0.4 s) before sending; the owner hears
  every 0.5–1 s gap. A squeeze() in assemble.py fixes in-line pauses without re-recording.
- 2026-11-30 Silence rule: tools/squeeze_gaps.py cuts the quiet middle of every voice gap > target (default 0.32 s) out of the
  audio and shifts every later time (words.js LL_WORDS/LL_LINES, lines_timing.json, clip spec `v`, CTA words) so the animation
  stays in sync; regenerate SFX from timings afterwards (don't cut SFX files if a script can rebuild them). Lock long lost 16 s
  of pauses (88 cuts); the key beat (8.76) and the Hobbs days beat (122.18) were kept on purpose. Clip tails are now 0.3 s.
- 2026-11-30: the owner's Liam voice is available through vidIQ's voiceover tool (voiceId TX3LPaxmHKxFdv7VOQHJ, ≤ 28 credits per
  1,000 characters; a 515-character Short cost 14). Use scriptLines (one file per line) and download from assets.vidiq.com (now
  allowed in the Default environment). Never write "A.I.s" for TTS (spelled A-I-S); plain "AIs" phonemizes as "A-eyes".
- 2026-11-30: ElevenLabs/vidIQ Liam reads "Claude" and "AIs" oddly: write "Clawd" and "A.I. models" / "A.I. reads" in the voice
  line (captions keep the real spelling). A vidIQ voiceover job seems to cost 14 credits minimum; batch re-takes in one job.
- 2026-11-30: new Otto-room Shorts are fast to build: videos/<slug>/v1/build_film.sh glues the shared room/seat/caption helpers
  (from ai-iq-short film.js) to the video's own scenes.js. Full 30 s render ≈ 40 s. tools/mix_music.sh puts the bed's beat drop
  on any second; tools/speed.sh trims + speeds a final (1.05× Shorts). Watch for wordT() prefix matches ("guess" hit "guessing").
- Shorts RPM does not depend on length (pooled by views); percentage watched matters more → shorter/faster is free for Shorts.
- 2026-12-01: cutting the voice after a punchline word and flashing the joke visually for <1 s needs no new voice credits (keep words_full.js / voice_full.wav as the untrimmed take).
- 2026-12-01: Kokoro voice blends + asetrate pitch shift sound robotic (owner). Chatterbox (open source) installs fine in /home/user/cb-venv (container only) — try it for character voices next. Scheduled tasks made via create_trigger get NO connectors; the owner must add them in claude.ai.
- 2026-12-01: Guide2D arms are clamped to 150 (natural arms); pass armX.stretch (×max) for a rubber-hose gag. Hero3D.pose() overwrites root position/rotation from state x/z/face — wrap it. History mix(a,b,1) returns b only (use Object.assign). Chatterbox: needs HF_HUB_DISABLE_XET=1 + perth DummyWatermarker; ~1.5 s per token step on CPU (slow but works).
- 2026-12-02: YouTube upload route proven: Composio YOUTUBE_MULTIPART_UPLOAD_VIDEO needs account id youtube_tiff-allie (two YouTube accounts connected → account selection required); madeForKids comes back false by default (channel setting). Native scheduling = vidiq_update_video privacy private + publishAt (5 credits); free alternative = flip with YOUTUBE_UPDATE_VIDEO at the slot.
- 2026-12-03: Composio's YouTube API returned quotaExceeded (each upload costs 1,600 of the 10,000 daily units; Composio's shared quota can run out). Don't rely on it for scheduled flips: use YouTube's own scheduler (vidiq_update_video private+publishAt, 5 credits) at upload time. Lock long now scheduled natively for Dec 4 1:00 am Riyadh. vidIQ credits left: 4.
- 2026-12-03: owner found The Why Side (2-month-old channel, 83K subs, 160M views; lock Short 19.9M, 77 s). Docs: docs/COMPETITORS.md. Lesson: research must include Shorts from the last 90 days, sorted by views.
- 2026-12-03: Blender 5.0.1 installs as a Python module here (pip install bpy in a python3.11 venv, ~1 GB at /home/user/bpy-venv) but Cycles on 4 CPU cores = 46 s per 1080×1920 frame (32 samples) → not usable for daily Shorts. Three.js studio scenes render ~0.5 s/frame through Playwright.
- 2026-12-03: free YouTube research works through Composio's YouTube Data API (own account quota): YOUTUBE_SEARCH_YOU_TUBE (100 units, filters: short, viewCount, publishedAfter) + YOUTUBE_GET_VIDEO_DETAILS_BATCH (1 unit/50 videos) + YOUTUBE_LIST_CHANNEL_VIDEOS in the remote workbench. Avoid GETANYAPI_* tools (they bill the Composio wallet = money). yt-dlp is bot-blocked there and youtube.com is blocked here.
- 2026-12-03: History2DB.porchSize(1080, 1920) renders the 2D porch scenes natively in 9:16; a piecewise time map (short line times → long line times) reuses a long's 2D scene in a Short with new line timings.
- 2026-12-03: lock-why Short (2,485 frames, 2 WebGL canvases + SVG) rendered in 765 s with 4 workers (~0.33 s/frame) — Three.js
  "studio cutaway" Shorts are cheap enough for daily output. Mix: lock-long/v3/make_video.sh then tools/speed.sh 1.05.
- 2026-12-03: hits vs flops on the SAME 3D channels (same look) differ 100–1000× → topic + first 2 s decide, not the visuals.
  Free YouTube Data API via Composio workbench gives top/flop per channel in one call (no vidIQ credits).
- 2026-12-03: realism in Three.js: RoundedBoxGeometry + LatheGeometry + RoomEnvironment reflections + window-light spot + BokehPass DOF +
  grain/vignette. SAO made white halos (keep 0). Paint envMapIntensity >0.3 washes navy into pale blue; keep ~0.22, window ~45.
  Translating a rotated group along z pushes tools INTO the door — slide an inner child group instead.
- 2026-12-03: realistic v2 render ≈ 1.1 s/frame with 4 SEPARATE browsers (one per worker); one shared browser used ~1 core only.
  70 s Short = ~40 min. Night scenes need the env-map dimmed (RoomEnvironment lights everything) + exposure 0.45 + a warm torch spot.
  Cinematic crowd = blurred SVG silhouettes in the foreground (3D toy figures looked like bowling pins).
- 2026-12-03: YouTube Data API research (16 searches × 100 units + details) used up the SAME daily quota as uploads →
  keep research and upload days separate. ElevenLabs free = 10k chars/month (~9 Shorts), resets Dec 18 → owner's own voice is the real fix.
- 2026-12-03 lock v2: owner felt it "doesn't move enough". Fix: a punch-in camera cut halfway through every shot longer than 3.6 s, plus a small handheld drift. Pauses inside a line work best as separate TTS lines ("Too low," / "stuck.") with 0.3–0.5 s gaps.
- OWNER RULE (2026-12-03): when the owner drops a video link, watch it with the /watch-video skill, NEVER with vidIQ. youtube.com is blocked here; yt-dlp works in the Composio workbench (no ffmpeg there: you get separate video + audio files), but copying them into this container was refused by the safety check, so ask the owner to attach the file or approve the copy.
- 2026-12-03: ViewMax/Everygen voice credits are at 0 (0 subscription + 0 purchased), so no ViewMax voiceovers until the plan refills. Owner picked the "Everygen" voice (high-energy Shorts voice) as the channel voice.
- 2026-12-04: owner's Chrome research on the top 3D channels → docs/RESEARCH_TOP_3D_CHANNELS.md (hits vs flops, 10 script patterns, their lock Short shot by shot, 5–6 min long structure). Applied to lock v2: two 0.6 s flash-forwards in the first 4 s (as theirs) + caption on screen from frame 0. Splice re-render: delete EVERY frame in the range first (render.cjs skips existing files).
- 2026-12-05: escalator v3 camera checks: a near-side mezzanine slab hid the whole escalator from 3/4 views (keep the viewer's side
  an open atrium); trip/feet shots read best from the bottom looking up with the legs out of frame; probe angles with tools/states.cjs.
- 2026-12-06: Related video needs YouTube advanced features (owner doesn't have them) → every teaser ends "full video is on my channel" + FULL VIDEO ON MY CHANNEL pill (clip.js endCard). Heist/master-key teasers still say "click here"; redo after ElevenLabs resets (~Dec 18).
- 2026-12-06: faster-whisper tiny.en cache is broken (model.bin missing, HF download blocked) and file input errors (av 'metadata_errors'). Fix: use small.en with local_files_only=True and pass raw float32 16 kHz numpy audio (ffmpeg -f f32le).
- 2026-12-06: Lock-picking Short built in ~1 h by reusing the lock v2 engine (videos/pick-short: copy of scenes.js + new pick/wrench/spool parts in the pt cutaway). Render 813 frames in 12 min (4 workers, ~0.9 s/frame). Cutaway camera must be far (~42) and low (y≈0.8) so the keyway + pick show; a 0.2-thick pick is invisible, use ≥0.34.
- 2026-12-06: Fact-check: Wikipedia raw text (en.wikipedia.org/w/index.php?title=X&action=raw) works with curl here; lysator.liu.se, lockwiki.com, art-of-lockpicking.com don't. "Picked in under 30 seconds" had no solid source → hook changed to "Two bits of metal can open your front door."
- 2026-12-07: Seamless loop recipe (pick-short v2): last shot's camera/tool state ends on the hook's frame-0 values, jiggle written as sin((t-END)*k) so it matches sin(t*k) at 0, and all camera drift/torch wobble multiplied by EDGE(t) (0 at both ends). In sfx: no fades on the ambience at 0 and END.
- 2026-12-07: owner wants a plain plan (which video, what changes, how long) BEFORE work starts, and the posting order respected (2D backlog first, then 3D). Quick fixes on finished videos = ffmpeg trim at a silence gap (check the end frame first) instead of a re-render.
- 2026-12-07: Owner feedback on edits: don't over-squeeze pauses (0.12 s beats felt "sped up"); keep natural ~0.3 s beats and only cut real drags (2 s door stop → 0.8 s). Never cut a linking word like "Because" — fade the picture across the beat instead (clip.js `xf`). Payoff lines get a slower read + a ~0.6 s pause before the punchline. Hooks need action on frame 1 (key turns, CLICK, doors burst open), not a character just holding props.
- 2026-12-07 voice pick (lock-picking Short): owner judges voices on ONE thing first — the dramatic pause ("Push it up... click. [beat] It's stuck."). Test that exact line on 4–5 voices (1 ViewMax credit each) BEFORE voicing a whole script; I wasted 11 credits voicing all of Jon before the owner decided. ViewMax only takes its own voice ids (brian, jon, antoni, alex, story-narrator…) or the owner's saved clone, not raw ElevenLabs ids. Writing "click. ... It's stuck." gives Brian a ~0.34 s beat. videos/pick-short/join_voice.py + mix.sh now rebuild any voice in minutes.
- 2026-12-08 lock-picking Short v5: owner wants explainer voices CALM and normal ("not stressed, not enthusiastic") — Brian/Everygen/Pham/Dan Dan all too excited. ViewMax 'mark' with voiceSettings stability 80, style 0 = calm, and it pauses on its own at "..." (≈0.45 s). Measure calm with pitch spread (scratch calm.py: pyin semitone std / 5–95% range): Mark 11 st range vs Brian 16, Dan Dan 29. Owner also wants NO sound effects on these realistic Shorts (the reference had none) — mix.sh is voice-only by default now. Script rule: "their script, improved" = keep the reference's order and plain tutorial wording; only fix facts and tighten.
- words.py falls back to proportional timing when whisper's word count differs (p6 "Find it. Push... click."); patch those lines from ViewMax's own per-word timings (returned with every voiceover) so clicks stay in sync.
- 2026-12-08 lock-picking v6: owner's "pacing feels off" = too many cuts + dramatic pauses vs the reference (2 cuts, steady ~165 wpm). Fix = one continuous camera path through the cutaway (film.js KEYS: camera keyframes at word anchors, eased, never jumps) + white flash only at real cuts + no mid-shot "punch-in" zooms (those read as extra cuts). ViewMax default settings sound natural; stability 80 sounded robotic ("smart guy"). Never describe the owner's own voice negatively — say what the clone tool did, kindly.
- The cutaway's pick was nearly invisible for 3 versions (thin grey bar at z 0.32 inside the keyway shadow). Thicker bar at z 0.7 fixes it. Always check that the TOOL doing the action is visible in stills.
- Speed-ups: render at 1.0x, then ffmpeg setpts=PTS/1.1 + atempo=1.1 on the finished mp4 (seconds, no re-render). To change only the last line, delete frames from the last cut onward and re-render just that range (render.cjs skips existing frames).
- 2026-12-08: Changing one spoken line (h1 "20"→"30 seconds") = 1 ViewMax credit + pad the new take to the old length → timing unchanged, re-render only that line's frames (~3 min). Check the frame count after a partial render (end frame is exclusive: frame 96 was missing).
- 2026-12-08: Whisper "Thanks for watching…" at the end of a clip = a hallucination on silence; confirm with volumedetect (-91 dB) before worrying.
- 2026-12-08: Short thumbnail: use a frame BETWEEN two lines (no caption on screen) so the big text doesn't fight the caption.
- 2026-12-08: SVG text with `paint-order="stroke"` shows dark lines inside letters when the font has overlapping parts (Inter "E", "L"). Draw two layers instead: outline text first, then plain fill text on top.
- 2026-12-08: A thumbnail made from a fixed film time breaks when the film is re-cut (escalator t=23.7 became a gear close-up). Probe several clean frames on a contact sheet first, then pick.
- 2026-12-08: 0 views on a video the owner scheduled = not published yet. Check the status before calling it a flop.
- 2026-12-11: With no voice credits left (ElevenLabs 2 chars, vidIQ 4, ViewMax 0), a new hook can still be built from lines
  ALREADY voiced: a 10 s flash-forward montage cut from the finished long (audio+video from the same spans, so burned captions stay
  in sync). Find cut points by RMS dips in the audio (20 ms windows), not whisper word times (they were ~0.15 s off).
- 2026-12-11: Shorts research for free: Composio YOUTUBE_SEARCH_YOU_TUBE (videoDuration short, order viewCount, account alias)
  + yt-dlp metadata (views, subs). yt-dlp ytsearch/hashtag pages skip Shorts; video downloads in the workbench now hit YouTube's
  bot check, so first frames can't be viewed there.
- 2026-12-11: A visual-only "mechanism" (countdown clock + pin progress dots) is a cheap retention fix that needs no new voice.
- 2026-12-11: Re-ordering existing voice lines is a free hook rewrite: lock Short v14 moved "That one pin is jammed tight… the binding pin" in front of
  "How to pick a lock in 30 seconds" (join_voice.py + shift words.js by each line's offset, no whisper). Lines after the hook keep their exact times.
- 2026-12-11: Owner rejects montage cold opens (5 unrelated flash-forward lines). One idea, ≤2 lines. ffmpeg: building trim+concat from ONE long input
  buffers the whole file and got OOM-killed next to a render; cut each piece to its own small file first (-ss before -i), then concat.
- 2026-12-12: "Zack D Films pace" for free = Kokoro am_puck @1.2 with 0.08–0.2 s gaps (52 words → 13.6 s, ~3.8 words/s). Never clone a
  real creator's voice; pick a similar free voice. Split renders (?layer=3d jpg + ?layer=ov transparent png, tools/render_layer.cjs) let one
  clean 3D pass feed both our mix and an AI remix, with our captions/arrows laid back on top (overlay positions still match).
- 2026-12-12: ViewMax "Clone remix" on the original-footage route (1 restyled still, Seedance 2.5 Flash 480p, 21 credits) restyled ONLY the
  person in that still (Mia); everyone else stayed in our look. A full restyle needs the motion-map route: depth_video + one still per shot
  (~35 credits for 10 shots). Quote first; credits run out fast.
- 2026-12-12: Owner: crush A and B "look nothing like Zack D Films". His look = realistic sculpted CGI faces (pores, wrinkles, big
  glassy eyes), sky-blue gradient backdrop, macro close-ups, ~1 s cuts, small white captions, quiet music bed. Sphere-built people can't
  reach it. YouTube is blocked here; ViewMax download_video (free) + media.everygen.ai fetch works for watching references.
- 2026-12-12: Zack-style humans ARE doable for free: Blender as a Python module (bpy) + MakeHuman CC0 data files parsed by our own code
  (never run the MPFB add-on's code). Gotchas: sRGB skin tone must be raised to 2.2; strand hair needs clumping + low normal factor; helper
  lower lashes look like eyeliner (use upper only); brows need short, dense, slightly lifted strands. Cost: ~20–90 s/frame at 540×960
  on 4 CPU cores (eye macro shots are the slowest), so a 14 s Short takes ~4 h. Two processes × 2 threads with interleaved frames.
- 2026-12-13: The cloud container restarts when the session sits idle (~30 min with no running command), killing background renders.
  Keep one background "waiter" command running (loop until N frames exist, max 2 h, then start a new one). Renders skip existing
  frames, so a restart just resumes. Clothes cut from body faces: let the shirt reach ~10 cm below the pelvis and stop the pants'
  faces just above it, or bent/fallen poses show a skin gap at the waist.
- 2026-12-13: Full 14 s realistic Short = ~6 h CPU wall time incl. a 48-frame re-render; check a few full-quality frames of EVERY shot
  (esp. poses that bend/fall) before the full render, not after.
- 2026-12-13: Girls' tops showed chest points. Laplacian smooth on the open shirt mesh wrecked the neckline/sleeves. What worked: blur the depth of the hidden body's chest (Gaussian over x/z), plus a light smooth of interior shirt verts only (boundary pinned), a higher neckline and a 10 mm push.
- 2026-12-13: Send the owner a frame sheet before every multi-hour render. Start the render at the same time and stop it if the owner vetoes a shot.
- 2026-12-13: Owner rated the faces "mediocre" next to a Zack D Films frame. Fix: tools/human/face_maps.py bakes UV maps from a 3D position map (wrinkles, eyelid crease, nasolabial folds, red cheeks and nose, beard shadow, shiny T-zone, pore strength). Also smaller, less doll-like eyes, a greyer iris with a dark ring and pink corners, and thinner brow strands. The denoiser at 16–48 samples wipes out pores: sharp close-ups need ~96 samples with no denoiser, which is ~7 min per 720p frame on our CPU and too slow for a whole Short.
- 2026-12-13: Free CC-BY head scan (Lee Perry-Smith, three.js repo) only has 1K maps, which is too small to help. The original 4K host is blocked.
- 2026-12-14: Kaggle from this container: the newest kaggle CLI (2.x) calls api.kaggle.com, but the key is a Network secret on www.kaggle.com, and www.kaggle.com/api/v1/<Service>/<Method> serves the same API → tools/kaggle/kg.py redirects it. The CLI can't read the token to learn the username, so KAGGLE_USERNAME must be set. Brand-new Kaggle accounts get "Your account is too new to run notebooks". The request_credential form fails in very long chats, so save keys in a fresh chat.
- 2026-12-15: Kaggle T4×2 + OptiX renders our Blender humans at 1080×1920/128 samples in ~70–95 s a frame (CPU here: ~7 min at 720p). Downloads of notebook output come from www.kaggleusercontent.com (must be an allowed host). The GPU fixed speed and sharpness, not the art: the faces' weak spots are hair, brows, teeth and clothes.
- 2026-12-15: "Mouse" faces = enlarged eyes + nose/upper lip pushed forward + small chin. Check faces from the SIDE (--shot side), not only the front. Slider tuning of MakeHuman faces plateaus at "mannequin"; realistic CGI faces need a sculpted/scanned shape + real skin textures, not more sliders.
- 2026-12-15: Owner's YouTube links, free route that WORKED: Composio remote bash (session) → `pip install yt-dlp` →
  `yt-dlp --skip-download --write-auto-subs --sub-langs en` gives the auto-transcript (.vtt) in seconds (no bot check for subs).
  The local watch-video skill can't (no yt-dlp, youtube.com blocked); free transcript websites are blocked too; Fiber transcript = paid (no).
  Video details: YouTube account "reverse-engineer-everything" hit its daily quota; the second account (youtube_chang-gerbe) worked.
- 2026-12-15: Head wrap (tools/human/wrap_head.py) — what fixed the "staring eyes + torn mouth" (owner): a cartoon head has its eyes
  wider apart and its nose/mouth at other heights than ours, so FIRST move our eyes/nose/mouth regions onto the scan's landmarks
  (move_features; eyes also grow to fit its sockets, ~1.35×), THEN project skin. Keep our own lips (scan lips are red = not "skin",
  projecting onto skin tore them apart) and our own eye sockets (≤1.7× eye radius). Relaxed upper lids at rest (REST_LID 0.3 of the
  closure shape folded into every key) = no stare. Colour copy: skip the scan's eye whites/irises, lids and chin (its wrinkle lines);
  where the bake missed use the scan's median skin colour (LINEARISED — image buffers are sRGB; using them raw gave pale "goggles").
  Mesh-neighbour smoothing of offsets near the chin pulled a lump out under the jaw — use wide kNN smoothing of resolved offsets instead.
- 2026-12-15: On the wrapped head, the CC0 muscle units (mouth-corner-puller, mouth-upward-retraction) make far more natural
  smiles than a hand-built displacement field (blobs → folds; broad fields → the whole face moves, no visible smile). Use a
  grey "clay" render (CLAY=1) to tell geometry problems from texture problems. The close "face" camera exaggerates width.
- 2026-12-15: the doll-like "goggle" rim round Mia's eyes was geometry: the unprojected zone round each eye (eye_keep·er)
  was too big (1.7). 1.3 fixed most of it; smoothing offsets/positions could not. Check with a CLAY=1 render first.
- 2026-12-15: Higgsfield Seedance 2.5 (omni_reference, our ref pictures as image_references, 9:16, 4 s, 480p draft, no audio)
  = 12 credits and ~1.5 min per clip; Mia came out on-model and Zack-like at once. Far closer to the target look than weeks
  of code-built faces. Realistic refs (Jake/teacher) come out semi-realistic: give each character a stylised ref first.
- 2026-12-15 Higgsfield intros r2: stylise side characters by giving gpt_image_2_6 [Mia style ref + their photo] (1 cr each) → consistent cast; use the image JOB ids as Seedance image_references. Seedance sometimes refuses with a false "copyright" flag (both a 480p draft and a 1080p finish); refunded; plainer wording fixed the draft. Cheapest "finished" version = Topaz upscale of the approved 480p draft (3 cr vs 64 for a native 1080p re-render).
- 2026-12-15 Sound: code SFX (intros/make_sfx.py) + clip's own generated audio as bed; "muffled" = double low-pass 600 Hz + small echo, bed needs ~+15 dB after that. ffmpeg sidechaincompress ends when the sidechain ends → apad the voice.
- 2026-12-15 Owner: the Pixar-style cast (big eyes) is NOT the Zack look; Washington Short is a bad ref (face made ugly on purpose). Good refs = Zack Shorts with normal people, e.g. "She Faked Being Mute For 16 Years" (67cWrlnROjs, barista close-up) = semi-realistic real-time game CGI. gpt_image_2_6 with [that frame + Mia] gives lifelike (too real); adding "clearly CGI, game asset hair, smoother skin" gets closer (refs/mia_game_front.png, job 2fae241b…).
- 2026-12-15 Heartbeat at 50 Hz is inaudible on phones (they cut below ~150 Hz). Use ~90 Hz + saturated harmonics + knock (≥40% energy above 150 Hz).
- 2026-12-15 Feeding a 6-character Zack collage as the style ref pushes gpt_image_2_6 toward bigger Pixar eyes on the front view; the laugh view stays natural. Say "keep eye size and face proportions of picture 1" next time. Banners: put a strong soft white glow (fill ~205, blur 60) behind the text or busy art cuts through it.
- 2026-12-16 Why AI can't hit the semi-real Zack face: his look comes from realistic 3D heads (Character Creator 5 → iClone → Blender), not a style word; image models snap to Pixar or photo. Fix = start from a real 3D render (our v45/fixed Mia) or a realistic open-source 3D face, then light/skin it. Research: docs/ZACK_STYLE_RESEARCH.md.
- 2026-12-16 BREAKTHROUGH on the Mia look: owner's 3 Zack screenshots (refs/owner_ref*.png) + fixed Mia as picture 1, prompt "realistic real-time video game cutscene character from a modern open-world console game, small natural eyes, matte game skin, chunky hair cards, moody low-contrast real-room light; copy only the rendering look of pictures 2-4" → refs/mia_game2_close.png (job cce41153…) and mia_game2_desk.png (job 8f3848cc…). Owner's tip: they look like GTA-style game characters. Never name the game or the channel in prompts.
- 2026-12-16 CORRECTION: the "game cutscene" breakthrough above was REJECTED by the owner ("miles away from the reference"). What worked: edit the owner's own reference frame directly ("Edit picture 1, keep everything, change only N things") → mia_v5_B approved. For new characters: give the owner's ref + approved Mia as refs and ask for a NEW person "from the same 3D world" (guy_A / guy_B_jake, 2 credits).
- 2026-12-16: Owner gave 2 hook ideas and couldn't tell which one I'd used: always name the chosen hook + the data reason in the reply.
- 2026-12-16: Owner rejected crush storyboard v1 (photo look, wrong seats, too crowded). Lesson: build exact layouts as a code blockout and render over it; make character shots by EDITING the approved character picture, never fresh prompts.
- 2026-12-18: Higgsfield image_to_3d (Meshy, 35 cr) from a clean front A-pose picture on white gives a game-ready rigged body that matches the picture well. To preview it: three.js r158 GLTFLoader + Playwright swiftshader. Frame the camera on the bone positions, because Box3 of a skinned mesh gives the wrong size. Weak at close range: hair, eyes, no face shapes. Plan real eyeballs + LivePortrait for faces.
- 2026-12-18: Rigged Meshy GLBs ship with an animation clip that silently overrides any pose at render time. Call arm.animation_data_clear() first. Pose by aiming bones at world points (elbow and hand targets on the desk) instead of guessing Euler angles. Never name a script inspect.py: it shadows the Python module and crashes bpy.
- 2026-12-18: AI-to-3D faces have a smile painted into the texture, so shape keys can't fully remove it. Generate the source picture with a straight, neutral mouth and neutral brows. Real eyeballs: cut an ellipse hole (after a local subdivide), put a sphere ~1–3 mm behind the surface, keep the coat at ~0.45 (more looks silver at the lid edge), use big irises (~0.45 rad). SSS + white cloth sheen lighten skin and turn red to salmon: keep them low.
- 2026-12-18 Eyes: sphere eyeballs in cut holes looked broken up close → draw eyes in the skin shader (rest_position space) instead. Keep the eye gloss (coat) low (0.35, rough 0.1): at 0.85/0.04 it mirrored a grey "ghost" circle into the eye.
- 2026-12-18 watch-video skill here: Instagram is blocked for yt-dlp → download via viewmax download_video, run the skill on the local mp4. It needs `pip install --user faster-whisper "av==13.1.0"` (av 19 breaks faster-whisper) and HF_HUB_OFFLINE=1 (small.en model is cached; HF's xethub host is blocked).
- 2026-12-18 Jake v3 (buzz cut, older face, neutral mouth; 1+44 credits) reads far closer to Zack's style than the clay-curl v2. Ask for a neutral closed mouth in the source picture: then the grin is ours to control.
- 2026-12-18 Open-mouth grin without a mouth cavity: paint teeth + dark inside in the skin shader (rest_position space, GRIN value) + a small jaw-drop shape key. Looks right at Short sizes.
- 2026-12-18 Face points per character live in refs/3d/<model>.face.json (eyes, mouth, brows, hair threshold); measure them on face_ortho.py renders. Texture colours in the shader are LINEAR (sRGB 0.13 ≈ linear 0.016) — set masks with that in mind.
- 2026-12-18 Short dark hair turned grey under rim light because of Sheen: hair_sheen 0 for buzz cuts.
- 2026-12-18 Expression clip: keyframe head bones + shape keys + shader values (LOOK, BLINK, GRIN) in one script (jake_scene.py `anim`). Eyelid level between blinks does the acting: squint on the laugh, heavy lids when sad, half lids for deadpan. Focus empty parented to the Head bone keeps the face sharp. 576x1024, 16 samples + OIDN ≈ 9 s/frame on 4 CPU cores.
- 2026-12-21 Owner: v1 expressions unreadable (laugh = teeth on a blank face, no smirk, sad brows invisible). Fixes: face rig v2 with BIG shapes (one-sided smile + opposite brow up = smirk; smile + jaw + lower-lid crescent + head bounce = laugh; brow inner ends up 1 cm + frown + pout = sad), and a BUG: shape keys were placed with the seated matrix, so they moved chest skin instead of the face. Always build face shape keys in standing coordinates (rest_mw()).
- 2026-12-21 Always check expressions as stills at the final camera/pose before a long render.
- 2026-12-22 Owner: laugh "looks demonic", sad face "perfect" (never touch sad). Causes: wide-open eyes over a big grin, teeth as one white slab filling the mouth, corners pulled too far up, and half-closed lids painted darker than his skin (read as a giant pupil). Fix in jake_scene.py: laugh = nearly closed eyes with an upward lash arc, smile 0.58, dimmer teeth ~36% of the opening, dark mouth behind. Skin-coloured lids switch on only for laughs and blinks (node K), so sad/deadpan render the same as before.
- 2026-12-22 Re-render only changed frames: copy unchanged ranges from the last frame folder, re-render one reused frame and compare (PSNR 64 dB = same). EXPR_JSON env = try expression variants without editing; STEP env = render every Nth frame as a quick check.
- 2026-12-22 `os` was used above its import in jake_scene.py: py_compile does not catch that; run one frame after every edit before sending a job to Kaggle.
- 2026-12-22 Mia/Leo = Jake's mesh, bones and face rig with other colours, hair strands and small face changes: `CHAR=mia|leo python jake_scene.py -- <jake glb> ...` (settings in tools/jake3d/cast.py). Every expression works for all three. Owner: do NOT make new realistic pictures of the cast.
- 2026-12-22 Hair strands glow white/pink under the strong back light: for Mia/Leo the rim light is 26 instead of 130. Laugh = eyes slightly open (lids 0.18/0.36) with softer eye whites; fully closed lids looked creepy.
- 2026-12-22 Kaggle speed (2 GPUs, one character, simple room): 576x1024/16 samples = ~6 s a frame, 1080x1920/64 samples = ~23 s a frame. A 21 s Short (504 frames) = ~50 min preview, ~3 h 15 min full HD; a full classroom will be slower (not measured yet).
- 2026-12-24 Classroom = each character exported once as a .blend (jake_scene.py `export`), then loaded many times by v5/scene.py. Closed-mouth smiles above ~0.45 look pinched from the side: keep them at 0.3-0.5.
- 2026-12-24 Over-the-shoulder shot: hide standing classmates near the lens, and check that BOTH people are readable in the still before animating.
- 2026-12-24 Voice: ElevenLabs free allowance (10,000 characters a month) with eleven_v4 and tags like [softly, sad]; 368 characters for the whole Short. Real-sounding laughs also come from it ([laughing hard]), layered into a crowd. It returns word timings, so no whisper is needed for captions.
- 2026-12-24 Mia's laugh looked fine small but wrong in close-up (dark corner dots, no upper lip, jagged teeth, staring eyes). Fix: `lip_ring` in cast.py paints lips around the open mouth, plus half-closed eyes. Always judge a face at close-up size before calling it fixed.
- 2026-12-24 Run whisper on the finished MIX, not only on the voice: it caught the opening class laugh drowning "whole class" (laugh now drops 78% under speech).
- 2026-12-24 Mia's laugh, second pass (owner still found it questionable): the jaw stretch made the teeth edge wobble. Girls now open the mouth by DRAWING it (GRIN 0.95, grin_h 0.016) with little jaw stretch (0.30), painted upper + lower lip, half-closed eyes; scalp colour raised so the temples no longer look shaved.
- 2026-12-25 Kaggle sat in the queue for over half an hour: a rough local render (ANIM_SET=288x512x8 STEP=2, two shots at a time) did all 13 shots in ~28 min on the CPU, and `assemble.py <dir> <out> step2` joins it. Use that for motion checks; keep Kaggle for the good versions.
- 2026-12-25 Never build heartbeats / thuds from sine tones: phone speakers play the overtones as BEEPS. Use recordings (vidiq_sound_effect_search is free; download with curl -L). Never slow down or low-pass laughs: they turn demonic.
- 2026-12-25 A laugh with half-open staring eyes looks demonic. Laugh = eyes squeezed shut in upward arcs (blink .55, lower .75), inner brows slightly up, smaller mouth.
- 2026-12-25 A look needs its target: never cut single faces one after another. Show looker + target in ONE frame (over the shoulder, or the target in front and the looker behind) before any close-up.
- 2026-12-25 Laugh MOTION: no big nods. Slow head drift + tiny shoulder shake every 3 frames (chuckle() in crush v5/scene.py), soft shut-eye giggle, some classmates only smile.
- 2026-12-25 "Blocky" 3D movement had two causes: rough renders at half the frames, AND every body part starting/stopping on the same frame. Fix = Actor.life() in crush v5/scene.py: eyes lead, head follows, back drags (springs), breathing, laugh shake in the shoulders; plus motion blur. Never judge or send movement at half frame rate again.
- 2026-12-25 Measured 5 Zack D Films Shorts vs ours (average picture change per frame): his typical 4-12 and still 0-6% of the time; our ROUGH_3 was 0.4-3 in most seconds and 0.4-1.3 near the end. He starts on an action, the camera flies or whips instead of cutting, and he ends within about 0.5-1 s of the last word.
- 2026-12-25 Render one full-size close crop of every face (`CROP=x0,y0,x1,y1 ... still`) before a long render: rough copies hid slit-shaped reflections in Mia's pupils and lip colour that missed her mouth corners.
- 2026-12-25 Full-quality speed on this CPU, whole classroom: 720x1280/16 samples = ~45-55 s a frame, 1080x1920/24 = ~3-4 min a frame; two shots at once is NOT faster at this size.
- 2026-12-25 Against 5 hit Shorts our brightness, contrast and motion match; what they have and we don't: a physical event, new places every few seconds, and simple graphics (rings, arrows) that point at the idea. Plan that into the next script.
- 2026-12-26 Split a full render over cloud helpers from the start: `v5/helper.sh <work> <shots>` sets up a fresh computer in ~10 s (Blender module + characters from the private Kaggle dataset) and pushes each finished clip. Seven computers did in ~50 min what one needs ~6 h for. One shot per computer, start helpers with create_session on a cheaper model (ask the owner first: it uses their plan). Kaggle sat QUEUED for hours.
- 2026-12-26 Before any full render, look at EVERY seated pose from the shot's own camera for arms going through desks (arms='lap' with a turned body cuts through the desk top; use 'desk' or 'fold'). Two shots had to be redone for this. A crop of faces only (the earlier check) misses it.
- 2026-12-26 Version 1 of the crush Short, owner: Mia "shakes aggressively and robotically" when laughing. An even shake (same size, same gap) always looks robotic. A laugh = 3-5 soft breaths with uneven gaps, each weaker, then an inhale; the head follows the body a moment later. (Replaces the "shake every 3 frames" note above.)
- 2026-12-26 A heartbeat below ~150 Hz is silent on a phone. Pick a recording with energy above ~180 Hz and check with the "what a phone can play" lines edit.py prints.
- 2026-12-26 The closed-smile shape pushes Mia's lips out in 3/4 view. For a warm look: notice first (brows up, plain mouth), then a small open smile, camera centred on her.
- 2026-12-26 18 helpers at once: 12 got "too many requests" from Kaggle on the character download and never rendered. Stagger starts, or reuse helpers that already have the files (the repo is public, so the character files can't live there). Check after 2-3 minutes that every helper is RENDERING before telling the owner a time.
- 2026-12-27 Change signs, posters or screens in a finished 3D video WITHOUT re-rendering it: `ART=1` renders only the new art with everything else as a cut-out (~20 s a picture instead of ~40, no risk to the faces), then `v5/posters/lay.py` lays it over the finished frames. Use the SAME scene script version the frames came from (s6-s8 = scene_v1.py), or the art slides.
- 2026-12-27 All pictures of one shot must be saved in the same format (4:4:4 or 4:2:0, not mixed): ffmpeg silently dropped half the video, and the length still looked right because of the sound. assemble.py now counts the pictures and stops.
- 2026-12-27 Heartbeat = a real recording with whole lub-dubs (Epidemic Sound "Human, Heartbeat" through the Higgsfield plan), a different beat each time. Never build one from a single thump. The word timings from the voice tool can run ~0.45 s past the real end of a word: measure the sound before cutting.
- 2026-12-27 Reel the owner sent (Robert McKeaveney, Instagram tips): his opinion, not data. Fits what we do: strong hook, structure over topic, quality over posting daily. Does not change a video in progress; trial reels are Instagram only.
- 2026-12-27 Owner taste on the crush Short: a few background jokes (3 of 10 posters) beat many; writing on a board should be real and correct; a romantic last look = tiny and from across the room with a camera that does not move, never a zoom on her face; leave ~0.6 s of silence before the punch line.
- 2026-12-27 Posting: Composio's shared YouTube quota was used up (uploads AND reads, 429/403 "quotaExceeded"; resets at midnight Pacific). Second free route: vidiq_video_upload with the public raw.githubusercontent link -> vidiq_social_post_draft_create (YouTube, 0 credits) -> show the owner the draft -> vidiq_social_post_publish. No push of the file from here needed.
- 2026-12-27 vidIQ posting to YouTube works end to end: free, 3 uploads a day, live in under 30 s. Check from outside with the oembed link + the watch page (isPrivate/isUnlisted false).
- 2026-12-29 Do NOT upload Shorts through tools (Composio, vidIQ): 2 of 2 got 1-2 feed views, 7 of 7 hand uploads got 459-1,949. Owner uploads by hand in Studio and answers "not made for kids".
- 2026-12-29 Check "Shorts feed" impressions before praising "stayed to watch": a % from ~9 impressions means nothing.
- 2026-12-29 watch-video skill works here for FREE on files uploaded to the chat (17 s video = 20 s, local whisper cached). YouTube/Instagram links can't be downloaded from here (hosts blocked); don't use ViewMax for it (owner is saving those credits).
- 2026-12-30 Before sending any script, tick HOOK_PLAYBOOK section 10 in the file itself. Elevator v2 went out with 1 hook instead of 3, no foreshadow, and the tension released at second 2; the owner had to ask.
- 2026-12-30 Test a twist as a PICTURE before writing it: 'an elevator falls up' reads well but looks like a normal elevator going up (owner caught it).
- 2026-12-30 Never put my own idea first in the order as if the owner had agreed to it; say "this one is my idea" and show the proof next to the owner's own picks.
- 2026-12-30 Realistic-enough cars for free: build them in code from stacked outline rings (videos/traffic-jam-short/scene/car.py), cut the wheel holes only from the lower body (cutting the joined car deleted the roof and windows). View transform 'Standard' keeps brake lights red; 'Neutral' turns them pink.
- 2026-12-30 Compared with an 11.4M Short, our first traffic stills had tiny main cars, grey traffic and an empty road. Fixes: main car big and close, a second bright "character" car, muted colours on the rest, damp shiny road, small rear details. Stills e and f in scene/stills.py.
- 2026-12-30 Realistic world is slow: a full 1080p frame takes minutes, so render the video at 720p with few samples, scale up, and show a rough fast version first. Free realistic car models were hard to find from here (Poly Haven and OpenGameArt are blocked); the one good free one is Car Concept (credit needed).
- 2026-12-30 Speed fix: scene/fast_frames.py settings (720p, 4 to 8 samples, 3 bounces, scene kept loaded) take 11 to 15 s a frame against about 2 min for a 1080p still. Two renders at once on one machine do NOT help (each already uses all 4 cores); more speed only comes from more machines.
- 2026-12-30: Cars drove into each other in the brake scene and nobody saw it in small stills. Before any full render of moving objects run the no-picture crash check (`CHECK=1 python full.py ...`). It must list no CRASH lines.
- 2026-12-30: Rough versions at 12 pictures a second look laggy to the owner. Always show 24.

- **(2026-12-30) Broken pictures can hide between still checks.** Traffic frames 711 to 719 had a pitch black road although the same code draws them fine (cause not found; a re-render fixed it). Run `tools/check_flashes.py video.mp4` on every finished video before the owner sees it.
- **(2026-12-30) Search vidIQ for the topic before writing.** The stapler plan was built on a 2.1M video; one 5-credit search found a 3.8M one, two weeks old, and a 257-subscriber channel with 131K.

- **(2026-12-30) Record the voice in ONE take.** Joining separate lines with silence made the traffic video "bumpy": every section stopped and restarted. Write lines that lead into each other (so, because, until, which means), one take at about normal speed, then add only small breaths (0.1-0.2 s; 0.3-0.4 s in the hook). Change the picture just before the sentence starts, not in the silence.

## 2027-01-02
- ViewMax/Everygen "Alex" = ElevenLabs library voice "Alex - Young American Male", id `yl2ZDV1MzN4HbQJbMihG` (speaker match 0.81; two ViewMax Alex
  recordings match each other 0.72; the next best of 30 voices 0.49). One full Short script = 850 credits.
- ElevenLabs free tier can answer "Free generations are busy": nothing starts, nothing is charged. Do not fire again in the same turn; try later.
- Word timings without paying: faster-whisper base.en, audio passed as a numpy array (PyAV 19 breaks file input). Word starts come ~0.1 s early: add 0.1.
- `videos/traffic-jam-short/scene/alex_voice.py` sets every pause to an exact length (trims or tops up) from one single take.
- Alex (ViewMax `alex`) swallows the word "to" (0.05-0.07 s). Write his scripts without "to" where possible ("beside you", not "next to you").
- `lib/audio/one_take.py`: one continuous take + a list of exact pauses -> final mp3 + word timings. Use it for every video.

## 2027-01-02
- Worked: splitting the full-quality render over 12 machines in 102-picture parts, pushed as 34-picture clips and joined automatically; no visible seams. Check joins by comparing each picture with its neighbours.
- Failed: a hook made of price facts on a still picture ("Same plug! One costs three dollars"). Start in the middle of the disaster, with "you".
- Always show the opening frame WITH the hook, plus the successful video's script, when proposing a new script.

## 2027-01-02 (USB full quality on 20 machines)
- Helper sessions get a checkout with only part of the repo: the USB scene also needs videos/traffic-jam-short/scene (car.py, world.py). Put `git sparse-checkout add <every folder the scene imports>` in the first message, or each one fails once (cost 3-4 minutes).
- About 20 sessions can run at once; more are refused. Give each one 64 pictures, and hand small extra pieces to whoever finishes first; say clearly who has which piece so nothing is made twice. Helpers need 20-40 s a picture. Whole job: 52 minutes.
- Test the joining script on two pieces while the rest renders (it found that captions and sounds need different Pythons).
