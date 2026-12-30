# "Watch This Pipe Bend Without Bending": script v1 (2026-12-30), DRAFT, waiting for the owner
Based on "F35B's nozzle incredible engineering! How's it work?" (y_u_PsROqJE, BrainHook, 13.9M views as given in the brief; see RESEARCH.md).
**Kept:** the coloured pipe rings, the slanted joints, and seeing them turn until the pipe points down.
**Weak spots fixed:** theirs is a square picture with black bars in empty blue space (ours fills the screen, in a real place); it dives into motors and gears (ours stays on the one clever idea).
**Our twist:** you can do the same trick at home with a paper tube and one cut.
Reaction we want: WOW, then "I have to try that". Length: about 35 s (111 words).

| # | Voice | Picture |
|---|---|---|
| 1 | Watch this pipe bend without bending. | FIRST FRAME (stills/first_frame.jpg): jet over a runway, the pipe is already swinging down. Words: BENDS WITHOUT BENDING? |
| 2 | It's on a real jet. Soon, you'll make one from paper. | Fast circle round the pipe; a paper tube flashes past |
| 3 | To land straight down, this jet must aim its hot air at the ground. | Wide shot: hot air shoots out the back, then down. Small label at the front: "a big fan holds up the nose" |
| 4 | A rubber hose would fall apart. So how do you bend solid metal? | A black hose on the engine sags and smokes; cut to the straight metal pipe in the hangar |
| 5 | Cut it on a slant. Give one side half a turn. It bends! | A bright line cuts the pipe; the back part spins half a turn and the pipe is bent. Counter: RING 1 |
| 6 | But only halfway. So cut it again. Another half turn. Down! | Second slanted cut, second half turn, pipe points at the floor. Counter: RING 2 |
| 7 | But get this: while turning, it swings out sideways. That could shove the jet. | Same move seen from behind: the end of the pipe swings far out to the side, the jet slides |
| 8 | So a third ring turns too, and keeps it straight. All in under three seconds. | KEY MOMENT (stills/key_moment.jpg): orange, blue and green rings turn together, neighbours turn opposite ways. Stopwatch 2.5 s. Counter: RING 3 |
| 9 | Your turn. Paper tube. One slanted cut. Half a turn. Then tell a friend: | Desk shot, no hands: paper tube, one 45 degree cut, half a turn, a perfect corner. Match cut from the paper corner to the jet pipe = first frame |

**Loop:** "Then tell a friend:" runs into "Watch this pipe bend without bending."

## Hooks (3 versions)
- **A (chosen): "Watch this pipe bend without bending."** 6 words. Magician formula plus a contradiction (bends / does not bend). It matches the first frame exactly, and a 7-year-old knows every word. It also works as the thing you say to a friend with the paper tube, so the loop is real.
- B: "You can't bend this pipe. The pilot can." 8 words, has "you". Weaker: it sounds like the pilot is strong, and the pilot is not in the picture.
- C: "If this pipe gets stuck, the jet can't land." 9 words, has danger. Not fully true: it could still land on a normal runway, so we don't use it.

## Story loop
Stakes: the jet has to come down on one spot. Question: how do you bend solid metal? Head fake: you expect a hose or a hinge, but it only spins. Rehooks: "only halfway", then "it swings out sideways".

## Checklist (HOOK_PLAYBOOK section 10)
- [ ] Researched 3 to 4 hits, one from a tiny channel: **NOT done.** Only the inspiration. YouTube search was refused from here (RESEARCH.md)
- [x] Frame 0 = moving payoff image that matches the words (the still shows the end of the swing; the video must start with it moving)
- [x] 3 to 5 big words on frame 0 (3)
- [x] Hook 5 to 8 words, easy, with contrast. No "you" and no threat word; "Watch" speaks to the viewer
- [x] Topic clear by 2 s. First "huh!" is the bend itself in line 1
- [x] Foreshadow: line 2 (paper). It lands at about 2 to 5 s, a little later than the 3 s rule
- [x] Mechanism to the end: counter RING 1, 2, 3
- [ ] No tension released before the last 5 s: **partly.** The jet puzzle closes at about 28 s; only the paper promise is left after that
- [x] Ends on the payoff, no CTA to subscribe, last line loops to the first
- [x] Reason to share: the paper tube trick
- [x] Readable by a 7-year-old (my own judgement, not run through a reading-level tool)

## Notes for the animation
- Use scene/swivel.py for every frame: pose(t) with t from 0 to 180. Never move a ring by hand.
- Line 5 must show ONE slanted joint only (bend 47.5 degrees), line 6 adds the second (95 degrees).
- Line 7 is pose(t, fix=False): the pipe swings up to 42 degrees sideways.
- Line 9: the single paper cut is 45 degrees, which gives a 90 degree corner. Built in code too, with a real-looking paper tube.
- For landing, the exhaust is hot air, not a big flame. Keep the glow soft.
