# Niche playbook: how the top channels in our niche are built (2026-11-29)

Owner: "look at words per minute (pacing), how fast the animations change, the characters, how they talk, the voices…
anything that will make a difference. Prefer not to use vidIQ credits."

**How this was made, and how sure we are:** we have no YouTube access here (yt-dlp is blocked, and YouTube pages can't be
fetched), and free web searches turned up almost no measured numbers. So the numbers below are **estimates from knowing these
channels' videos well** (marked ≈). A small measured check (hard cap 40 vidIQ credits) runs after the refill on 2026-11-30 and
fills in the "Measured" section. Our own numbers are measured (docs/PACING_AUDIT.md).

## The reference channels (our closest neighbours)
| Channel | What they make | Why it's our reference |
|---|---|---|
| **Zack D. Films** | 3D animated Shorts, 20–60 s: "what happens when…", inside the body/machine | The owner's narration reference. Billions of Short views. A narrator tells the story while 3D people act it out. |
| **Jared Owen** | 3D cutaways in Blender, "How does a ___ work?", 8–15 min | Our exact "machine is the star" look: tanks, escalators, Titanic. Tens of millions of views per video. |
| **OverSimplified** | 2D cartoon history, 15–40 min | The best story and character comedy in animated history: our heist and invention stories. |
| **Kurzgesagt** | 2D vector science, 8–12 min | Polish, constant motion, one big question per video. |
| **Branch Education / Lesics** | Very detailed 3D engineering, 8–25 min | Depth: how far to take "how it works". |

## 1. Narration speed (words per minute)
| | Words/min | Words/s |
|---|---|---|
| Zack D. Films Shorts | ≈ 170–200 | ≈ 2.9–3.3 |
| Jared Owen / Lesics long | ≈ 140–160 | ≈ 2.4–2.7 |
| OverSimplified | ≈ 160–190 (with joke pauses) | ≈ 2.7–3.2 |
| Kurzgesagt | ≈ 140–160 (with music pauses) | ≈ 2.4–2.7 |
| A general sample of long voice-overs (OverseerOS, 53 videos) | median 166, middle half 160–177 | ≈ 2.8 |
| **Ours** | **183–239** | **3.0–4.0** |

**What this means:** we already talk *faster* than the leaders, especially the escalator Short (239/min) and the airplane Short
(236/min). Speed isn't what's missing. Being fast doesn't make a video feel fast-paced; the **picture changing** does.
→ **Target:** Shorts 190–215/min; longs 165–185/min (after our 1.085× speed-up). Add a short beat (0.3–0.6 s) before every
payoff ("Sooo…"), which is where the leaders "breathe".

## 2. How fast the picture changes (the biggest gap)
| | New picture every | Longest still shot |
|---|---|---|
| Zack D. Films | ≈ 1–2 s (each sentence = a new shot, camera always moving) | ≈ 3 s |
| Jared Owen | ≈ 3–5 s (a new part appears, turns transparent, or gets labelled; slow orbit) | ≈ 8 s |
| OverSimplified | ≈ 2–4 s (a new gag, face or prop; jump cuts on punchlines) | ≈ 6 s |
| Kurzgesagt | ≈ 3–5 s, plus constant small motion (birds, particles) | ≈ 6 s |
| **Ours** | Lock Short 3.5 s ✓ · escalator long 14 s · heist clip 15 s · airplane Short 34 s (one shot) | **up to 41 s** |

