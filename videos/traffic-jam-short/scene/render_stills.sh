P=/home/user/w/venv/bin/python; O=/home/user/w/out
for p in "a b" "c d"; do for k in $p; do $P stills.py $k $O/F$k.png 1080x1920 40 >$O/F$k.log 2>&1 & done; wait; done; ls -la $O/F?.png
