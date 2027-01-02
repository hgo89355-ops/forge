# 2027-01-02: rough v6

## Rough v8 (2027-01-02): owner: gap after "twice" too big, he says "to" weirdly, use Alex for the rest of the videos
New single Alex take with no "to" in it (`audio/alex2_raw.wav`). Changed words: "get two cars ahead" > "pull in up ahead"; "next to you" > "right beside you"; "had to stop" > "hit the brakes"; "has to either" > "gets stuck either". Still 153 words, same numbering. Gap after "twice" .55 > .24 s. 38.6 s.
Rebuild: `python lib/audio/one_take.py RAW.wav RAW_words.json GAPS.json OUT` (audio/alex_v10*), then `scene/assemble_v4.py OUT.mp4`.

## Rough v7: Alex voice (2027-01-02, waiting for the owner's OK)
Owner picked Alex. ElevenLabs' free queue was busy twice, so he chose ViewMax (`alex`, 1 credit, one take: `audio/alex_raw.wav`).
`scene/alex_voice.py` -> `flow_v9.mp3` + `words_v9.json` (39.0 s, 1.146x), `scene/assemble_v4.py` -> video. Real gaps: jam! .40, Yep .28, you. .40, come on/move .26, twice .55, others .08-.22.
Rebuild: `BIAS=0 python alex_voice.py ../audio/alex_raw.wav ../audio/alex_raw_words.json`, then `python assemble_v4.py OUT.mp4`.
Gap in "He passed you twice... and he still fixed your mess" doubled to 0.55 s (39.2 s long). Voice still open: owner asks if Everygen is the best fit and likes the narrator of IMxztbEh8dk (SelfBuilt, 33.6M). Which voice that is: not stated in its description, nothing found on the web. Not to be cloned; use a ready-made voice with the same feel.

