# Prompt for the Claude Chrome extension (copy everything inside the box)

How to use: open Chrome, open the Claude extension, paste the text below, and let it run. It can take a while (23 videos).
When it finishes, save the report as a file or copy it, then paste it back into our chat. I'll read it and finish
docs/VIDEO_SYSTEM.md. It costs no vidIQ credits.

```
You are a YouTube research assistant. Visit the videos below on youtube.com, one by one, and write ONE markdown report.
I make faceless 3D "how machines really work" videos. I want to learn how the best channels in this niche write their
scripts and build their visuals. Be precise. Don't guess: if you can't see something, write "not visible".

HOW TO GET A TRANSCRIPT
- Open each video as https://www.youtube.com/watch?v=VIDEO_ID (use /watch even for Shorts; the Shorts player hides the transcript).
- Expand the description ("...more"), click "Show transcript", and copy the transcript text.
- If there's no transcript button, play the video with captions (CC) on and write down what is said.

HOW TO STUDY THE VISUALS
- Pause at these points and describe what's on screen: 0 s (first frame), 2 s, 5 s, 25%, 50%, 75%, the last 2 s.
- Count the hard cuts or big camera changes in the first 10 seconds.
- Note: realistic or cartoon 3D? Is the object cut open / x-ray / see-through? Any people or characters? What is the
  background like? Text on screen (captions, labels, arrows, numbers)? What colors? Is the camera always moving?

FOR EACH VIDEO, WRITE:
### <Channel> — <Title> (<views>, <length>, <upload date>, link)
1. Transcript: Shorts = the FULL transcript word for word. Long videos = the first 90 seconds and the last 30 seconds word
   for word, the chapter list, and a 1-line summary of every ~60 s in between.
2. Hook: the first sentence exactly, and what we SEE in the first 2 seconds.
3. Beat map: timestamps and what happens (setup, problem, twist "but…", reveal, payoff). Mark every place it creates a
   new question or "open loop" (for example "but here's the problem", "and that's where it gets weird").
4. Words per second (word count ÷ seconds of talking).
5. Visual notes (the pause points above + cuts in the first 10 s + camera moves + on-screen text style).
6. Voice and sound: one narrator? AI voice or human? Calm, fast, dramatic? Music (type, loud or quiet)? Sound effects?
7. Ending: how does it end? Does it loop back to the start? Is there a call to action?
8. Title and thumbnail: the title's pattern (for example "Why Every ___ Got Beaten") and, for long videos, what the
   thumbnail shows.
9. Top 5 comments by likes: what people praise, ask or complain about.

SPECIAL: for WcBvwH7xYCw (the lock video) describe EVERY shot in order with its start time: what object, camera
angle, camera move, background/setting, colors, and what moves. I want to rebuild it shot by shot.

VIDEOS

SHORTS (big hit vs flop from the same channel, so we can see the difference):
The Why Side:    WcBvwH7xYCw (lock, 19.9M) · fM-_0tJG8Eo (particle accelerator, 20.3M) · rv6qAgdPsXw (boats, 17.3M) · FLOP GC_JE7-gn7c (26K)
Molli Kroni:     T2IXHs8UKd0 (time stopped, 16M) · YB3WO9S5rak (Roman odometer, 3.3M) · FLOP nrbIFImk0lg (12K)
Infinite Desk:   Lsb9nn9_DOs (weld steel, 28.4M) · DZ5Ri-xpyWw (bolt and nut, 26.3M) · FLOP MRH51mYBWwU (298K)
Tekto Explains:  JicZd-R0Nr0 (nuclear bunker, 19.7M) · FLOP ycOnmJHeTUU (river, 75K)
Discover Inside: NArAKj4zbB8 (ATM, 40M) · FLOP c6-yyLmhP6E (171 views)
Zack D. Films:   XlN1Ms4T6NU (stray bullet, 29.5M) — the benchmark

LONG VIDEOS:
Jared Owen:       SdL55HWNPRM (How does a Tank work, 65M, ~10 min) · 0AqxJn_iLxs (Orion spacecraft, recent, 1.5M)
Animagraffs:      ZQvfHyfgBtA (How a Car Engine Works, 19.8M, ~8 min)
Deconstructed:    0BtXgE6NSYE (torque wrench, 3.9M, ~6 min) · bmvxRMYxlhE (Colosseum, 9.9M, ~17 min)
3D Living Studio: RjRvd04pges (oil tanker, 6.8M, ~8 min) · J55s33ZuhEE (lifeboat, recent, 478K)
Blue Paw Print:   vCgdYHatDqw (Inside the King Tiger, 15M, ~30 min: only the first 3 min + chapters + ending)

AT THE END, WRITE A COMPARISON SECTION:
A. Scripts: which channel has the most gripping script, and why? List the 10 phrases or sentence patterns that show up
   again and again in the hits (for example "you", "but", numbers, danger words, "imagine").
B. Hits vs flops: what's different in the first 3 seconds, the topic, the title, and the pacing?
C. Visuals: which channel has the best visuals for "how a machine works"? Rank them. What exactly makes them good
   (realism, cutaways, camera, labels, color, speed)?
D. Long videos: how do they open, how do they keep people watching past minute 1, how often do they "re-hook", how do
   they end? Which structure would fit a 5–6 minute video?
E. A table: channel | words/sec | cuts in first 10 s | has a character? | music? | loops? | avg Short length.

Write everything in plain, simple English. Output the whole report as ONE markdown document at the end.
```