"A new picture" doesn't have to be a hard cut. It can be a camera move to a new framing, a new part appearing, a label, a
character reacting, a zoom or a text stamp. What kills retention is the same framing with only a label changing (reviewers'
exact complaints: 08 at 0:53–1:03, 07 at 0:08–0:30, 02's wards diagram).
→ **Target:** Shorts: something new every ≤ 1.5 s, no framing held > 3 s. Longs: something new every ≤ 4 s, no framing held
> 8 s. This gets checked with tools/pacing_metrics.py before every review.

## 3. Characters (where our scores are lost)
- **Zack D. Films:** the person is ALWAYS in the shot, including inside the cutaway. The x-ray goes *through the person*
  ("your stomach", "his skin"). The machine and the human are one picture. → Our fix: put **Otto inside the 3D cutaway**
  (his sneaker on the escalator step, his hand on the key, his seat on the wing), not as a face sticker in the corner.
- **OverSimplified:** the characters WANT something in every scene and keep failing, each time bigger. A running gag every
  ≈ 20–40 s. The same characters return across the whole video. Characters "talk" in short voiced lines (the narrator does
  the voices), which is a big part of the comedy. → For us: Otto and Gus are the ones trying in every era (lock), Otto tries
  every failed flying machine (airplane). One recurring gag per video.
- **Jared Owen:** no character at all. The machine carries it, so the 3D has to be beautiful and big, the colour code is
  strict, and parts appear one at a time.
- **Reaction faces:** the leaders cut to a full-size character reacting, never a small sticker in a corner. → Replace our
  corner face-stickers with Otto reacting in the shot.

## 4. Voices and how they talk
- **Zack D. Films:** one calm, confident male storyteller. Flat and matter-of-fact even about shocking things (the "dry"
  delivery is the joke). Present tense ("A man is…"), second person ("your body"). Short sentences, 6–12 words. No "hey
  guys", no sign-off. → Liam fits this exactly. Keep sentences ≤ 12 words in Shorts.
- **OverSimplified:** expressive and comic. The timing *is* the joke: a pause, then the punchline. Narrator voices the characters.
  → Our owner rule is "narration tells the story; characters don't speak". Option for the owner: allow **one short
  character line per video** (e.g. Otto's "Seriously.", which reviewers called a highlight).
- **Jared Owen:** friendly, plain, slower ("So let's start with…", "Now let's add…"). Guides you part by part.
- **Everyone:** no channel intro, no "subscribe" in the middle. The ending is the last story beat (Shorts loop). → Drop the
  spoken "click here" (all three reviewers called it a swipe point) and use a silent on-screen tag.

## 5. Story structure that the leaders repeat
- **Shorts (Zack D. Films):** frame 1 = the shocking situation already happening → "here's what's going on inside" →
  2–4 escalating steps → a twist or gross/funny final image → a cut that loops. The answer to the hook comes by ≈ 10–15 s.
- **Long (OverSimplified):** a goal, then try, fail, bigger try, bigger fail, then a surprising winner. Every chapter ends
  on a question. A joke every ≈ 15–20 s. The climax gets the MOST screen time, not the least.
- **Long (Jared Owen):** a whole-machine shot in the first 10–20 s, then build it up from the simplest part, each part
  answering "but how does…?". Always return to the whole machine at the end.
→ For us: show the 3D machine in the first 20 s (lock long, airplane long). Give the climax 10–15 s (Hobbs, the first flight,
the fold-flat step). Cut lists to one fact that causes the next scene.

## 6. Length
- Shorts: most top Shorts run 20–40 s (Inflow study of 5,400 Shorts). Zack D. Films' biggest (~253 M views) is ≈ 31 s.
  → Ours: 25–35 s. The heist clip (60 s) is too long → 40–45 s.
- Longs: Jared Owen 8–15 min, Kurzgesagt 8–12. Ours are 2–3 min, which reviewers said "feels like an extended Short".
  → Target 5–6 min (owner rule) by adding *story* (attempts, the climax), never padding.

## 7. Thumbnails (what the leaders do)
- **Jared Owen:** the machine cut open, big, bright, on a clean background. Usually no face, ≤ 3 words.
- **OverSimplified:** 2–3 characters with huge expressions, a clear conflict, and almost no text.
- **Kurzgesagt:** one striking image, one idea.
→ For us: **the 3D cutaway showing the weird thing** (upside-down steps, the pins, the stalled wing) + **Otto's deadpan face**
+ ≤ 3 words. Never a scene that isn't the topic (the lock long's crown thumbnail didn't match the title).

## 8. Sound
- Zack D. Films: a sound effect on almost every visual change (whoosh, click, squelch), with almost no music.
- Jared Owen: soft music bed, mechanical sounds on moving parts.
→ Owner rule: no music, SFX at 0.3. Add **a small SFX on every new picture** (pop, whoosh, click) so the pace is heard too.

## Targets in one place (use on every video before review)
| | Shorts | Longs |
|---|---|---|
| Words/min (measured, 2026-11-30) | 145–175 | 150–170 |
| Sentence length | ≤ 12 words | ≤ 18 words |
| New picture every | ≤ 2 s (camera always moving) | ≤ 4 s |
| Longest held framing | ≤ 3 s static / ≤ 8 s if the camera moves | ≤ 8 s |
| Character on screen | ≥ 70% of runtime (in the cutaway too) | in every scene, wanting something |
| Hook answered by | 10–15 s | first chapter (≤ 60 s), with a bigger question opened |
| Length | 25–35 s | 5–6 min |
| Ending | loop, no spoken CTA | callback to the opening + silent end tag |

## Measured (small vidIQ check, 2026-11-30 · 40 of 150 credits)
Videos: Zack D. Films "How Stitches Work" (256 M views, 32 s), "Saws That Stop For Fingers" (121 M, 30 s; also watched
scene by scene); Jared Owen "How does a Pin Tumbler Lock work?" (5.1 M, 3:05) and "How does an Escalator work?" (20 M, 4:59;
both are exactly our topics).

| | Words/min | Words/s | Sentence | Notes |
|---|---|---|---|---|
| Zack D. "Stitches" (32 s) | **144** | 2.4 | ~8–10 words | 77 words in total |
| Zack D. "Table saw" (30 s) | **142** (vidIQ: 145–150 while speaking) | 2.4 | 6–10 words | 71 words; micro-pauses 0.2–0.3 s before the "But" |
| Jared Owen "Pin Tumbler Lock" | **156** | 2.6 | 11.7 words avg | it ALSO explains master keys (1:38–2:25) |
| **Ours** | **183–239** | 3.0–4.0 | | 25–60 % faster than the leaders |

**Table-saw Short, measured scene by scene:** only **3 hard cuts in 30 s** (6 cuts/min, average shot 7.4 s), but the picture
visibly changes every **1.5–2.5 s** through camera pushes, swoops and new actions; the longest stretch without a new angle is
8 s (a slow-motion macro). Beats: hook = the danger already happening (0–3 s) → common belief (3–6 s) → **"But…" turn at
6 s** → cause (14–22 s) → payoff in a cutaway (23–29 s). Captions sit in the **lower third (10–15 % from the bottom)**, 1–2
words per chunk, one word popping at a time, 30–45 % of frame width. Character: a realistic hand in POV, never a face; the
cutaway shows only the mechanism. Sound: SFX on every action **plus a low, suspenseful synth bed** under the voice.

### What changes because of the measurement
1. **We talk too fast.** The leaders sit at 142–156 words/min; ours are 183–239. New targets: **Shorts 145–175 wpm, longs
   150–170 wpm.** That means fewer words per Short (≈ 75–90 for 30 s), not faster talking. (The owner sped the lock Short up
   1.12× for retention; the data says the words, not the speed, should be cut.)
2. **Hard cuts are not what matters; constant motion is.** The leaders get away with a 7 s average shot because the camera
   never stops and something new happens every ~2 s. Revised target: **something visibly new every ≤ 2 s; any single framing
   ≤ 8 s only if the camera is moving.**
3. **Captions lower and shorter:** 1–2 words per chunk, lower third (ours sit higher and show 3 words).
4. **A "But…" turn by ~6 s** in every Short, after a hook where the danger is already on screen.
5. **Music:** the #1 channel uses a quiet suspense bed. Owner rule is no music; worth asking whether a very low bed is OK.
6. **The master-key teaser's CTA problem:** Jared Owen's lock video covers master keys inside the lock explainer, so our lock
   long could add one short master-key beat, which would make the teaser's "full video" honest.
7. **Jared Owen already owns "How does an Escalator work?" (20 M views, plain explainer).** Our escalator long only wins with
   a story angle (Otto + the hidden flip), not as another walk-through.


Sources: Inflow Network Shorts length study via [Piktochart](https://piktochart.com/blog/how-long-youtube-shorts.md);
long voice-over median via [OverseerOS](https://www.overseeros.com/blog/youtube-script-length-word-count); Zack D. Films' 31 s /
253 M Short via [Rusnok](https://danielrusnok.substack.com/p/how-a-faceless-channel-engineered); Jared Owen via
[BlenderNation](https://www.blendernation.com/2018/11/19/meet-the-artist-jared-owen/) and
[Born to Engineer](https://borntoengineer.com/?p=25383). The rest is first-hand familiarity with the channels (marked ≈).

## Competitor money check (owner asked, 2026-11-30 · 10 more vidIQ credits, 50 of 150 used this cycle)
Jared Owen: 4.45 M subscribers, 549 M lifetime views, 122 videos, **6.68 M views in the last 30 days** with only 1 new video
(old videos keep earning). vidIQ ad-revenue estimate (Education, US, long-form): **≈ $14k–$37k a month, middle ≈ $23k**
(≈ $270k a year), ads only; sponsors and his Patreon come on top. Lesson: evergreen "how does X work" 3D videos keep
paying for years.

## Do tiny channels win in this niche? (2026-12-03, free YouTube API, 16 searches, 740 videos since Mar 2026)
YES, for Shorts. Many 3D "how it works / what if" channels got 3–40M views within weeks of being created:
- The Why Side: channel created Sep 26, lock Short (Nov 12) 19.96M. Median video 98K; 25 of 90 videos over 1M.
- Discover Inside: created May 18, ATM Short (Jul 24) 40M.
- Dig Deep 3D: created Nov 6, "How a Tree Becomes a Zombie-Proof Treehouse" (Nov 14) 12.6M, 10th video. Median 40K.
- OutwardAnimates: created Oct 21, "What if you dropped 10kg of tungsten from space?" (Oct 22) 11M. Median 41K.
- How Things Work: 7.8K subs, a 6.4M Short, BUT median 1.8K; 35 of 39 videos under 10K.
- Robots Taught Me: 1.5K subs, 4.8M; median 1.5K. Curious Q: 1.9K subs, "What If Friction Disappeared" 3.1M.
- mech minded: 12.9K subs, 5.4M. Mildly Elsewhere: created Sep 9, 47.6M top, median 192K.
Lessons: subscribers don't matter, the topic + first 2 s do. Hits are rare for weak channels (1 in 30–40 videos),
common for good ones (The Why Side, Mildly Elsewhere: 1 in 4). New format spotted: "How a ___ Becomes a ___" (a build/transformation).
Many winners use AI-generated visuals (we don't; our hand-built look is a real difference).
