#!/bin/bash
# Assembles film.js from the shared Otto-room helpers (ai-iq-short) + this video's scenes.js. Run after editing scenes.js.
cd "$(dirname "$0")"; F=../../ai-iq-short/v1/film.js
{ sed -n '1,9p' film.head.js; sed -n 37,80p $F; echo '  const SEATY = -70;'; grep "const seat = " $F; cat scenes.js; sed -n 239,252p $F; cat film.tail.js; } > film.js