---
# v8 (2026-12-31), latest: owner's three changes to v7
1. Longer pause: "come on, move!" (0.33 s, then halved to 0.15 s on 2027-01-01 at the owner's request). 2. Last line is now "He passed you twice... (0.28 s) and he still fixed your mess". 3. Your orange car hides in the jam from frame 0 (second row, left lane); on "Yep... that was you" the camera flies over the grey cars to it while the sign flips to CAUSED BY YOU! The ending comes back to the same picture (scene N in full.py, real seconds, 30 fps).
Voice: flow_raw.wav + tail_raw.wav -> flow_v8.mp3.

---
# Script v7 "flow" (2026-12-30), latest
Owner: the old one was "really bumpy, really sloppy", with lots of stops; wants a small pause between "Yep" and "that was you"; 1.15x; no "WHO DID THIS?" caption.
Cause: 6 separate takes joined with silence (26 stops, 7.4 s) and picture cuts in the same silent spots. Now: ONE take, linking words, small breaths, pictures timed to the voice, sweeps between scenes, road sign CAUSED BY ??? / YOU! as the hook text. 153 words, 38.2 s.
Voice: audio/flow_raw.wav -> scene/flow_voice.py -> audio/flow_v7.mp3; video: scene/assemble_v3.py.

> Someone just caused a traffic jam! Yep... that was you. See, the guy in front left a gap big enough for a bus, and you're thinking, come on, move! So you zoom around him, get two cars ahead, and hit the brakes, and look who's rolling up next to you. So you pass him again, brake again, and there he is, again! But look what your brakes just did: when you stopped, the car behind you had to stop, then the next one, and the next, until the whole jam starts rolling backward, straight at him. But get this: he doesn't even stop, because that gap you hated is what keeps him rolling, and right before it runs out, the road opens up again. So he never stops, which means nobody behind him has to either. You passed him twice, and he still fixed your mess, so next time you're stuck, just remember...

The other hook ("Don't pass this guy!") is parked: 24 of 176 frames rendered, scene G in full.py.

---
# Owner feedback on rough_v1 (2026-12-30), next version
- "The hook just isn't good", the talking and pacing are "not great", this voice "doesn't really fit"; the video itself "progresses well". Make it 1.05x faster (play at 25.2 fps so no picture is dropped).
- He asked to clone the narrator of 8r4GfbQUSY0. Not done: a real person's voice without permission. He picks another voice from the ViewMax list instead.
- New hook proposed, waiting for his OK: **"Don't pass this guy! (pause) You'll regret it."** 7 words, "don't", a warning, and his own car in the picture. First frame = scene B at 5.6 s (green car, giant gap). Last line loops: "So next time you're stuck, just remember... don't pass this guy!"
  Others: "This guy isn't slow. He's fixing your traffic jam." (gives the answer away). "See this gap? It can stop a traffic jam." (clear, less feeling).
- Then line 2 becomes: "He's leaving a gap big enough for a bus. And you're thinking: come on, move!"

---
# "Someone Just Caused a Traffic Jam": script v6 (2026-12-30)
Owner: copy the successful channel, add a little of our own; Everygen voice; hook "...traffic jam. Yep, that was you." Follows 8r4GfbQUSY0 (11.4M) beat by beat in our own words. 136 words, 44.9 s with pauses (theirs 46 s). Ours: you are the one who starts the jam, the bus, "but get this", the loop.
Voice: audio/everygen_v6.mp3, timings audio/words_v6.json (made with tools/pace_voice.py).

| # | Voice | Picture | From |
|---|---|---|---|
| 1 | Someone just caused a traffic jam! (pause) Yep. That was you. | FIRST FRAME: a wall of stuck cars coming at us, WHO DID THIS? On "Yep" the camera pulls back over your orange car, free on an empty road | Our hook (owner's words) |
| 2 | The guy in front leaves a gap big enough for a bus. And you're thinking: come on, move! | Green car, gap lights up, a bus drops in | Theirs: room for six cars, "what's he waiting for?" |
| 3 | So you zoom around him. Two cars later... brakes. And look who's rolling up. | You swing past, stop; green rolls up next to you | Theirs |
| 4 | So you pass him again. More brakes. And there he is. Again! | The same joke again | Theirs |
| 5 | Now watch your brake lights. You stop. So the car behind you stops. Then the next one. | Brake lights go on one by one | Theirs, but YOU start it (our twist) |
| 6 | Every car is pointing forward, but the jam is rolling backward. Straight at him! | High view: the red stop slides back to green | Theirs |
| 7 | But get this: he doesn't stop. See that gap you hated? He's slowly using it up. And before it's gone, the road opens again. | Side lanes freeze, green rolls, the gap shrinks, then the road opens | Theirs + our "but get this" |
| 8 | So he never stops. And nobody behind him does either. | From the front: his whole lane flows | Theirs |
| 9 | You passed him twice, and he still fixed your mess. | You stand still, green glides past | Theirs: "You passed him twice. He still beat you." |
| 10 | So next time you're stuck, just remember... | Back to the wall of cars = FIRST FRAME | Loop (theirs has none) |

---
# Older versions
# "You Just Caused a Traffic Jam": script v5 (2026-12-30), waiting for the owner's OK
Gap guy is the story again (8r4GfbQUSY0, 11.4M). Braking is only the reason his gap matters. You pass him ONCE and everything runs in order, so it is easier to follow. 22-car test cut (own Short later). 110 words, about 33 s.

| # | Voice | Picture |
|---|---|---|
| 1 | You just caused a traffic jam, and you'll never know. | FIRST FRAME: you drive at us, free, the jam stuck behind you. Words: YOU CAUSED THIS |
| 2 | The guy in front left a gap you could park a bus in. | Behind you and green; gap lights up; a bus lands in it on the word bus |
| 3 | So you whipped around him. Three cars later, you hit the brakes. | Orange swings past green; your brake lights flash |
| 4 | The car behind you brakes harder. The next one, harder still, until someone stops dead. | Car by car, lamps get brighter |
| 5 | Now the jam is rolling backward, straight at the guy you passed. | High view: red patch slides back towards green |
| 6 | But get this: he doesn't even brake. His gap soaks it up, and before it runs out, the road opens again. | Green marker shrinks, then grows |
| 7 | He never stops, so nobody behind him has to. | His lane flows, the side lanes stand |
| 8 | So that slow guy? He's been cleaning up after you. | Green rolls through a clear road |
| 9 | Because one little tap of your brakes, and... | LAST FRAME: the first shot, a moment earlier; loops into line 1 |

First 5 s test: scene/intro.py + captions.py (voice: Liam 1.1, then x1.1).

---
# Older versions
# "You Just Caused a Traffic Jam": script v4 (2026-12-30), waiting for the owner's OK
Owner: use OUR old hook, use the hook formulas (docs/HOOK_PLAYBOOK.md section 3), show first frame, loop the ending.
Base story: 8r4GfbQUSY0 (11.4M). Circle test and "brakes harder" chain: jBTahEPAr-I (16M). All words ours. 139 words, about 45 s. You = orange, gap guy = green, no people.

| # | Voice | Picture | Formula |
|---|---|---|---|
| 1 | You just caused a traffic jam, and you'll never know. | FIRST FRAME: you drive at us, free; the whole jam behind you. Words: YOU CAUSED THIS | Hook + foreshadow (2), threat (4), you (7) |
| 2 | All you did was tap your brakes. | Your brake lights blink once | First 'huh!' by 4 s |
| 3 | But the car behind saw it late, so it braked harder. The next one, harder still. | Car by car, lamps get brighter | Snapback (1) |
| 4 | Ten cars back, someone stops dead. | Bumper to bumper | Stakes |
| 5 | You're already gone. But the jam isn't. It's rolling backward, straight at the guy you just passed. | You leave the picture; red patch slides back towards green | Rehook |
| 6 | The slow one, with a gap you could park a bus in. | Green car, a bus drops into the gap and vanishes | Contrast: you think he's the problem |
| 7 | But get this: everyone around him slams the brakes, and he just rolls. | Side lanes freeze, green keeps rolling | But get this (1), head fake |
| 8 | Before his gap runs out, the road opens up. He never stops, so nobody behind him has to. | Gap marker shrinks, then grows; his lane flows | Payoff 1 |
| 9 | Scientists tested it: 22 cars on an empty circle jammed all by themselves. Later, one car driving smoothly made a jam fade. | Test track, red fades | Proof, real number (9) |
| 10 | So that slow guy? He's been cleaning up after you. | Green rolls through a clear road | Twist, the line people share |
| 11 | And the next time you tap your brakes... | LAST FRAME: same shot as the first, a red glow behind you, cars closing in | Loops straight into line 1 |

Hook versions: A line 1 CHOSEN. B "You just caused a traffic jam, and this guy's about to fix it." (gives the ending away at once, two people to follow). C "One tap of your brakes just trapped everyone behind you." 
Loop: line 11 is half a sentence; line 1 finishes it. Stop the voice without falling at the end.
Checklist: you yes, threat yes, contrast yes, foreshadow yes, frame 0 = payoff yes, 3 words on screen yes, loop yes, share reason yes (the friend who tailgates). Hook is 10 words (goal 5 to 8, max 12).

---
# Older versions
# "You Just Caused a Traffic Jam": script v3, REMIX (2026-12-30), waiting for the owner's OK
Owner asked: remix their script (8r4GfbQUSY0, 11.4M), more realistic cars, a real background instead of blue space.
Same order of beats as theirs, all lines rewritten. New: the "you caused it" hook, why the jam grows, the 22-car test, the "cleaning up after you" loop ending. 139 words, about 45 s.
9:16. Highway, trees, city, sky (scene/world.py). You = orange. Gap guy = green. No people.

| # | Voice | Picture |
|---|---|---|
| 1 | You just caused a traffic jam, and this guy's about to fix it. | Behind orange (you), green ahead with his gap, jam, city. Words: YOU CAUSED THIS |
| 2 | He's leaving a gap you could park a bus in, so you whip around him. | Orange swings round green; a bus drops into the gap and vanishes |
| 3 | You get three cars ahead. Brake lights. And look who rolls up beside you. Again. | Red lights ahead; green rolls level |
| 4 | Now look behind you. You tapped your brakes. The next car brakes harder. Then harder, until somebody stops dead. | Car by car, lamps get brighter |
| 5 | The cars roll forward, but the jam rolls backward, straight at him. | High view: red patch slides back towards green |
| 6 | And he doesn't even brake. That gap you hated is his cushion. Before it runs out, the road opens up again. | Green gap marker shrinks, then grows |
| 7 | He never stops, so nobody behind him has to. | High view: his lane flows, the others stand |
| 8 | Scientists tested it: 22 cars on an empty circle jammed all by themselves. Later, one car driving smoothly made a jam fade. | Test track in a field, then the red fades |
| 9 | So the guy leaving a gap isn't slow. He's cleaning up after you. | Green rolls on, orange ahead; last frame = frame 0 |

---
# Older versions
# "You Just Caused a Traffic Jam": script v2 (2026-12-30), waiting for the owner's OK
Owner rule 2026-12-30: take what already works, our style, fix its weak spots, slight twist, our hook formulas + theirs.
**Based on:** "How One Driver Stops a Traffic Jam" (8r4GfbQUSY0, 11.4M, saved by the owner), plus the 22-car test from the 16M one (jBTahEPAr-I).
Kept: the annoying guy with the gap, you pass him, the stop travels backwards, his gap saves him. Fixed: their first line is 24 words long and nothing is at stake; ours accuses you at once and promises the fix. Twist: YOU made the jam, and the guy you hate cleans it up. Own words, own cars, own pictures: never reuse their lines, brands, city or circles.
9:16, about 35 s. Plain blue background. You = orange. The gap guy = green. Red = braking / jam. No people (none in the hit frames we could see).

| # | Voice | Picture |
|---|---|---|
| 1 | You just caused a traffic jam, and this guy's about to fix it. | Frame 0: green car close, jam ahead, you escaping. Words: YOU CAUSED THIS |
| 2 | He's leaving a huge gap, so you cut past him. | Orange swings round green |
| 3 | Then you get too close and tap your brakes. | One red blink |
| 4 | The car behind sees it late and brakes harder. The next one, harder still. | Car by car, brighter |
| 5 | Ten cars back, someone stops dead. | Bumper to bumper |
| 6 | You're already gone. But the jam isn't. It's rolling backwards, straight at him. | Red patch slides towards green |
| 7 | But he's got that gap. He just rolls. And before it runs out, the cars ahead are moving again. | Green gap shrinks, then grows |
| 8 | He never stops. So nobody behind him does either. | High view: his lane flows |
| 9 | Scientists tried it. 22 cars on an empty circle jammed all by themselves. Then others added one car that drove smoothly, and the jam faded. | The circle, red fades |
| 10 | So the guy leaving a gap isn't slow. He's cleaning up after you. | Green rolls on, orange ahead; last frame = frame 0 |

Hooks tried: A line 1 CHOSEN (accusation + promise + "this guy" to look at). B "You just caused a traffic jam, and you'll never know." (v1) C "The slowest guy on the road just saved you an hour." (number not sourced)
Weak spots: hook is 12 words (our maximum); crowded topic; close to the original's story on purpose, so the words and pictures must stay ours.

---
## Older: v1 table
| # | Voice | Picture |
|---|---|---|
| 1 | You just caused a traffic jam, and you'll never know. | Frame 0: a wall of red brake lights, your orange car driving away free |
| 2 | All you did was tap your brakes. | Your brake lights blink once |
| 3 | But the car behind saw it late, so it braked harder. | Second car, brighter |
| 4 | The next one, harder still. | Third, fourth |
| 5 | And ten cars back, someone stops dead. | Bumper to bumper |
| 6 | You're already gone. But the jam isn't. | Orange car leaves the picture, camera stays |
| 7 | Cars escape at the front, new ones get stuck at the back, so it crawls backwards down the road. | From above, the red patch slides the wrong way |
| 8 | Scientists tested it. 22 cars, an empty circle, nothing in the way. It still jammed. | The circle |
| 9 | Then others put in one car that refused to rush, and the jam disappeared. | Orange car, red fades car by car |
| 10 | So leave a gap. When the next guy brakes, you just roll. | The gap shrinks and grows, nobody behind brakes |
| 11 | Because the jam you were stuck in today? Somebody tapped their brakes. | You, stuck, red ahead; last frame = frame 0, runs into line 1 |

Hooks tried: A line 1 CHOSEN (accuses the viewer, a new angle, the picture proves it at once). B "This traffic jam has no cause." C "One tap of your brakes can stop a hundred cars." (no source for the number)
Checklist: you + threat yes; contrast yes (you did nothing wrong / you did this); foreshadow yes ("you'll never know" pays off in line 11); picture test done on stills; share reason: send it to the friend who tailgates.
Weak spots: crowded topic; hook is 9 words (rule: 5 to 8, max 12).

## To fix in the final render
- Dark gap under the windscreen of the cars closest to the camera.
- Far left lane 27.95-35.75 s: orange car touched the car behind it (already fixed in full.py, rough frames are older).
- Two cars next to each other have the same number plate (EXC 417).

## Final version (owner OK 2027-01-02: "remove the three dots at the end of remember and now make it full quality")
- Voice: audio/alex_v11.mp3 (Alex, 0.95x of the previous speed, 40.4 s). On-screen caption at the end is now "just remember" with no dots.
- 1080x1920, 8 samples + denoise (looked clean in the test frames), 1,218 pictures, one exact picture per 1/30 s (scene/final_times.json), so no uneven motion.
- Fixed: the dashboard no longer pokes out of the SUVs' windscreens; the green car has its own number plate (KFT 208).
- Split: scene/final_part.sh WORKDIR FIRST LAST on each computer -> branch claude/traffic-final-parts -> scene/assemble_final.py.
