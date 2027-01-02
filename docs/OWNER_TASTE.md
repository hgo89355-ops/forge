# Owner taste — read before animating, staging or writing any video

Collected from the owner's feedback on the lock Short (v6 → v19, Nov 2026). These are standing preferences: apply
them by default so the owner doesn't have to repeat them. Newest notes win if anything conflicts.

## Overall look
- **Not cartoonish / not childish.** Grown-up, dry humour. No cute bouncing, no baby faces.
- **2D for story scenes** (Rick's-Clips-like flat style, customised to our guy), 3D only for the machine explanation.
  Realistic 3D characters were "awful"; boxy 3D stickmen looked like "a bot".
- **Night, moody lighting** for story scenes when it fits: dark blue night, warm practical light (porch lamp, lit
  window), falloff into shadow. Bright daytime flat colours read as a kids' cartoon.
- **Every scene is a real place** (never a void): house front, porch, bush, window, lamp.

## Camera
- **Low and close.** Near eye/head height, close on the character. Not high, not far, no bird's-eye.
- The viewer must **see where he stands** (floor/porch under his feet). No narrow strip "sidewalk", no walkway
  running off sideways that makes no sense.
- **Crop the set**: you don't need the whole door — a cropped door panel that reads like a wall is fine; the audience
  fills in the rest.
- Start between the important things (e.g. between the bush and the door), then move in on the character.

## The character's acting
- **Personality first** (docs/CHARACTER.md): overconfident, sneaky, deadpan. He must never look like a toy that barely
  moves.
- **Fully flexible body**: bendy rubber-hose limbs, hands that really move. Never "boxed" or robotic.
- **Proportions**: a bit tall, not fat, legs thick enough (not twig legs), white arms, bigger eyes / slightly bigger face
  than the first designs, mature (not "fat kid").
- **Sneaking must LOOK like sneaking**: low crouch, bent knees, tiptoes, hunched shoulders, hands up, head low —
  not normal walking. Quick little steps in bursts, then freeze and look.
- **Looking around must carry emotion** (nervous, suspicious, wide eyes on a sound) — not blank side-to-side head turns,
  and not constantly.
- **Struggles are real and physical**: key in → it won't turn → eyes widen → he fights it with his WHOLE BODY
  (both hands, leaning back, legs braced, shaking with effort) — real effort, not slapstick (no star eyes, no foot
  kick gags). Clenched teeth only at the peak of a max-effort pull (owner asked for more emotion there).
- **Expressions**: small, mature eyes; narrowed lids for effort; small mouths. Avoid star eyes and huge grins; bug eyes
  only for a real shock moment (newer rule: strong emotion beats a blank face).
- Wins are cool and understated (smirk + small fist pump), not jumping around.

## Story & pacing
- **Explanation at 1.12× speed** (owner 2026-11-28, for retention; 1.05× was not noticeable): speed the part after the
  hook (atempo keeps the voice pitch). The hook itself stays at normal speed.
- Max-effort moments need a clear effort face (squeezed eyes, hard brows, clenched teeth, head jerking) — 'maxEffort'.
- **Hook = a story in the first second** ("A burglar is sneaking into your house in the middle of the night…"),
  second person ("you / your house"). Stakes first, then the "why".
- Something new every 2–3 s; camera always moving; cuts on words.
- When the voice must wait, the action must still be interesting (no dead air).

## Long videos
- Don't pad: ~5–6 min is fine (owner 2026-11-28). Thumbnail + title designed together for click-through; test variants.

## Process
- **Before any long re-render after a style change, send ONE still frame** and wait for ✓.
- Re-render only the changed parts (splice), never the whole video when avoidable.
- Report in plain words; ask only for real decisions.
- Channel branding is channel-wide (owner 2026-11-28): host + machine cutaway cards on a blueprint background (channel/make_brand.cjs), not one video's scene.
- Descriptions: don't mention "AI voice" or "animated in code" (owner 2026-11-28: irrelevant). Keep them about the topic.
- **Ideas must be validated first** (owner 2026-11-28): base every concept on research of successful similar videos
  (outliers, their transcripts, hooks, pacing, titles/thumbnails) and say what it's based on. Fast-paced, strong hook.

## Long-term goal: autopilot (owner, 2026-11-28 — LATER, not yet)
- Keep adding every critique to this file until Claude knows the owner's taste well enough to make videos on its own.
- Then: a daily scheduled Claude task that checks the posting schedule (docs/CALENDAR.md), takes the finished Short/long video
  from the upload folder, uploads it to YouTube as Unlisted, lets processing/checks finish, then publishes — no owner steps.
  Only after the owner says the style is locked. Until then every video still needs the owner's ✓.

## Owner notes on the long lock video v3 (2026-11-28, evening) — apply to every video
- **Scale must be real.** People next to furniture and buildings at true sizes (1 m ≈ 250 units for a 430-unit character):
  table/bench ≈ 0.75 m (waist height), chair seat ≈ 0.45 m, bed ≈ 0.5 m, door ≈ 2.1 m, one storey ≈ 3 m, houses 2–3 storeys.
  Never a person shorter than a desk, never a house barely taller than a person.
- **Hands/arms look natural:** no permanently arched or "spaghetti" arms. Keep arms mostly straight-ish with small bends,
  normal length; put the character close to what he grabs instead of stretching the arm. Hands rest at the sides when idle.
- **Walk direction must match facing** (no moonwalking / running backwards).
- **Cinematic story staging** (heist example): hide behind a bush → guard passes and leaves → slip in → hide behind a wall
  waiting for the next guard → walk through the door into the room (show the doorway). Story first, not a slideshow.
- **Make it obvious who is who** (the King wears his crown, even asleep).
- ~~Characters can talk~~ → REPLACED 2026-11-28 night: **narration tells the story** (Zack D. Films style). Characters act it out
  with faces and bodies; they don't speak lines. (See "Rules from the v4 review" below.)
- **Pauses matter** (lengths now set by "Pacing" below: short beats, never > 0.8 s). Each phrase gets its own beat: "200 guineas… a small fortune… to anyone who could pick it." /
  "The lesson? … Complicated isn't the same as safe." Never run two thoughts together. Record short phrases separately and
  place real silence between them. Lists ("Five pins. Ten heights each.") get a beat between items.
- **No music bed** like the code-made pizzicato (owner: "absolutely awful"). SFX only unless a real music choice is approved.
- **Expressions everywhere:** the guide reacts (stressed, nervous, surprised…), background people react too; never a blank,
  monotone sitting pose. No random appearance changes (e.g. a beard suddenly appearing) unless clearly explained on screen.
- **Story logic must hold:** if two inventions sound alike (Bramah's sliders vs Yale's pins), say plainly what made the winner
  different (cheap and simple vs complicated and expensive).
- Avoid weak lines: "one key, almost any door", "like they owned the place"; don't say or show "The Payoff".
- Narrator voice: ViewMax built-in "Liam" (owner 2026-11-28, replaces the owner's cloned voice).
- Always watch the finished render (watch-video skill: frames + transcript) before sending it.

## Rules from the v4 review (2026-11-28, night) — the owner's standing rules, apply to every video
The owner is a perfectionist and doesn't want to audit every video line by line: check every point below BEFORE sending.

**Pacing (the target)**
- Narration speed ≈ 165–175 words per minute (Liam voice at about 1.1× its normal speed). Never sluggish.
- Silence between phrases inside one thought: 0.15–0.3 s. Between thoughts: 0.3–0.45 s. A dramatic beat
  (before a reveal or a punchline): 0.5–0.7 s, at most one every ~20 s. Never a gap over 0.8 s.
- A question and its answer stay tight ("So who finally fixed it?" → answer within 0.4 s).
- Lists and repeats ("Thieves tried. Locksmiths tried. Otto tried.") are quick: 0.2 s between items.
- Character actions are short: a run-out is 2–3 strides, not a long jog across the screen.
- Length: every second must earn its place. For a ~600-word script that's ≈ 3:15, not ~4 min. If a new version comes out
  longer than the last one, cut pauses before adding anything.
- The video ends ≤ 1 s after the last line (a closing sound is fine). No trailing silence.

**Story and voice**
- Narration explains everything (like Zack D. Films). Characters do NOT say lines. No "I command you to…"-style
  dialogue (nobody talks like that). Show emotion instead: a furious King (red face, shaking fists, stomping) and terrified
  servants say more than a line.
- No "The lesson?" teacher-style lines. Make the point inside the story in plain words.
- Emphasis on big numbers and surprises: say them with feeling, in ONE breath ("Sixteen DAYS!!", no stop between the
  words; never put "…" in a voice line) and back them on screen (zoom, shake, big text). Record 3 takes, keep the most emotional.
- Comedy endings get a small sound cue (a light chuckle or "heh"), not silence.

**Faces and acting**
- Blank faces only at a minimum. Every character on screen shows a feeling that fits the moment: sneaky/smug during a heist,
  scared, shocked, annoyed, jealous. Eyes and eyebrows carry it.
- Eyes are open and alert during action (no closed/sleepy eyes on someone sneaking).
- Otto stealing = smug (raised brow, half-smile), not deadpan.
- Falls and pratfalls get a reaction face (shock during the fall, embarrassed/annoyed after), never a blank one.

**Props and physics**
- Held objects sit IN the hand (fingers wrapped around, arm carrying it), never glued to the body or floating near it.
  A stolen crown is carried in the hands, not worn.
- People stand on something: ground, floor, a ladder, a window sill they're climbing through. Nobody floats in front of a
  building.

**Process**
- Before sending: watch the render (watch-video skill), then go through this list point by point, and fix what fails.
- The app's speed buttons can't be changed by us. Make the video itself the right speed instead.

## Teasers (owner 2026-11-29)
- Teasers are CLIPS of the long video and end with "IF YOU WANT TO SEE THE WHOLE VIDEO, CLICK HERE" + an arrow pointing
  straight DOWN (at the Related-video link). Only teasers. Post them only after the long video is out, spread between other
  Shorts. Don't let the first posts be mostly one topic (e.g. all locks).

## Shorts speed + payoffs (owner 2026-11-29, escalator Short)
- **Shorts narration: ViewMax Liam at speed 1.1, then ×1.1 again (atempo)** ≈ 1.2× natural; pauses ×0.9. The 1.1× recording
  alone still felt slow to the owner.
- ~~Overreaction gag (leap + coffee on head)~~ → owner found it cringy; see "No slapstick payoffs" below.
- **No slapstick payoffs** (owner 2026-11-29: the leap + coffee-on-head gag was "cringy"). Prefer dry irony and loops:
  the viewer now knows something the character doesn't (Otto rides on, oblivious, while the x-ray shows the steps).
- **Shorts must truly loop**: the last sentence finishes in the first one ("…who has no idea that" → "half the steps on
  this escalator are upside down right now") AND the last frame = the first frame (same shot, same motion).
- **Per topic (owner 2026-11-29): 1 original Short + 1 long video + 3 teasers/clips.** Clips are cut from the long video
  (re-rendered 9:16 from the same scene code: videos/lock-long/clips/), end with the "click here" card, and go out only
  after the long video is public. Lock topic: master-key Short counts as teaser 1; clips "The Weirdest Heist" and
  "The Lock Nobody Could Pick for 60 Years" are 2 and 3.

## Scripts must follow a proven story framework (owner 2026-11-29 — "my scripts were lackluster")
- Every script states its framework at the top and follows it: e.g. Pixar Story Spine (Once upon a time / Every day /
  Until one day / Because of that / Until finally), "But / Therefore" links between every beat (never "and then"), open loops
  that the explanation closes, a hook that is a MOMENT (not a fact), and an ironic callback ending.
- The explanation should be the payoff of the story (e.g. the stall explains why the glider pioneer fell).
- Base topic choices, hooks, titles and pacing on researched outliers (vidIQ transcripts/outliers) and say what they were.
- Clips/teasers must make sense with ZERO context: a complete mini-story about the video's real subject, and the end card
  says what the full video is ("THE FULL STORY OF …").
## Scripts + clips (owner 2026-11-29)
- **Scripts must follow a proven story framework** (docs/SCRIPT_FRAMEWORKS.md): the owner found earlier scripts
  "lackluster" with no story. Name the framework in every script; keep the owner's own outline when he gives one.
- **Clips must stand alone**: someone with zero context must understand what the video is about and what they'd be
  clicking on. Topic in the first 3 s, introduce people before "he", one complete mini-story, end on a question the
  long video answers. Never cut from the opening straight to the long video's ending.
- Owner's airplane idea (2026-11-29): people trying to fly and falling → no travel (a guy in his room looking at a
  picture of the pyramids) → prototypes that crash → the brothers → the physics of flight. Story first, then physics.

## Clips / teasers v3 (owner 2026-11-29, after the v2 clips)
- **Clips are re-told stories, not plain cuts.** Take pieces of the long video, add a few NEW narration lines that give the
  context and a twist (e.g. "the thief stole the King's crown, and the King rewarded him"), and end by linking to the big idea
  of the long video (the lock on your front door). The twist must still be TRUE (facts rule); the order can change.
- **No end card.** No "THE FULL STORY OF…", no dark screen. Instead, during the last ~2 s, while the story is still playing
  and the characters are fully visible, a small label near the bottom: **"FULL VIDEO DOWN HERE" + an arrow pointing down**.
  Reason (owner): a "the end" card stops people re-watching; keep the loop open. Teasers/clips only — never on main Shorts.
- The video ends ≤ 0.5 s after the last word (no tail).

## Airplane Short (owner 2026-11-29)
- Open on **Otto staring at a pyramids postcard**, then Otto builds feather wings, jumps and falls; then Otto and a bunch of
  others sit together trying to find a way to get to Egypt / another country; then the real history (attempts → the brothers →
  the physics). Claude picks the best version of the rest.

## Airplane Short v1 notes (owner 2026-11-29)
- **Seated characters need full-length legs with feet on the floor** (Guide2D: pose.y = the floor, `sit ≈ 0.45` for a chair;
  `sit: 1` = sitting on the ground and makes legs look stubby).
- **A comma between two halves of a sentence needs a small audible pause** ("…500 miles an hour, ‖ it throws…"): split such
  lines in two (≈ 0.3 s gap) instead of squeezing all inner pauses to 0.2 s.

## Fresh eyes + one voice (owner 2026-11-29)
- **Every video gets a fresh-eyes review before the owner sees it**: `tools/review_package.sh VIDEO review/<name>` (timed
  transcript + a frame every 0.75 s; 1.5 s missed a 1.5 s key beat) → push → open a NEW chat (create_session, sparse checkout of `review/` only) that knows
  nothing and reports what's confusing, missing or lacking context (brief: review/README.md). Fix, then review again with a
  new chat. (First run caught: heist not tied to locks, unexplained "Otto tried", "16 days" of what, dead Bramah "in the
  crowd" = mislabeled locks.)
- **The voice must never change mid-video.** New lines added to old narration must match it: check pitch/tone with
  librosa (the long's Liam ≈ 127 Hz). eleven_v4 can read short lines excited (the first "click here" came out at 210 Hz);
  eleven_multilingual_v2 read in one calm take, split by line, ×1.1, matched (117–138 Hz). Record 2 takes, pick per line.
- Clip 1 (owner): don't include the Colonel Blood pardon/land part; keep clips to one straight story.
- Teaser ending (owner): the narrator SAYS "If you want to watch the full video, click here." + the small
  "FULL VIDEO DOWN HERE ↓" label. Shared line: videos/lock-long/clips/audio/new/cta2.wav (calm; NOT cta.wav).

## Escalator long notes (owner 2026-11-29, after v3)
- **Cut the "joke" asides that aren't funny** (the brandy at Harrods, "Watch Otto's coffee"/coffee props). Dry irony must come
  from the story itself, not from add-on gags.
- **Audio must be clean: no clipped or missing words.** Lines cut from one long take must be split at real silences
  (videos/escalator-long/v1/recut.py), then every line re-transcribed and checked word-for-word before rendering.
- **It must be engaging, not just correct.** The owner found the escalator video boring to watch: keep the character present
  (Otto's reactions on the big facts), camera punch-ins on every new fact, something new every 2–3 s.

## Airplane long notes (owner 2026-11-29, evening, on draft 3)
- **No robotic voices.** Kokoro sounds robotic: never ship it, not even for a long video. Use ElevenLabs Liam (or the owner's
  own voice).
- **Scale, again:** the character must never look smaller than furniture. Desks ≈ 1.2 m wide × 0.72 m high (300 × 180 units),
  tables 0.72 m, people stand BEHIND tables (draw the table after them).
- **Every attempt is named and its failure given in one short line** ("Plan 1: Leonardo da Vinci's flapping machine: human
  arms too weak."), and each gets its own quick picture.
- **Flying looks like flying:** a gliding person is horizontal, wings spread, bobbing, not standing upright while sliding down
  a diagonal. Falls build up and tumble (pitch up → nose over → tumble → impact), never a sudden flip.
- **Questions get their own beat:** "Why did the air let go?" ‖ pause ‖ "Hold that thought." (two lines).
- Avoid flat death statements ("He died the next day"): say it with weight but simply ("…and never flew again").
- Props must make sense: no unexplained sticks; a ship has a real railing that he leans on.
- Overall: it must feel professional and fast; slow, unclear animation reads as amateur.

## Sound + pace (owner 2026-11-29, on airplane long v7)
- **No ambient sound beds:** wind, air hiss, waves, crowd murmur, motor hum and flutter loops are annoying and make it hard to
  concentrate. Keep only short hits on real events (thud, splash, stamp, pop, warning beep, ending ting), mixed low (0.3).
- **Long videos play at ~1.085× speed** (owner 2026-11-29: 1.1× was a touch fast): after the normal mix, speed the whole finished video up 1.085× (ffmpeg setpts=PTS/1.085 +
  atempo=1.085); check the voice still transcribes cleanly.
- **Seated characters sit IN the seat:** hips on the cushion, back against the backrest, armrest at elbow height (not chest),
  feet on the floor, every seat has legs.
- **Questions that set up a payoff get a drawn-out "Sooo…"** (~0.8 s) before them: "Sooo… why did the air let go?" ‖ pause ‖ "Hold that thought."
- **Machines face the way they move**, and people on them sit/lie the real way (the 1903 Flyer: pilot lying flat on the lower wing, head forward).
## Heist + King (owner ✓ 2026-11-29)
- The heist now beats a LOCK: a silent 1.5 s beat after "…to the King's bedroom" where Otto opens the bedroom doors with a
  filed-down skeleton key (label "SKELETON KEY", CLICK!, doors swing open). Story beats must SHOW the problem the video is about.
- The King: short dark hair, trimmed beard + moustache, crown (asleep), red royal coat/robe with ermine; same head asleep
  and awake. No long curly wig / nightgown on male characters (read as a queen to 2 reviewers).

## Silence (owner 2026-11-30: "matters more than you think")
- No pause between lines longer than 0.3 s, except a beat the owner asked for (e.g. "Why did the air let go?" ‖ 0.5 s ‖
  "Hold that thought."). Squeeze any silence INSIDE a line longer than 0.4 s down to ~0.3 s (assemble.py `squeeze`).
- Never "hold" a picture with silent voice (the 1.5 s after "120 feet" felt like the video stopped).
- The video ends ≤ 0.3–0.4 s after the last word. No extra second at the end.
- Check before sending: measure every silence > 0.4 s in the final file and remove the ones nobody asked for.

## Upload folder (owner 2026-11-30)
- "yt videos/" holds ONLY the final version of each video (one .mp4 per folder) + what's needed to post it (thumbnails,
  chapters). Every draft, older version and alternative goes to archive/yt-old-drafts/<folder>/ — never "old drafts" inside
  the upload folder. Replace the final file in place when a new version is approved.

## Portal series + every story Short from now on (owner 2026-12-01, after Portal Part 1 v1–v3: "childish, AI-generated")
- **The look to aim for: Alan Becker's "Animation vs." videos**, with OUR character: fast, fluid, weighty motion; real
  speed (full sprints, not jogs); strong anticipation → hit → follow-through; smears/speed lines on fast moves; impact
  frames and hard camera shake on hits; dynamic, close cameras (from the FRONT, really close, low angles), not flat
  side-on stage shots. Nothing floaty, nothing slow, nothing "cute".
- **NO random deadpan / death stares at the audience.** React like a person: shocked, scared, confused. (This overrides
  docs/CHARACTER.md's "signature deadpan stare" — use a stare only if the owner asks for one.)
- Show actions fully: open the door with the hand, both run through it. No characters just appearing inside.
- Spoken reactions are SAID (a voice), not shown as a giant yellow word. No slide-whistle gag sounds.
- Otto stays the SAME flat 2D character in every world (never swaps to the 3D model). The portal world is 3D (depth,
  perspective, white space, white debris, the grey little planet) and the 2D characters live inside it.
- Falls are FAST and hits are HARD.
- Equations: in the Becker style, light blue, appear as things in the world when Otto interacts. Physics must be real
  (e.g. he pushes the cube → the cube pushes back → he falls over: "Oh my god, what just happened?").
- Gus doesn't hold Otto back; Otto pushes Gus aside, walks up, sticks his hand in, and is sucked in instantly (no spin).

## Thumbnails (owner 2026-12-02)
- Sell the MYSTERY, never the answer (no keys/locks/mechanisms; a bright unexplained glow worked best, Otto looking AT it): "locks aren't interesting; a 2,700-year-old secret is." No mechanism/cutaway on the
  thumbnail. Otto reacting to something hidden/glowing (awe, reaching for it), 2–3 huge words, dark vs glowing.
- Only ONE public post per day; keep the next videos private (not unlisted) until their day (owner worries about bot flags).

## Story Shorts with the realistic cast (owner, 2026-12-16) — apply to EVERY story video
- **Cast:** 3 main characters: Mia + two guys (guy A = "the guy in the back", Jake = guy B). Pictures in docs/CHARACTER.md.
  Always start from the approved pictures; never redesign them without the owner's ✓.
- **Look:** realistic mid-budget 3D-render people (like the owner's reference screenshots), not Pixar, not photo, no big doll eyes.
- **No arrows or diagram lines to show who looks at whom.** Make it clear with the camera: a close-up of eyes moving → cut to
  what they see (point-of-view / over-the-shoulder), eye-lines that match. Like a film.
- **Sound for feelings:** the room goes muffled + a loud heartbeat when someone looks at their crush; the heartbeat stops on the
  heartbreak; normal volume returns at the end.
- **Motion must never look robotic** (natural, human acting; the owner may act the motion on his phone).
- **Hooks:** when the owner gives hook ideas, ALWAYS say which one I picked and why, using our data (HOOK_PLAYBOOK + ANALYTICS_NOTES).
- **Length:** whatever the story needs, no padding; story Shorts ~13–20 s are fine.
- **Before anything that takes a lot of time or credits, consult the owner first.**
- Prompts never name real creators or games (IP flags). Our guy never wears the reference's shirt text/logo.
- (2026-12-16) Heartbreak/emotional endings: NO deadpan stare. Show the feeling (smile fades, looks down, one last hopeful glance)
  and end on one short emotional line ("you'll always look first… and they might never look back"). Slightly longer is fine if every beat earns it.
- (2026-12-16) Captions on character/story Shorts: small but readable, so the characters get the attention.
- (2026-12-16) Narrator voice: soft, slightly sad, Zack-D-Films-like feel (owner dislikes his own voice for narration). Never a clone of a real creator.
- (2026-12-16) Workflow to avoid re-doing: ask the owner clarifying questions + send still frames for ✓ BEFORE spending video credits.
- (2026-12-16) Classroom scenes: Zack-style simple, clean, NOT crowded (16 desks, 4×4). Crush cast seats: Jake front-left, Mia front-right, sad guy back row 2nd from left.
- (2026-12-16) Characters must ALWAYS stay in the approved 3D-render look (Mia v5 B level), never photo-real, never Pixar.
- (2026-12-16) Storyboard v2 was "still too real looking": characters should read clearly as video-game / CG characters (owner says "GTA 6 style"), like his reference screenshots. Not photo-real. Calibrate the level with a 3-level test before making a set of frames.
- (2026-12-16) Laughing classroom scenes should feel chaotic and alive: people standing, moving, turning, not neat rows of seated people.

- (2026-12-25) No beepy / synthetic sounds. Always make it clear who a character is looking at (both in one frame); no strings of random faces. Laughs must look warm: eyes shut, never staring.
- (2026-12-25) Main characters always stand out: vibrant solid clothes on them, everyone else darker and muted in a calm, darker room. Give characters who relate to each other real distance in the space.
- (2026-12-25) No dead space, above all near the end: something must happen until the last frame. Check all THREE hooks before sending a Short: picture (frame 0 is an action), spoken line, on-screen words that add something.
- 2026-12-25 No text pop-up on the ending ("SHE JUST DID" was cut): let the picture land the twist.
- (2026-12-30) Owner is open to more mature topics (gun silencer, Neuralink) and wants the AI-image Short as a yes. Don't rule a topic out just for being mature: check YouTube's rules, then let the owner decide.
- **(2026-12-30) Don't reinvent the wheel (standing rule for every video):** start from a video that already works, make it in our style, fix its weak spots, add a slight twist, and join our hook formulas to its proven hook. When showing a new idea, put one frame of the inspiration next to ours. Own words and pictures always; never commit their frames (public repo).
- **(2026-12-30) Traffic jam Short: more realistic cars, and a real background (road, trees, city, sky) instead of empty blue space.** Asked about this video; ask before changing the plain blue look of other videos.
- **(2026-12-30) Never drop our hook formulas when remixing someone's script.** Owner prefers our own hook ("You just caused a traffic jam, and you'll never know.") over one bent to fit theirs. Show the first frame with the hook on it, and the end frame when the video loops.
- **(2026-12-30) Owner wants a huge backlog of finished videos,** so there is always something to post. Plan the next script while a render runs.
- **(2026-12-30) Voice: more playful, less mature, and leave a real pause between the hook's two sentences** (about half a second). The first traffic take "sounds really bad, one continuous stream". Test a hook read before recording the whole script.
- **(2026-12-30) Use the same main object as the inspiration:** if theirs shows a phone, ours shows a phone (USB Short went from laptop to phone).
- **(2026-12-30) Narrator = ViewMax "Everygen" voice** (id `everygen`, default settings), not Liam. It runs sentences together, so always pace it with tools/pace_voice.py.
- **(2026-12-30) "Basically copy the successful channel, just add a little of our own":** follow the proven video beat by beat in our own words and pictures; add one twist, our hook and a loop. Hook style he likes: "Someone just caused a traffic jam! Yep. That was you."
- **(2026-12-30) Traffic rough_v1:** hook "Someone just caused a traffic jam / that was you" did not work once he saw it finished; Everygen does not fit that video; wants it 1.05x faster. The story itself he likes.
- 2027-01-02: narrator = **Alex** (ViewMax voice id `alex`) for all videos. One take, hook pause about 0.4 s, other dramatic pauses about 0.25 s (0.55 s was "too big of a gap").

- 2027-01-02 USB Short: hook "Same plug! One costs three dollars..." is "not good"; the pizza-goes-cold gag is "corny". Show the real effect (a stuck progress bar) instead of a joke prop.

- 2027-01-02 Wrench script v2 is "cornier than theirs", with too many whams and booms (wham, ow, pop, nope). Wants it closer to the 714K script and as enthusiastic as theirs: excited explaining, no sound words. Always show their opening frame next to ours.
