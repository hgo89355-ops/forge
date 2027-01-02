#!/bin/bash
# render.sh PYTHON OUTDIR [WxH] [SPP] [STEP]   three workers, each restarts every 80 frames (one long run once painted the plug black). Run again to continue after a stop
P=$1; O=$2; R=${3:-540x960}; Q=${4:-4}; ST=${5:-1}; D=$(cd "$(dirname "$0")" && pwd); N=$($P -c "import sys; sys.path.insert(0,'$D'); import timing; print(timing.N)" | tail -1)
mkdir -p $O; seq 0 80 $((N-1)) | xargs -P3 -I{} sh -c "$P $D/anim.py $O $R $Q $ST {} \$(({}+80)) > $O.{}.log 2>&1"; rm -f $O/.tmp*; echo frames: $(ls $O/*.png | wc -l) of $N
