#!/bin/bash
# Full-quality render on this computer, one shot after another. Safe to run again: it carries on from the first missing frame.
# usage: render_full.sh <blends dir> <out dir> [WxHxSAMPLES]
B=$1; O=$2; export ANIM_SET=${3:-720x1280x16}; cd "$(dirname "$0")"; CLIPS=../refs/3d/crush_v5/full; mkdir -p $CLIPS
for x in ${SHOTS:-s1:48 s8:58 s5:44 s9:48 s2:40 s4:82 s6:56 s3:36 s7:30}; do
  s=${x%:*}; n=${x#*:}; [ -s $CLIPS/$s.mp4 ] && continue   # already finished here or by a helper
  mkdir -p $O/$s; f=1; while [ -s $O/$s/f_$(printf %04d $f).jpg ]; do f=$((f+1)); done
  [ $f -gt $n ] && continue
  [ $f -gt 1 ] && f=$((f-1))      # the last picture may be cut short: make it again
  echo "$(date +%T) $s from $f"; /home/user/bpy-venv/bin/python scene.py -- $B anim $s $O/$s/f_ $f-$n > $O/$s.log 2>&1 || { echo "$s FAILED"; tail -5 $O/$s.log; exit 1; }
  ffmpeg -y -v error -framerate 24 -i $O/$s/f_%04d.jpg -c:v libx264 -crf 13 -pix_fmt yuv420p $CLIPS/$s.mp4; echo "$(date +%T) $s done"
done; echo ALL DONE
