# Master-key teaser v1 (2026-11-29)
- Voice: ElevenLabs "Liam" (premade TX3LPaxmHKxFdv7VOQHJ, eleven_multilingual_v2, free tier) — ONE take of the whole
  script, cut into 14 lines by whisper word times (saves characters), ×1.2 atempo (≈ ViewMax 1.1 × 1.1).
- 3D: lib/components/lock3d_master.js (Lock3DLong geometry + master wafers in chambers 2 and 4: wafer = 3 steps
  = 1.14 mm; master key cut 3 steps shallower there → the key-pin/wafer gap sits on the shear line).
- Teaser end card: "WATCH THE WHOLE VIDEO HERE" + arrow to the bottom-left (Related video = the lock long video).
- Build: assemble.py → tools/linewords.py → align.py → sfx_mk.py → node tools/render.cjs <dir> 0 30.249 4 → make_video.sh.
