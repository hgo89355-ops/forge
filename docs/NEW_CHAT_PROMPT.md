Continue exactly where my last chat stopped. Before doing anything, read these files fully, in this order:
1. CLAUDE.md, PROGRESS.md, docs/HANDOFF.md (all of it: UPDATE, UPDATE 2, HOW TO BUILD, voice cloning)
2. My preferences: docs/OWNER_TASTE.md and docs/CHARACTER.md — follow them in every decision
   + the plan: docs/CONTENT_PLAN.md (6-week plan, teaser rules, and THE FORMULA for new topics)
3. The proven-formula data we collected: videos/lock-long/RESEARCH.md (retention playbook), docs/CALENDAR.md (topic
   checks + outlier titles/views), videos/lock-short/deliver/VIEW_PREDICTION.md and VIEW_PREDICTION_v19.md (what the
   million-view videos have), videos/lock-short/RESEARCH.md, docs/GROWTH_PLAN.md, docs/LESSONS.md
4. videos/lock-long/SCRIPT_v3.md (my scene order) and SOURCES.md; also run `git log --oneline -50`.

Then do the long lock video, step by step, and tell me in plain words what you're doing:
A. VALIDATE FIRST: find 3–5 of the most successful similar videos (history of locks, crown-jewels heist, how locks
   work, invention-origin stories). Use vidIQ (credits refill 2026-11-30: outliers, transcripts, title scores) or
   ViewMax analyze_video on their YouTube links. Tell me what their hooks, pacing, open loops, titles and thumbnails
   have in common, and how we'll use that (never copy).
B. SCRIPT: rewrite SCRIPT_v3.md into the final script with that data: my scene order (1671 heist with our guy and his
   buddy, "1671" top-left, guards, the king's room, they run → king wakes up furious → nobody in the country is safe →
   the inventor and the silly way he got the idea → his rough idea → what happened next → Yale's lock → simple model
   of how it works → payoff). Fast-paced, strong hook in the first 8 seconds, open loops, comedy, about 4 minutes,
   every fact checked in SOURCES.md. Give me the best title + thumbnail idea. Show me the script and wait for my ✓.
C. VOICE = VIEWMAX (my decision): take my attached voice recording, convert it to MP3, upload it
   (prepare_generation_input_upload, kind referenceAudio), clone it with clone_voice (1 credit, name "My voice"),
   then make ALL narration with ViewMax generate_voiceover using that voiceId. Check credit costs first and tell me.
   Make a short test clip of the first lines for my ✓ before the full voiceover.
D. BUILD: new 16:9 scenes in our 2D style + our 3D lock model, captions and sound. Send me ONE still frame first and
   wait for my ✓, then render (only changed parts when fixing), and send me the video. Put the newest files in "yt videos/".
E. End every step by updating PROGRESS.md / LESSONS.md / CALENDAR.md and committing to claude/channel-brain.
