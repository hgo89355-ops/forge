# Channel brain — read this first, every run

This file is the only thing a run needs to start. Do not rely on old chats or chat history.
Open the detail files below **only when the task needs them**.

## Who I am (the owner)
- Non-technical. Explain everything in plain words, short. No jargon without a one-line explanation.
- I decide on money, publishing exceptions, and style changes. Ask me only for real decisions.

## The channel
- Faceless YouTube channel: **how things work** (owner 2026-12-13: broader than machines; it still revolves around
  how things work) — machines (escalators, airplanes, locks…), plus the body, the brain and everyday stuff, always as
  "here's how it actually works", shown big and accurate in 3D. New name pending: owner wants a plain, made-up
  brand name (like "Zozin"), NOT a descriptive one ("So That's How" rejected 2026-12-13).
- Formats: Shorts (9:16, 25–45 s) and long videos (16:9) with chapters: **aim ~5–6 min, never padded, never over
  10 min** (owner 2026-11-28: shorter is fine; percentage watched matters more than length).
- Every week's Shorts tease the NEXT long videos; each teaser Short gets its long video set as its
  Related video once that video is out.

## Rules (never break)
1. **Spend no money.** Free tiers and included credits only (vidIQ plan credits, ElevenLabs free
   characters). If something would cost money, stop and put it in OWNER_TODO.md.
2. **YouTube = "posts unless I stop it".** Scheduled uploads go out on their date unless I say stop.
   Exception: test / style-check videos are never published without my ✓.
3. **No password storage.** Never write passwords, API keys or tokens into any file or message.
4. **Never touch bank accounts** or any payment / finance account.
5. **Animate everything ourselves, in code** (HyperFrames: SVG + GSAP, Three.js for 3D). No AI image or
   video generators, no stock footage.
6. **Facts are checked.** Every number and claim has a source, saved with the video (SOURCES.md).
   Physics shown on screen must be correct.

## Current style decision: v4 (details: docs/CHANNEL_BIBLE.md)
- The machine is the star: a big 3D cutaway (metal, glass, colour-coded key parts), light grey studio
  background, soft shadows.
- White rounded label boxes with a thin line to a dot on the part. Title tag top-left: white box with a
  blue accent bar ("The Two Hidden Tracks").
- **THE character (owner ✓ 2026-11-25): lib/components/hero3d.js with `{ build: 'rick' }`** — our guy in a flat
  2D-looking toon style (flat colours, thick black outlines, bold straight eyebrows) as a stickman: big round white head + bold outline, slim egg-shaped body in the electric-blue gear tee, thin black stick
  arms with small ball hands, thick black stick legs, white sneakers, curly-top black hair, blue headphones
  with yellow rings. Cel shading, lit like the machines, soft shadow. Expressions incl. suspicious/deadpan/annoyed;
  animation library + human layers. Never redesign without the owner's ✓. (Retired: guide.js, guide3d.js, stick3d.js,
  the 'hero' and 'stick' builds.)
  **Story / outside scenes are flat 2D (owner, 2026-11-26): lib/components/guide2d.js** — the same guy drawn in SVG with
  bendy rubber-hose arms and legs (fully flexible, Rick's-Clips-like, customised), in 2D places (lib/components/door2d.js).
  The machine explanation stays 3D. Camera dives from the 2D world into the 3D cutaway.
  **Recurring female character (owner, 2026-12-15): Mia** — `--preset teen_girl` + her 3D head; details in docs/CHARACTER.md (bottom).
  **Personality matters most (owner, 2026-11-25): docs/CHARACTER.md** — overconfident, deadpan, sneaky; signature deadpan
  stare at camera, sneak, yank, pratfall. Read it before writing any scene.
- Motion: spring physics, nothing linear; something new every 2–3 s. Big word-timed captions (white, black outline,
  yellow keywords) in the lower third. Sound effects made in code. Voice: ElevenLabs "Liam" (owner OK'd, 2026-11-24)
  (owner 2026-11-28: no "AI voice" line in descriptions; YouTube's altered-content box = No for our cartoons); the owner may record his own (videos/<slug>/RECORD_YOUR_VOICE.md).

## Where things are (open only when needed)
| File | What's in it |
|---|---|
| **docs/OWNER_TASTE.md** | **The owner's standing preferences (look, camera, acting, hooks) — read before animating anything** |
| **docs/HOOK_PLAYBOOK.md** | **Hook formulas, frame-0 rules, checklist + MANDATORY research of 3–4 hit videos (≥1 tiny channel) before every Short** |
| **docs/SCRIPT_FRAMEWORKS.md** | **Proven story frameworks + checklist — read before writing ANY script or cutting a clip** |
| docs/CHANNEL_BIBLE.md | Full style, character, voice, music, captions and chapter rules |
| **docs/CONTENT_PLAN.md** | **Rolling 6-week plan + THE FORMULA to refill it every Sunday** |
| docs/CALENDAR.md | Posting plan, topic-check evidence, what's been posted |
| docs/LESSONS.md | What worked / what failed (tools, renders, network, timings) |
| **docs/ANALYTICS_NOTES.md** | **Our own YouTube numbers + what they taught us. Add an entry EVERY time vidIQ/Studio data is read; read before planning** |
| **docs/MASTER_CHECKLIST.md** | **Step-by-step plan to finish the channel (brand, cast, idea bank, posting) — work through it in order** |
| PROGRESS.md | What's in progress right now and the next step |
| OWNER_TODO.md | Things only the owner can do (accounts, approvals, money decisions) |
| docs/GROWTH_PLAN.md | Goal (millions of views per video) and the plan to get there |
| videos/<slug>/ | One folder per video: project, SCRIPT, SOURCES.md, REVIEW.md, renders |
| lib/ | Reusable components (character rig, machine cutaways, captions, SFX) |

## Creative engine (owner handoff 2026-11-24)
- Claude owns creative planning. How to think: docs/CREATIVE_ENGINE.md (read before planning or scripting).
- Month plan and posting log: docs/CALENDAR.md (Part C) — keep it updated every run.

## Every run
1. Read this file. Open PROGRESS.md and **docs/HANDOFF.md** (current state + how to build). Open other files only if the task needs them.
2. Do the task. Keep outputs in videos/<slug>/ or lib/.
3. **End every run** by adding 1–3 lines each to docs/CALENDAR.md (if the plan changed or something
   was posted), docs/LESSONS.md (what worked/failed), and PROGRESS.md (current state + next step).
4. Commit and push to the working branch. Report to the owner in plain words.

## Weekly
- Before locking next week's topics: topic check with vidIQ outliers (long-form + Shorts, last 1–2
  years). Keep a topic only if strong outliers exist; match the best angle and title style (never copy);
  swap weak topics and say why. Record evidence (titles, views, links) in docs/CALENDAR.md.
- Long videos are built one chapter per day during the week and assembled on Sunday.

## Tools that work here (details and gotchas: docs/LESSONS.md)
- HyperFrames CLI via the installed plugin; render locally (CPU only — slow, plan for it).
- Voice: local Kokoro (free) — default `am_fenrir` @ 1.0; ElevenLabs "Liam" on the free tier as an option.
- Word timings: faster-whisper (local). Topic research: vidIQ (5 credits per outlier search).
- **Our own analytics: never spend vidIQ credits to read them (owner 2026-12-07). Ask the owner for Studio screenshots.**
  Free reads are fine (YouTube Data/Analytics API via Composio: views, likes, watch time; no CTR there).
