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
- **Expressions**: small, mature eyes; narrowed lids for effort; small mouths. Avoid star eyes, bug eyes, huge grins.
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
- **Characters can talk** (short in-character lines: "Oh, this is too easy." / "I command you to fix it!") — not only narration.
- **Pauses matter.** Each phrase gets its own beat: "200 guineas… a small fortune… to anyone who could pick it." /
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
