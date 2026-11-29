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
| Words/min | 190–215 | 165–185 |
| Sentence length | ≤ 12 words | ≤ 18 words |
| New picture every | ≤ 1.5 s | ≤ 4 s |
| Longest held framing | ≤ 3 s | ≤ 8 s |
| Character on screen | ≥ 70% of runtime (in the cutaway too) | in every scene, wanting something |
| Hook answered by | 10–15 s | first chapter (≤ 60 s), with a bigger question opened |
| Length | 25–35 s | 5–6 min |
| Ending | loop, no spoken CTA | callback to the opening + silent end tag |

## Measured (filled in by the small vidIQ check, 2026-11-30)
_pending_

Sources: Inflow Network Shorts length study via [Piktochart](https://piktochart.com/blog/how-long-youtube-shorts.md);
long voice-over median via [OverseerOS](https://www.overseeros.com/blog/youtube-script-length-word-count); Zack D. Films' 31 s /
253 M Short via [Rusnok](https://danielrusnok.substack.com/p/how-a-faceless-channel-engineered); Jared Owen via
[BlenderNation](https://www.blendernation.com/2018/11/19/meet-the-artist-jared-owen/) and
[Born to Engineer](https://borntoengineer.com/?p=25383). The rest is first-hand familiarity with the channels (marked ≈).
