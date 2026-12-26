#!/bin/bash
# Joke posters only, for one share: art.sh <work dir> <scene script> <shot> <first> <last>   -> pushes small clear pictures to refs/3d/crush_v5/parts/art_<shot>/
# s6-s8 were rendered with the older scene_v1.py, so their posters must be too. Needs a computer that part.sh / helper.sh already set up.
W=$1; Y=$2; S=$3; A=$4; B=$5; HERE=$(cd "$(dirname "$0")" && pwd); R=$(cd "$HERE/../../.." && pwd); P=videos/crush-short/refs/3d/crush_v5/parts/art_$S; O=$W/art/$S; PY=$W/venv/bin/python
[ "$(ls "$W"/cast/*.blend 2>/dev/null | wc -l)" = 9 ] || { echo "ART FAILED no character files"; exit 1; }
mkdir -p "$O"; cd "$HERE"; ART=1 ANIM_SET=720x1280x16 "$PY" "$Y" -- "$W/cast" anim $S "$O/f_" $A-$B >"$W/art_$S.log" 2>&1 || { tail -5 "$W/art_$S.log"; echo "ART FAILED render"; exit 1; }
"$PY" -c 'import PIL' 2>/dev/null || uv pip install -q -p "$PY" pillow; cd "$R"; mkdir -p "$P"
"$PY" - "$O" "$P" $A $B <<'P' || { echo "ART FAILED convert"; exit 1; }
import sys; from PIL import Image
for f in range(int(sys.argv[3]), int(sys.argv[4]) + 1): Image.open(f'{sys.argv[1]}/f_{f:04d}.png').convert('RGBA').save(f'{sys.argv[2]}/f_{f:04d}.webp', quality=95, alpha_quality=100, method=4)
P
for f in $(seq $A $B); do git add "$P/f_$(printf %04d $f).webp"; done; git commit -q -m "Crush Short: posters for $S $A-$B

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
for i in 1 2 3 4 5 6 7 8; do git fetch -q origin claude/channel-brain && git rebase -q origin/claude/channel-brain && git push -q origin HEAD:claude/channel-brain && { echo "ART OK $S $A-$B"; exit 0; }; sleep $((RANDOM % 8 + 2)); done; echo "ART NOT PUSHED $S $A-$B"
