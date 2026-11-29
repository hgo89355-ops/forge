#!/bin/bash
# usage: tools/review_package.sh VIDEO.mp4 OUTDIR [SECONDS_PER_FRAME=0.75] — what a first-time viewer gets: timed transcript + frames
# (tiled 6 per row, captions included), for a fresh-eyes review chat. Needs /home/user/tts-venv (faster-whisper).
set -e; V=$1; O=$2; EVERY=${3:-0.75}; mkdir -p "$O"; rm -f "$O"/sheet_*.jpg
ffmpeg -v error -y -i "$V" -ac 1 -ar 16000 "$O/a.wav"
cat > "$O/t.py" <<'PY'
import sys, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
a, _ = sf.read(sys.argv[1], dtype='float32')
segs, _ = WhisperModel('small.en', device='cpu', compute_type='int8').transcribe(a, language='en')
for s in segs: print(f"[{int(s.start//60)}:{s.start%60:04.1f}] {s.text.strip()}")
PY
HF_HUB_DISABLE_XET=1 /home/user/tts-venv/bin/python -I "$O/t.py" "$O/a.wav" 2>/dev/null > "$O/transcript.txt"; rm "$O/t.py" "$O/a.wav"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
ffmpeg -v error -y -i "$V" -vf "fps=1/$EVERY,scale=300:-1,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=22:fontcolor=lime:box=1:boxcolor=black@0.7,tile=6x2" -start_number 1 "$O/sheet_%02d.jpg"
echo "duration ${D}s, $(ls "$O"/sheet_*.jpg | wc -l) sheets"
