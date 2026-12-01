#!/bin/bash
# film.js = header + Otto's room (room.js, from ai-iq-short) + scenes.js
cd "$(dirname "$0")"; { sed -n '1,7p' film.js.head; cat room.js scenes.js; } > film.js
