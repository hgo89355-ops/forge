#!/bin/bash
# render.sh PYTHON OUTDIR [WxH] [SPP] [STEP]   three workers share the frames; run again to continue after a stop
P=$1; O=$2; R=${3:-432x768}; Q=${4:-5}; ST=${5:-2}; D=$(cd "$(dirname "$0")" && pwd); N=$($P -c "import sys; sys.path.insert(0,'$D'); import timing; print(timing.N)" | tail -1); C=$(( (N/3/ST+1)*ST ))
for i in 0 1 2; do $P $D/anim.py $O $R $Q $ST $((i*C)) $(((i+1)*C)) > $O.$i.log 2>&1 & done; wait; echo frames: $(ls $O/*.png | wc -l)
