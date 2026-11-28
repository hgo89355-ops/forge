# Handoff — start here in a new chat (written 2026-11-28)

Read in this order: CLAUDE.md → PROGRESS.md → docs/OWNER_TASTE.md (owner's standing preferences) → this file.

## Where we are
- **Lock Short** finished: renders/lock-short-v21.mp4 = "yt videos/1 - lock short/Why a Burglar's Key Can't Open Your
  Door.mp4" (burglar hook, night 2D outside scenes, 3D pin explanation, explanation at 1.12×). Owner posts it himself
  (tomorrow or later) with channel/CHANNEL_SETUP_PROMPT.md "Prompt B" (upload as Unlisted, then Public).
- **Channel set up** by the owner's Claude Chrome extension (banner/avatar from channel/make_brand.cjs, description,
  keywords, upload defaults). Still open for the owner: country, phone verification (youtube.com/verify; Saudi number,
  kept failing — not needed for Shorts, needed for custom thumbnails before the long video), optional watermark.
- **Long video #1 (locks)**: research in videos/lock-long/RESEARCH.md, sources in SOURCES.md, script v2 in SCRIPT.md.
  Owner found v2 confusing (wrong timeline: Blood 1671 is before Bramah's 1784 lock; Portsmouth thieves beat ordinary
  locks, not Bramah's; too documentary). **Next: write script v3 = "You're the King" second-person story:** now (burglar
  fails) → ancient palace (bolt → wooden pins) → castle (warded lock, skeleton key, crown jewels stolen, king furious) →
  the "unpickable" shop-window lock (thief tries for years, 1851 someone opens it: complicated ≠ safe) → Yale revives
  the ancient pin idea (your door) → 3D inside → twist (door was never locked). Chronological, one theft causes each
  invention, comedy first, ≈ 4 min, open loops. Then send to owner for ✓. **Don't render until ✓.**
  Title: "The 2,700-Year-Old Trick That Keeps Burglars Out of Your House". Built so far: lib/components/ancient2d.js,
  16:9 stills in videos/lock-long/stills/, scratch Kokoro narration in videos/lock-long/audio/.
- **Open decision for the owner:** ElevenLabs free tier needs an "ElevenLabs" credit and isn't licensed for
  commercial use → either add a "Voice: ElevenLabs" line or switch narration to free Kokoro (am_fenrir).
- vidIQ credits refill 2026-11-30 → check long-form lock outliers + score titles then.
- Owner's computer isn't attached: deliver files with SendUserFile; "yt videos/" in the repo is his upload folder.
