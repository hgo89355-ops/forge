#!/bin/bash
# One small share of a render, for many helper computers at once: part.sh <work dir> <shot> <first> <last>
# Sets the computer up (helper.sh, ~30 s), renders those pictures and pushes them to refs/3d/crush_v5/parts/<shot>/. Safe to run again.
W=$1; S=$2; A=$3; B=$4; HERE=$(cd "$(dirname "$0")" && pwd); R=$(cd "$HERE/../../.." && pwd); P=videos/crush-short/refs/3d/crush_v5/parts/$S
SETUP_ONLY=1 bash "$HERE/helper.sh" "$W" | tail -2; [ "$(ls "$W"/cast/*.blend 2>/dev/null | wc -l)" = 9 ] || { echo "PART FAILED setup"; exit 1; }
mkdir -p "$W/parts/$S"; cd "$HERE"
for try in 1 2; do f=$A; while [ $f -le $B ] && [ -s "$W/parts/$S/f_$(printf %04d $f).jpg" ]; do f=$((f+1)); done; [ $f -gt $B ] && break; [ $f -gt $A ] && f=$((f-1))
  ANIM_SET=720x1280x16 "$W/venv/bin/python" scene.py -- "$W/cast" anim $S "$W/parts/$S/f_" $f-$B >"$W/$S.log" 2>&1 || tail -5 "$W/$S.log"; done
cd "$R"; mkdir -p "$P"; for f in $(seq $A $B); do cp "$W/parts/$S/f_$(printf %04d $f).jpg" "$P/" || { echo "PART FAILED picture $f"; exit 1; }; git add "$P/f_$(printf %04d $f).jpg"; done
git commit -q -m "Crush Short: $S pictures $A-$B

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
for i in 1 2 3 4 5 6 7 8; do git fetch -q origin claude/channel-brain && git rebase -q origin/claude/channel-brain && git push -q origin HEAD:claude/channel-brain && { echo "PART OK $S $A-$B"; exit 0; }; sleep $((RANDOM % 8 + 2)); done; echo "PART NOT PUSHED $S $A-$B"
