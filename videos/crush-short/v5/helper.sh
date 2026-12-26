#!/bin/bash
# One helper computer: sets itself up, renders the shots named, and pushes each finished clip to claude/channel-brain.
# usage: helper.sh <work dir> s4 [s6 ...]      (safe to run again: carries on from the first missing picture)
# SETUP_ONLY=1 stops after the set-up.
set -o pipefail; W=$1; shift; HERE=$(cd "$(dirname "$0")" && pwd); R=$(cd "$HERE/../../.." && pwd); CLIPS=videos/crush-short/refs/3d/crush_v5/full
export KAGGLE_USERNAME=hgo123456 ANIM_SET=720x1280x16; declare -A N=([s1]=48 [s2]=40 [s3]=36 [s4]=82 [s5]=44 [s6]=56 [s7]=30 [s8]=58 [s9]=48)
mkdir -p "$W/cast"; PY=$W/venv/bin/python
command -v ffmpeg >/dev/null || { apt-get update -qq; apt-get install -y -qq ffmpeg; } || { echo "SETUP FAILED ffmpeg"; exit 1; }
[ -x "$PY" ] || uv venv -q -p 3.11 "$W/venv" || { echo "SETUP FAILED venv"; exit 1; }
"$PY" -c 'import bpy, numpy' 2>/dev/null || uv pip install -q -p "$PY" bpy==5.0.1 numpy==1.26.4 || uv pip install -q -p "$PY" --extra-index-url https://download.blender.org/pypi/ bpy==5.0.1 numpy==1.26.4 || { echo "SETUP FAILED bpy"; exit 1; }
"$PY" -c 'import bpy' || { echo "SETUP FAILED bpy import"; exit 1; }
[ -x "$W/kg/bin/python" ] || { uv venv -q -p 3.11 "$W/kg" && uv pip install -q -p "$W/kg/bin/python" kaggle==2.2.5 six; } || { echo "SETUP FAILED kaggle"; exit 1; }
[ "$(ls "$W"/cast/*.blend 2>/dev/null | wc -l)" = 9 ] || "$W/kg/bin/python" "$R/tools/kaggle/kg.py" datasets download hgo123456/forge-class-cast -p "$W/cast" --unzip >"$W/cast.log" 2>&1 || { tail -c 400 "$W/cast.log"; echo "SETUP FAILED cast"; exit 1; }
[ "$(ls "$W"/cast/*.blend 2>/dev/null | wc -l)" = 9 ] || { echo "SETUP FAILED cast count"; exit 1; }
echo "$(date +%T) SETUP OK"; [ -n "$SETUP_ONLY" ] && exit 0
cd "$HERE"
for s in "$@"; do n=${N[$s]}; O=$W/full/$s; mkdir -p "$O"
  for try in 1 2; do f=1; while [ -s "$O/f_$(printf %04d $f).jpg" ]; do f=$((f+1)); done; [ $f -gt $n ] && break; [ $f -gt 1 ] && f=$((f-1))
    echo "$(date +%T) $s from $f of $n"; "$PY" scene.py -- "$W/cast" anim $s "$O/f_" $f-$n >"$O.log" 2>&1 || tail -5 "$O.log"; done
  [ "$(ls "$O"/f_*.jpg | wc -l)" = $n ] || { echo "$s FAILED"; exit 1; }
  cd "$R"; mkdir -p $CLIPS; ffmpeg -y -v error -framerate 24 -i "$O/f_%04d.jpg" -c:v libx264 -crf 13 -pix_fmt yuv420p $CLIPS/$s.mp4 || { echo "$s FAILED clip"; exit 1; }
  git add $CLIPS/$s.mp4; git commit -q -m "Crush Short: full-quality shot $s

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" -- $CLIPS/$s.mp4
  ok=; for i in 1 2 3 4 5; do git fetch -q origin claude/channel-brain && git rebase -q origin/claude/channel-brain && git push -q origin HEAD:claude/channel-brain && { ok=1; break; }; sleep $((i*4)); done
  [ -n "$ok" ] && echo "$(date +%T) $s PUSHED" || echo "$s NOT PUSHED"; cd "$HERE"
done; echo ALL DONE
