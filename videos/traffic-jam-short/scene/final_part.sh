#!/bin/bash
# One computer's share of the full-quality traffic Short. usage: final_part.sh WORKDIR FIRST LAST   (output frames; safe to run again, it carries on)
# Renders in chunks of 34 frames; each finished chunk is pushed as a small near-lossless clip to the branch claude/traffic-final-parts.
set -o pipefail; W=$1; A=$2; Z=$3; HERE=$(cd "$(dirname "$0")" && pwd); O=$W/out; G=$W/parts; BR=claude/traffic-final-parts; mkdir -p "$O" "$W"; PY=$W/venv/bin/python
command -v ffmpeg >/dev/null || { apt-get update -qq; apt-get install -y -qq ffmpeg; } || { echo "SETUP FAILED ffmpeg"; exit 1; }
[ -f /usr/share/fonts/opentype/inter/Inter-Bold.otf ] || { apt-get update -qq; apt-get install -y -qq fonts-inter; }; [ -f /usr/share/fonts/opentype/inter/Inter-Bold.otf ] || { echo "SETUP FAILED font"; exit 1; }
[ -x "$PY" ] || uv venv -q -p 3.11 "$W/venv" || { echo "SETUP FAILED venv"; exit 1; }
"$PY" -c 'import bpy, scipy' 2>/dev/null || uv pip install -q -p "$PY" bpy==5.0.1 numpy==1.26.4 scipy==1.13.1 || uv pip install -q -p "$PY" --extra-index-url https://download.blender.org/pypi/ bpy==5.0.1 numpy==1.26.4 scipy==1.13.1 || { echo "SETUP FAILED bpy"; exit 1; }
"$PY" -c 'import bpy' || { echo "SETUP FAILED bpy import"; exit 1; }
export CAR_GLB=$W/cc/CarConcept.glb; [ -s "$CAR_GLB" ] || bash "$HERE/fetch_model.sh" "$W/cc"; [ "$(stat -c %s "$CAR_GLB")" = 11778688 ] || { echo "SETUP FAILED car model"; exit 1; }
URL=$(git -C "$HERE" remote get-url origin); [ -d "$G/.git" ] || git clone -q --depth 1 -b $BR --single-branch "$URL" "$G" || { echo "SETUP FAILED clone"; exit 1; }
git -C "$G" config user.name "$(git -C "$HERE" log -1 --format=%an)"; git -C "$G" config user.email "$(git -C "$HERE" log -1 --format=%ae)"
echo "$(date +%T) SETUP OK"
for ((a=A; a<=Z; a+=34)); do z=$((a+33)); [ $z -gt $Z ] && z=$Z; n=$((z-a+1)); c=$(printf 'f%04d.mp4' $a); [ -s "$G/$c" ] && continue
  for try in 1 2 3; do PART=$a,$z "$PY" "$HERE/full.py" "$O" 1080x1920 8 30 "$HERE/final_times.json" > "$W/$a.log" 2>&1; k=0; for ((i=a; i<=z; i++)); do [ -s "$O/$(printf %04d $i).png" ] && k=$((k+1)); done; [ $k = $n ] && break; echo "$a: $k of $n, again"; tail -3 "$W/$a.log"; done
  [ $k = $n ] || { echo "$a FAILED"; exit 1; }
  ffmpeg -y -v error -framerate 30 -start_number $a -i "$O/%04d.png" -frames:v $n -c:v libx264 -crf 11 -preset slow -pix_fmt yuv420p -color_range tv "$G/$c" || { echo "$a FAILED clip"; exit 1; }
  cd "$G"; git add $c; git commit -q -m "Traffic Short: full-quality frames $a-$z"; ok=; for i in 1 2 3 4 5 6; do git pull -q --rebase origin $BR && git push -q origin HEAD:$BR && { ok=1; break; }; sleep $((i*5)); done
  [ -n "$ok" ] && echo "$(date +%T) $a-$z PUSHED" || echo "$a NOT PUSHED"
done; echo ALL DONE
