# The Video System: how every video gets made (v0, 2026-12-03)

**Status:** v0 is built from the research we already have: COMPETITORS_3D.md, COMPETITORS.md, the Why Side and
Molli Kroni transcripts, and the YouTube numbers pulled 2026-12-03. It gets finalized (v1) after the Chrome-extension
report comes back (docs/CHROME_RESEARCH_PROMPT.md).
**Rule:** every Short and every long video goes through the 6 steps below. No step gets skipped.

The idea in one line: **write like Molli Kroni / The Why Side, look like Infinite Desk / Discover Inside / Jared Owen,
and add the one thing none of them have: our guy.**

---

## Who we borrow from (and what)
| We take… | …from | Proof (views, pulled 2026-12-03) |
|---|---|---|
| Script voice: "you" framing, every sentence flips the last one, dry punchline ending | Molli Kroni | Time Stopped 16M (46 s); 74 Shorts in 8 weeks |
| Story structure: an enemy vs a machine, beaten again and again, then the winner | The Why Side | Lock 19.9M, particle accelerator 20.3M, boats 17.3M |
| Visual look: one realistic 3D machine, cut open, close camera, clean background | Infinite Desk, Discover Inside | Weld 28.4M, bolt 26.3M; ATM 40M |
| Title shapes: "The Genius Way to…", "The ___ That Never ___", "How To Build a ___" | Infinite Desk, Tekto | Bunker 19.7M (its 2nd video) |
| Long-form spine: whole machine → take it apart layer by layer → chapters | Jared Owen, Animagraffs | Tank 65M (10 min), Car engine 19.8M (8 min) |
| Long-form story: a real event/history that drives the explanation | Deconstructed, Blue Paw Print | Colosseum 9.9M, King Tiger 15M |
| Our edge: a recurring character (cameo, the punchline) | us; nobody else in the niche has one | turns one-off viewers into subscribers |

What hits vs flops have in common (same channels, same look, 100× fewer views):
- Flops have a **soft topic**: "What If A Stranger Online Paid You" got 12K, "How to Build a River" 75K, "What If the
  Internet Disappeared" 171. Hits are **physical, dangerous or "genius"**: bunker, weld, lock, bullet, ATM.
- **The look is never the difference.** The topic and the first 2 seconds are. So the topic gate (step 1) matters most.

---

## Step 1: Topic gate (score it before building anything)
Score 0–2 on each line. **Build only at 7+ out of 10.**
| Test | 0 | 1 | 2 |
|---|---|---|---|
| Everyday or danger? | abstract | interesting object | you touch it daily OR it can kill/rob you |
| Hidden secret? | known | a little surprising | "wait, it does WHAT?" |
| Outlier proof | none | 1 video >1M | 2+ videos >1M in the last 1–2 years |
| Conflict | none | a problem | an enemy (thief, fire, gravity, the sea) beats it again and again |
| Can we model it in Three.js in a day? | no (fluids/fire heavy) | hard | yes, rigid parts that move |

## Step 2: Script (Shorts, 45–75 s, ~2.8–3.2 words per second)
| Time | Beat | What it does (psychology in plain words) |
|---|---|---|
| 0–3 s | **Hook = title promise about YOU + a number** ("Your front door lock is a 2,700-year-old trick.") | People stop for things about *themselves* and for exact numbers. Must be said in ≤3 s. |
| 3–10 s | **The enemy shows up** (thief, accident, nature) | Danger grabs attention faster than anything (our brains are wired to notice threats). |
| 10–40 s | **Attempt → beaten → better attempt → beaten** (2–3 rounds), each round opened with "But…" | "But / so" chains, not "and then". Every "but" opens a new question, so leaving feels like missing the answer. |
| ~60% | **The turn**: "And that's the real problem" / "Then one man…" | Re-hook at the point where viewers usually drop. |
| last 15 s | **The winner + how it really works (the x-ray moment)** | The payoff we promised. Show, don't tell: the cutaway does the explaining. |
| last 2 s | **Dry punchline that loops to the first line** | Ending mid-thought → people replay, and replays count as more watch time. |

Writing rules: short sentences (≤12 words). Every sentence = a new picture. No "in this video". No warm-up. Exact numbers
("2,700 years", "60 years", "200 guineas"). Sources for every fact (SOURCES.md).

## Step 3: Visual playbook (what the screen does)
- **The machine fills 60–70% of the frame.** Close camera, always moving slowly (push-in, orbit). Never static.
- **New picture every 2–3 s**: cut, x-ray reveal, part lights up, or the camera flies inside.
- **The cutaway IS the explanation**: ghost the outer shell, color the key part (yellow/blue), slow it down at the moment
  it works.
- Light grey studio background, soft shadow, real materials (brass, steel, wood). Grown-up, not cartoonish.
- Labels: max 2 on screen, 1–3 words each. Captions: big, ≤3 words, yellow keyword.
- **Our guy: a 1–3 s cameo** (the sneaky thief trying the wrong way / the punchline). He is the twist, not the star.
- First frame = action already happening (no logo, no title card, no fade in).

## Step 4: Sound
- One calm narrator (Liam / Kokoro), talking part 1.05–1.12× speed, the hook at normal speed.
- Sound effects made in code on every action (click, thud, scrape, whoosh). No silly music. A light low bed at most.

## Step 5: Title + upload
- Title = the hook in 4–8 words, one of the proven shapes: "Why Every ___ Got Beaten", "The Genius Way to ___",
  "The ___ That Never ___", "How The (Ancient) ___ Worked", "How To Build a ___". Never copy a title word for word.
- Shorts: Related video → the long video on the same machine.
- One public post per day. Write the view guess in ANALYTICS_NOTES.md before it goes out.

## Step 6: Data loop (after posting)
- 48 h and 7 days: read "stayed to watch" + "% viewed" + the retention curve. Write them in ANALYTICS_NOTES.md.
- Change ONE thing at a time (hook OR topic type OR length), so we know what worked.
- Swipe-away above 40% → fix the first 2 s. Curve drops in the middle → cut that beat. % viewed above 90% but few views →
  the topic/title is the problem, not the video.

---

## Long videos (5–6 min, never over 10)
Spine: Jared Owen / Animagraffs (take the machine apart) + Deconstructed (a real story drives it) + our guy.
| Time | Beat |
|---|---|
| 0–20 s | Cold open: the most dramatic moment of the story + the full machine on screen + the big question. |
| 20–40 s | Promise: "By the end you'll know exactly why ___." Then straight in, no intro. |
| Chapters of ~60 s | Each chapter = one layer/part, built as a mini Short: problem → attempt → reveal. Ends on an open question that the next chapter answers. |
| Every 45–60 s | Re-hook: a new danger, a "but", or our guy's cameo. |
| Last 30 s | The full machine working all at once (the "now you see it all" shot) + a dry closing line + the next video. |

## What gets finalized after the Chrome report (v1)
- The 10 most common hit phrases → a phrase bank for hooks and "but" turns.
- Real words per second and cuts in the first 10 s of the hits → exact pacing targets.
- Which channel's visuals rank best → the shot list template we copy in Three.js.
- The long-form opening that keeps people past minute 1.
