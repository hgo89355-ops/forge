#!/bin/bash
# film.js = header + room.js (Otto's 2D room) + portal2d.js + scenes.js (2D storm/house/room) + world3d.js (3D white universe)
cd "$(dirname "$0")"; { cat film.head.js room.js portal2d.js scenes.js world3d.js; } > film.js
