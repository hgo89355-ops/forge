#!/bin/bash
# whole video in the background; two runs share the 4 cores, finished frames are skipped.  render_full.sh OUTDIR WxH SAMPLES FPS
O=$1; D=$(cd "$(dirname "$0")" && pwd); P=${PY:-/home/user/w/venv/bin/python}
$P $D/full.py $O $2 $3 $4 ABC > $O/1.log 2>&1 & $P $D/full.py $O $2 $3 $4 DEFH > $O/2.log 2>&1 & wait
$P $D/full.py $O $2 $3 $4 all > $O/3.log 2>&1
