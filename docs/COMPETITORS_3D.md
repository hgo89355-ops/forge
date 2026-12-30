# 3D explainer Shorts — who is winning and why (research 2026-12-03)

How we found them: YouTube Data API search (free quota on our own account), Shorts (<4 min), sorted by views,
published since 2026-03-01, 10 queries ("how it works 3d animation", "how ancient machine worked", "what if for 5 seconds",
"how locks work", "what happens inside", …) + full upload lists of the closest channels. vidIQ: 5 credits (1 transcript).

## The channels that matter (young channels, our niche)
| Channel | Started | Subs | Best Shorts (views · length) | What it is |
|---|---|---|---|---|
| **Molli Kroni** (@MolliKroni3D) | 2026-10-07 | 46.5K | What If Time Stopped For 5 Seconds **16.0M** · 46 s ([T2IXHs8UKd0](https://youtube.com/shorts/T2IXHs8UKd0)); Super Speed in Real Life 8.9M · 60 s; All Mosquitoes Disappeared 4.2M; Black Hole In Your Pocket 3.7M; **How The Roman Odometer Worked 3.3M · 46 s** ([YB3WO9S5rak](https://youtube.com/shorts/YB3WO9S5rak)) | "What if X for 5 seconds" physics + a few ancient machines. 74 Shorts in 8 weeks (1–2/day). Day 1: 2.1M. |
| **Tekto Explains** | **2026-10-31** | 36.7K | How To Build a Nuclear Bunker **19.7M** · 64 s ([JicZd-R0Nr0](https://youtube.com/shorts/JicZd-R0Nr0)) — its 2nd video; Build Your Own Island 721K | 3D build-process ("How to build X"), 60–76 s, daily. |
| **The Why Side** | 2026-09-26 | 83K | Why Every Lock Ever Built Got Beaten **19.9M** · 77 s ([WcBvwH7xYCw](https://youtube.com/shorts/WcBvwH7xYCw)) | Realistic 3D machines + mini-story, conflict titles (see COMPETITORS.md). |
| **Infinite Desk** | 2026-02-01 | 499K | The Genius Way to Weld Steel With Electricity 28.4M · 79 s; The Bolt and Nut That Never Loosen 26.3M · 71 s; The Amazing Evolution of the Faucet 20.8M · 56 s; How Maglev Trains Work 11.1M | Engineering "genius invention" 3D. Started with 2-min space videos (≈40K) → switched to 1-min invention Shorts → millions. |
| **Discover Inside** | 2026-05-18 | 110K | How Does an ATM Count & Dispense Money? 40.0M · 41 s | "Inside a machine" 3D. |
| **KnowFrame** | 2025-05 | 17.8K | How an Old Sewing Machine Works 15.1M · 8 s | Tiny loop of a mechanism. |
| Zack D. Films (big, reference) | 2021 | 29.9M | How To Make A Lock Out Of A Fork 51.3M · 25 s; How Rome Flooded The Colosseum 32.8M; How Pencil Sharpeners Work 26.5M · 35 s | The original 3D "how it works" Shorts style. |
| Capybluh (big, reference) | 2015 | 4.6M | Drink vending process **134M** · 29 s; How a Coffee Machine Works 5.4M | Silent-ish 3D process loops. |

Takeaways in numbers:
- Brand-new 3D explainer channels hit 15–20M on video #2–#4 (Tekto, Molli Kroni, The Why Side). It is not "old channels only".
- Every one of them is **3D object first, no main character**. Length 40–80 s. 1–2 posts a day.
- Most videos still flop (20K–100K). The hits are the ones with a **strange/dangerous/"genius" promise in the title**.

## How they talk (narration that works)
Molli Kroni, 16M, full script (46 s, ~140 words ≈ 3 words/sec):
"If time stopped for 5 seconds for everything except you, you wouldn't see a frozen world. You wouldn't see anything,
because light would stop too… It would be completely silent too… And that's the real problem. Every air molecule would be
locked in place, so you couldn't walk through it or even breathe it in. You'd be stuck like a bug in amber… So you'd spend
your 5 seconds of unlimited power blind, deaf and stuck. And all you'd get out of it is being 5 seconds older than everyone else."
Patterns (also true for The Why Side lock Short):
1. First sentence = the title promise, said in 2–3 s, about **you**.
2. Every sentence flips the last one ("you wouldn't see a frozen world — you wouldn't see anything").
3. "And that's the real problem / But here's the catch" turn at ~30 %.
4. Calm, confident, one narrator, no character voices, no music-heavy bed.
5. Ends on a dry punchline that sums it up (good loop/replay).

## Titles that win (format to match, never copy)
"What If ___ For 5 Seconds" · "How To Build a ___" · "The Genius Way to ___" · "The ___ That Never ___" ·
"Why Every ___ Got Beaten" · "How ___ Actually Works Inside" · "How The (Ancient) ___ Worked".

## Can we make this in code? Do we need Blender?
- **Blender is 100% free (open source). There is no paid plan.** It installs and runs in our cloud machine
  (tested: Blender 5.0.1 as a Python module, scripts build the scene — still "animation in code").
- But our machine has no graphics card: one realistic Cycles frame at 1080×1920 took **46 s** → a 70 s Short = ~29 hours.
  Too slow for daily Shorts here. On a home PC with a gaming graphics card the same frame takes ~1–3 s.
- Three.js (what we use) renders the same kind of clean studio look (metal, brass, wood, soft shadows) in ~0.3–1 s a frame.
  These channels' look (clean, bright, simple shapes, smooth camera) is reachable in Three.js. Fluids/explosions/cloth are
  the only things that really need Blender.
- Verdict: keep Three.js for everything now; Blender only later, if the owner wants to render on his own PC.

## Recommendation
1. Yes — switch Shorts to the **3D-object-first explainer**: 45–75 s, realistic 3D machine is the star, second-person
   calm narration with a twist every sentence, strange/genius/conflict titles.
2. Otto stops being the star of Shorts. He becomes our twist: a 2–3 s cameo (the sneaky guy who tries the wrong way /
   the punchline at the end). Nobody else in this niche has a recurring character — that is our edge for subscribers.
3. Two series: (a) "How the ___ really works / why every ___ got beaten" (machines, our niche — Why Side, Infinite Desk,
   Tekto, Molli's Roman Odometer prove it); (b) "What if ___ for 5 seconds" physics (Molli Kroni; fits the portal idea).
4. Keep 1 post a day for now (they do 1–2; we are not a bot as long as each video is ours and different).

## SelfBuilt (@selfbuilt3d, UC6uZFB-vbonitahQiAMplKA): closest match to us above 100K (found 2026-12-30, vidIQ, 10 credits)
- 215K to 217K subscribers, 145M views, 89 videos counted, +56% subscribers in 30 days. Says it builds everything itself in Blender (our tool). About 2 Shorts a day, 60 to 73 s.
- Most viewed, last 3 months: Why do people build stone circles in the ocean? 33.4M (IMxztbEh8dk) · Why would you build 80 backyards on top of a parking garage? 18.7M (rhoXNNBKquc) · How to make your lawn mole-proof 13.9M (mETochPqDTk) · How to build a fish pond 8.1M (txyIINLQ3_M) · Why do highway interchanges look like a cloverleaf? 5.4M (QRgy6dknq40).
- Titles: 13 of the top 20 are a question starting with Why. Strange real thing + "why would anyone do this?".
- To study before our next scripts: the first line and the ending of the top 3 (not read yet).

## In Plain Motion (UC3irRpRKGqQxDZggyQkosFA), 27.2K subscribers (found 2026-12-30)
- "Your Stapler Hides A Steel Guillotine" 3.8M views in two weeks, 31 s, realistic 3D. Opens on danger to YOU, then the inside, then a hidden feature. Model for our stapler Short.
- Also seen: ReelsByMotion (5K subs) "How A Battery-Free Watch Works Inside" 1.9M, "How An Escalator Actually Works Inside" 508K in 2 days. Possible next topics.
