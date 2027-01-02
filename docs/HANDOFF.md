# START HERE (2027-01-02), newest state. Traffic Short and USB Short: both finished in full quality, the owner uploads; see PROGRESS.md top entry for what is next; Alex (ViewMax id alex) is the voice for all videos. Everything below the line is older history.
Read: CLAUDE.md, this section, docs/OWNER_TASTE.md, docs/HOOK_PLAYBOOK.md, the last entries of docs/ANALYTICS_NOTES.md and docs/LESSONS.md.
- **Owner decisions:** back to "how things work"; crush Short (Vmz5Ei3_kcU) parked; the OWNER uploads by hand, never upload through a tool; don't spend ViewMax credits to watch videos; ask before any long job; no money.
- **Job 1 (owner said go, 2026-12-30):** videos/traffic-jam-short/ ("You Just Caused a Traffic Jam"). Read its RESEARCH, SCRIPT, SOURCES. Script v2 is based on the 11.4M hit; stills *_v2 are the current look, waiting for the owner's OK. No people. Then voice, then animate. Cars and roads are our own code: scene/car.py, scene/stills.py (Blender 5.0.1 in a Python 3.11 venv; about 15 s per small picture).
- **Stick-to-lock Short: on hold.** It was Claude's idea, not the owner's, with weaker proof (RESEARCH.md of the traffic Short). videos/stick-lock-short/scene/hand.py is a finished realistic hand to reuse.
- **Mature themes are OK with the owner** (crashes, disasters, the body) when we explain something and there is no gore.
- **Elevator Short PARKED** (owner 2026-12-30: "falling up" just looks like going up. Right.).
- **Saved Shorts: DONE,** 24 rows in docs/SAVED_SHORTS_TABLE.md. Next ideas from it: USB-C cable, impact wrench, Neuralink, real or AI photo.
- **Watching videos:** the watch-video skill works free on files sent in the chat. YouTube links: captions and small preview frames work for some videos (yt-dlp, i.ytimg.com); the video itself is blocked (*.googlevideo.com not allowed, and YouTube sometimes asks for a bot check, don't try to get around that).
- **Still open:** rebrand (3 profile pictures + banner), "not made for kids" to be set on the crush Short, ElevenLabs free voice has no commercial licence (sort out before ads).

---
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

## UPDATE (owner, 2026-11-28, last message) — overrides the "You're the King" idea above
- **Every idea must be validated by research on successful similar videos before proposing it.** On 2026-11-30
  (vidIQ refill): find the top long-form outliers for history-of-locks / crown-jewels heist / how-locks-work, pull 2–3
  transcripts (vidiq_video_transcript; or ViewMax analyze_video on the URLs), note their hook, pacing, open loops,
  title + thumbnail patterns, then write script v3 to match (never copy).
- **Owner's story (chronological):** fast, engaging hook — a thief walks into the Tower's jewel room, takes the crown
  jewels and runs (Colonel Blood, 1671) → this kept happening everywhere, nobody felt safe (needs a source on 18th/19th-c.
  British burglary) → a man came along and invented a better lock (Joseph Bramah 1784, shop-window challenge, unpicked ~60
  years; then Chubb's detector lock after the 1817 Portsmouth burglary) → 1851 Hobbs opens both → Yale's pin lock wins,
  your door → explain with a simple model (the 3D rig) → payoff. Fast-paced, not documentary, ≈ 4 min.

## UPDATE 2 (owner's final direction) — BUILD videos/lock-long/SCRIPT_v3.md
Owner said: make the video now, in this scene order. Check the 2–3 facts flagged in it, record the voice (Liam or
Kokoro — owner still to decide; default Kokoro if no answer), build the new 2D scenes (palace night + guards, king +
chamber, buddy character, country montage, Bramah's workshop + shop window, 1851 hall), reuse ancient2d/door2d/3D rig,
16:9, captions, then render and send. Owner's earlier rule still applies: send one still of new scenes before long renders.

## HOW TO BUILD (technical, so a new chat can continue without this conversation)
- **Branch:** claude/channel-brain. Commit + push after each step (CLAUDE.md "Every run").
- **Owner style rules:** docs/OWNER_TASTE.md (low/close camera, night moody lighting, mature faces, real effort,
  sneaking low, fast-paced, ideas validated by research, no "AI voice"/"animated in code" in descriptions,
  explanations sped up ~1.12×, one still frame for ✓ before long renders, splice-render only changed parts).
  Personality: docs/CHARACTER.md. Tool gotchas: docs/LESSONS.md (read it).
- **2D character:** lib/components/guide2d.js → `Guide2D.draw(pose)` (rubber-hose limbs; pose fields documented at the
  top; `reach()`/`handPos()` for grabbing; expressions incl. suspicious, worried, surprised, determined, annoyed,
  effort, maxEffort, deadpan, confident). Make the **buddy** as the same rig with different hair/colours (add an option).
- **2D sets:** lib/components/door2d.js (night porch, oblique projection P3, night lighting mask, `render(name, t,
  {S, A, DUR, W, H, cam})` — W/H allow 16:9), lib/components/ancient2d.js (palace door + wooden pin lock).
  New sets go in lib/components/ as pure functions → SVG strings in the same style (thick #121317 outlines, night
  palette, warm practical lights).
- **3D pin model:** videos/lock-short/assets/film7.js + assets/components/lock-cutaway.js (Three.js r158, physically
  correct pins; renders inside HyperFrames). Reuse for the "how it works" section (16:9 camera).
- **Short pipeline (reference):** videos/lock-short/ — build_v7.py (transcript + voice → captions/film compositions),
  sfx_v13.py (code-made SFX; Door2D.events → D2EV json), HyperFrames render:
  `node /root/.claude/plugins/cache/hyperframes/hyperframes/0.9.65/skills/hyperframes/scripts/plugin-cli.mjs render --start S --end E -o out.mp4`
  (one root composition per project; render only changed spans; splice with `python3 lib/render/splice.py base.mp4
  out.mp4 FRAME:seg.mp4`; mix audio with ffmpeg amix; speed a span with setpts/atempo). Long video: make a new
  HyperFrames project in videos/lock-long/ (1920×1080) following the same pattern.
- **Voice:** owner still to choose: ElevenLabs "Liam" (voice_id TX3LPaxmHKxFdv7VOQHJ, eleven_v4; free tier needs an
  "ElevenLabs" credit + no commercial licence) or free Kokoro (`kokoro-onnx`, files in /home/user/vending-short/audio/,
  voice am_fenrir; venv /home/user/tts-venv). Word timings: videos/lock-short/transcribe.py (faster-whisper).
  Trim pauses: lib/audio/trim_pauses.py.
- **Research tools:** vidIQ (credits refill 2026-11-30; outliers, transcripts, title scoring), ViewMax analyze_video
  (watches any public YouTube URL, low credits, ~10–15 min), WebSearch. YouTube itself is blocked from this container.
- **Delivering to the owner:** SendUserFile; keep the newest files in "yt videos/" (one subfolder per video).
- **Channel kit:** channel/ (banner, avatar, make_brand.cjs, CHANNEL_SETUP_PROMPT.md with Prompt A setup + Prompt B
  upload, POST_LAUNCH_ANALYSIS_PROMPT.md for results 48 h / 7 days after posting).

## Owner wants to clone HIS OWN voice for free (asked 2026-11-28)
- Current voice: ElevenLabs premade "Liam – Energetic, Social Media Creator" (TX3LPaxmHKxFdv7VOQHJ), model eleven_v4, free tier.
- ElevenLabs voice cloning needs a paid plan → not allowed (rule 1). Fish Audio: never paste keys in chat — use the
  request_credential tool (secure form, proxy injects the key; host api.fish.audio) and only if its API use is free
  for us; check pricing first. Free local option to test: an open-source cloning model (e.g. Chatterbox / OpenVoice /
  F5-TTS — check licence allows commercial use; they need torch, which was hard to install here — try PyPI CPU wheels).
- Owner must provide a 30–60 s clean voice recording (quiet room, phone is fine) — via chat upload or Google Drive.
- Online options found (2026-11-28, unverified pricing): Fish Audio free ≈ 7 min/month (8,000 credits) and may allow a
  custom voice; PlayHT free plan had instant cloning from a short sample; CapCut has free voice cloning (owner uses it in
  the app). ViewMax (owner already has credits) has a clone_voice tool callable from here — check its credit cost first.
  Free plans usually let the company train on your voice and may not allow commercial use — read terms before uploading.

- **DECIDED (owner): voice = ViewMax.** Clone the owner's voice (clone_voice, 1 credit) from the recording he attaches in
  chat, then generate all narration with ViewMax generate_voiceover (his voiceId). No upload widget in this client — he
  attaches the file in chat; convert .m4a → MP3 with ffmpeg first.
