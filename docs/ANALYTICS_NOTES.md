# Analytics notes — what our own numbers taught us (owner rule 2026-12-01)

**Rule:** every time we read vidIQ / YouTube Studio data, add an entry here BEFORE doing anything else with it. Write the numbers,
what they mean in plain words, and the change we will make. Re-read this file before planning, scripting or cutting any video.
Goal (owner): millions of views per Short, hundreds of thousands per long video, more watch time, more money.

Channel: Reverse Engineer Everything · @reverseengineereverything · UCWH2A1dhJg8DtsH-_L0RMCw (connected to vidIQ 2026-12-01).
Credits: 5 per Studio read. Plan the reads; don't waste them on days with no new data.

## How to read the numbers (cheat sheet)
| Number | Where | Healthy for a new Shorts channel | If low, the problem is… |
|---|---|---|---|
| Stayed to watch (vs swiped away) | extended → shorts_stayed_to_watch | 70%+ good, 80%+ great | the first 1–2 s: hook picture, first words |
| Average % viewed (Shorts) | analytics → averageViewPercentage | 80%+; >100% means rewatches | pacing / the middle drags |
| Retention curve (per video) | analytics → report audience_retention | flat line; end ≥ start for loops | the exact second the curve dips = fix that moment |
| Views per Short after 7 days | analytics → video | first goal 1K+, then 10K+ | if stayed-to-watch AND % viewed are fine: topic/title |
| Long: CTR (thumbnail clicks) | extended → thumbnail_ctr | 4–10% | thumbnail + title |
| Long: average view duration | analytics → averageViewDuration | 40%+ of length | intro too slow / a chapter drags |
| Subs per 1K views | analytics → subscribersGained | 2+ per 1K | no reason to come back (series, character) |

## Predictions to check (write the guess before posting, then the real number)
| Video | Posted | Our guess (30 days) | Real (7 d / 30 d) | Stayed to watch | % viewed | Lesson |
|---|---|---|---|---|---|---|
| 1 Lock Short | 2026-12-03 1:00 am Riyadh (i2PeBLTZJfA) | 500–5K, best guess 1.5K (brand-new channel, 0 subs) | | | | |
| 3 Escalator Short | 2026-12-04 (by hand) | – | ~1,800 views / ~940 engaged (owner, ~1 day) | 58% | ~99% (avg 22 s watched of 22.3 s, owner corrected) | see entry 2026-12-05 |
| 10 AI IQ Short | – | 3K–25K, best guess 8K | | | | |
| 11 AI works Short | – | (guess on posting day) | | | | |

## Entries (newest at the bottom)
- 2026-12-01: channel connected, 0 videos. Nothing to read yet. First read ≈ 3 days after the first posts: stayed-to-watch for
  every Short + the retention curve of the most-viewed one.
- 2026-12-03 (owner read Studio, ~1 day after posting): lock Short = 2 views; Shorts feed: 1 view, 100% swiped away;
  one view from YouTube search (maybe the owner). YouTube Analytics API had no rows yet (it lags ~48 h).
  Reading: this is NOT enough data to judge the hook (1 feed view). The real problem = YouTube barely tested it in the feed
  (normal for a brand-new channel's first Short: tiny seed tests, often 24–72 h before the first real push).
  Actions: don't delete/re-upload; keep the daily schedule; next Shorts open on motion/danger in frame 1 (docs/HOOK_AUDIT.md);
  test one Short uploaded by hand in YouTube Studio to rule out any API-upload doubt; re-read numbers on Dec 5.
- 2026-12-04 (owner): lock long (86haCgrJRZ0, public 2026-12-03 22:00 UTC) = 0 views after a few hours. Could not read data myself
  (vidIQ credits 0, YouTube API quota exhausted until 08:00 UTC). Reading: 0 subs + 2 videos = YouTube has no audience to test a
  long video on yet; the first long views usually come over days/weeks via search + suggested. Asked the owner to check in Studio:
  Restrictions column = None, "Made for kids" = No, Analytics → Reach → Impressions (0 = never shown; >0 with low CTR = thumbnail).
  Fix plan: daily Shorts (they build the audience), better voice, re-read on Dec 5–6.
- 2026-12-05 (owner read Studio): escalator Short ~1,800 views, ~940 engaged views, 58% stayed to watch, average % viewed 22%
  (≈5 s of a 22 s video). Reading: the channel is NOT blocked: YouTube tested it with ~1,800 people. It stopped because of
  the numbers. 58% stayed is below the 70% target (frame 0 = a cropped cartoon body, the escalator isn't visible), and 22%
  viewed is far below the 80% target. Most viewers leave in the 13 s grey diagram section with ~10 labels (a vocabulary
  lesson with no danger, the same thing that sank Tekto's river Short in docs/RESEARCH_TOP_3D_CHANNELS.md).
  Changes: frame 0 = the machine big + a shock line; a But/So ladder with danger every 8–15 s instead of naming parts;
  realistic 3D (lock v2 look) with 1 highlight colour and ≤2 labels; better voice. Remake the escalator in the v2 style.
- 2026-12-05 CORRECTION (owner): the "22%" was a misread. The average view duration was ~22 s of a 22.3 s video, i.e. ~99% viewed.
  So the middle (the diagram section) holds people fine. The ONLY weak number is 58% stayed to watch (target 70%+), so the fix
  is the first 1–2 seconds: show the machine big in frame 0 with a shock line. Ignore the "grey diagram loses people" note above.
- 2026-12-05 (API read, 13:30 UTC): escalator Short HZ3JycnqgkE = 1,918 views, 18 likes (0.9%), 0 comments. Lock Short 4 views,
  lock long 0. YouTube Analytics API rows are still empty for Dec 4–5 (it lags ~48 h): re-read the retention curve and traffic
  sources on Dec 7. Lessons for escalator v3: the stayed-to-watch fix (frame 0) plus something to comment on (0 comments on 1.9K
  views), e.g. a claim people will argue with or a question.
- 2026-12-06 (owner): the IQ Short "massively flopped". Owner rule from now: stick to PROVEN winners (topics with big outliers).
  References the owner picked: ArS pick-a-lock (10.3M, 2 cuts, one idea as steps) and The Why Side champagne (2.8M on an 86K
  channel, fix→"but"→fix ladder, callback ending). Notes in research/.
- 2026-12-06 15:50 UTC (Data API): IQ Short Fqq94f6-Qvs = 445 views, 5 likes, 1 comment ~18 h after going public; escalator 1,990 /
  18 likes / 0 comments; lock Short 4 (Analytics: 8 views, 65% avg viewed); lock long 0. Per-video retention/traffic not in the
  Analytics API yet. Why the IQ Short flopped (picture check): off-niche for a machines channel (YouTube tests a new Short on
  people like our last viewers); frame 0 = small cartoon guy in an empty room (same mistake as escalator v1); the middle is the
  SAME desk shot for ~20 s while 8 numbers are read; no danger, no mechanism, flat 2D. Owner rule: proven winners only.
- Lock long fix (same day): new title "The "Unpickable" Locks That Got Picked Anyway" + realistic 3D picked-lock thumbnail
  (old one showed no lock and said 2,000 vs the title's 2,700). Re-check views 3 days after the change.

## 2026-12-07 17:00 UTC — lock long CTR check (scheduled task)
- vidIQ thumbnail_ctr report could not run: the vidIQ browser extension is not connected (no credits spent; 9 add-on credits left, renewal 2026-12-30).
- YouTube Data API: 86haCgrJRZ0 now titled "The "Unpickable" Locks That Got Picked Anyway." (owner applied the new title) → 1 view, 0 likes, 0 comments. Analytics API Dec 4–6: 0 views counted yet (≈48 h lag).
- CTR not readable here (the Analytics API has no impressions/CTR). With ~1 view there are too few impressions for CTR to mean anything.
- The old rule "swap in thumbnail_burglar if CTR < 4%" is out of date: the owner already tried the robber thumbnail and it flopped; the current pick is the new cartoon "UNPICKABLE" thumbnail (2026-12-06). Next step: owner reads Studio → Analytics → Reach (impressions + CTR) in a few days; the realistic lock-picking Short can feed it ("full video on my channel").

## 2026-12-07 evening — owner's Studio screenshots (since published)
Owner rule: don't spend vidIQ credits on our own analytics — ask him for Studio screenshots. Lock long: 0 views → no CTR to read.

| Short | Views | Stayed to watch | Avg viewed | Avg duration | Likes | Subs | Traffic |
|---|---|---|---|---|---|---|---|
| Escalator (0:23, posted Dec 5 1 am) | 2.0K (986 unique, 1.0K engaged) | **58.5%** | **95%** | 0:21 | 18 | +1 | Shorts feed 97.5%, search 1.8%; 48-h views now 75 (spike is over) |
| AI IQ (0:36, posted Dec 6 1 am) | 503 (149 engaged) | **32.0%** | 78% | 0:28 | 7–8 | +1 | Shorts feed 456, search 39 |

What it teaches:
- **The IQ Short died in the first second, not in the middle.** Only 32% chose to keep watching (escalator 58.5%), but those who stayed watched 78%. Fix = the opening frame/line, exactly the diagnosis from 12-06 (weak first frame, off-niche).
- **The escalator is our best-held Short so far** (58.5% stayed, 95% watched, loops) but YouTube stopped pushing it at ~2K: 0 shares. Next Shorts need a reason to share/comment (the pick Short ends "Would you notice?").
- Viewers: male 25–34; US 28%, Philippines 14%, Saudi 5% (escalator).

## 2026-12-08 — why our views come in bursts (YouTube Analytics API, free; no vidIQ credits)
- Channel to date: ~2,403 Shorts views; **Shorts feed 2,318 (96.5%)**, search 66, everything else tiny. No subscriber base yet.
  Daily: Dec 4 = 1,843, Dec 5 = 563 (escalator spike then drop). Airplane Short ≈1,833; "60 years" lock clip 1,139 (20 likes, 2 comments).
  Master key + heist show 0 because they are SCHEDULED (owner) — not a result.
- Why the stair-steps: YouTube shows a new Short to a small seed group, then widens it or stops depending on how those
  viewers react (YouTube Shorts lead, TechCrunch 2023-08-25). With ~97% of views from the feed and no subs, every Short
  lives or dies on those test rounds → burst, pause, maybe another burst, then flat. That's normal for a new Shorts channel.
- Old-channel comparison: since 2025-03-31 YouTube counts every play/replay as a Short view; the old count is now
  "engaged views" (TechCrunch 2025-03-26). Our escalator: 2.0K views but ~1.0K engaged. Old channel not connected → unverified.
- Lever that we control: "stayed to watch" (escalator 58.5%, IQ 32%). Target 70%+. Ask owner for airplane + "60 years" Studio numbers.
- Owner 2026-12-09: the old channel was BEFORE 2025, mostly Shorts, "Top 5 / ranking" videos (e.g. best skiing moments).
  So its counts were the old style (= today's "engaged views"), and a countdown keeps people waiting for #1. Studio numbers for
  both channels requested via docs/CHROME_STATS_PROMPT.md (the cloud session can't drive his Chrome).

## 2026-12-09 17:50 Riyadh — full Studio read (owner's Chrome extension, docs/CHROME_STATS_PROMPT.md)
| Short | Len | Views | Engaged | Stayed | Avg viewed | Shares | Days of views |
|---|---|---|---|---|---|---|---|
| 60 years lock clip | 0:49 | 1,174 | 669 | **61.0%** | 82% | 0 | 547 → 627 (still going) |
| Escalator | 0:23 | 2,002 | 1,024 | 58.8% | 95% | 0 | 1,836 → 151 → 10 → 3 |
| Airplane | 0:35 | 1,859 | 912 | 50.8% | **54%** | 0 | 893 → 946 → 20 |
| Heist clip | 0:42 | 305 | 130 | 47.1% | – | 0 | day 1 only |
| AI IQ | 0:36 | 519 | 154 | 32.2% | 79% | 0 | 412 → 62 → 39 → 7 |
| Burglar key (first Short) | 0:25 | 7 | 2 | 16.7% | – | 0 | almost never shown |
Lock long: 3 impressions, 3 views. Audience: 100% new viewers, +3 subs in 28 days, men 67%, 25–44 = 62%, US 21%.
Lessons:
- **0 shares on ~5,900 views, 100% new viewers.** Every Short = one 1–2 day test, then flat. No second waves at all.
- **Airplane lost half its viewers between 0:05 and 0:14**: the turbulence tension is resolved at 0:04 ("smooth again"),
  the same seat shot holds ~8 s, then cuts to an abstract grey wing slice. Rule: never resolve the danger before the payoff;
  change the picture every 2–3 s; show the real machine, not an abstract diagram, in the first 15 s.
- **60 years clip: big drop at 0:47–0:48 (82% → 60%) = the "it's on my channel" ending.** Spoken channel CTAs at the end
  kill the loop. (Lock picking Short already has none.)
- Search terms are random ("owls are cats", "shadow slave") → YouTube hasn't matched us to a niche audience yet.
- Old channel = "Ranknoroc" (50 subs). The extension's account switch was blocked; owner must switch accounts himself, then rerun Part 2.

## 2026-12-22: full read for the channel review (YouTube Analytics API, free; data to Dec 20)
| Video | Views | Engaged | Engaged ÷ views | Avg % viewed | Shares | Subs |
|---|---|---|---|---|---|---|
| Escalator | 2,004 | 1,025 | 51% | 95% | 0 | 1 |
| Master key | 1,892 | 813 | 43% | 84% | 0 | 0 |
| Airplane Short | 1,848 | 914 | 49% | 54% | 0 | 2 |
| Lock picking (realistic 3D, no character; posted Dec 10 as "Why your lock is easier to open than you think") | 1,699 | 819 | 48% | **101%** | 0 | 1 |
| 60 years lock clip | 1,170 | 667 | **57%** | 82% | 0 | 0 |
| Heist clip | 769 | 387 | 50% | 57% | 0 | 1 |
| AI IQ | 524 | 160 | 31% | 79% | 0 | 1 |
| Lock long / burglar key / airplane long (public Dec 16) | 7 / 7 / 1 | | | | 0 | 0 |
- Engaged ÷ views is only a stand-in for "stayed to watch" (Studio on Dec 9: escalator 58.8, 60 years 61, IQ 32.2). Ask the owner for the
  lock-picking and master-key "stayed to watch" numbers.
- **Nothing new reached viewers after Dec 10: 2,426 views that day → 0–3 a day from Dec 15.** Each Short lives 1–2 days, so not posting = zero views.
- No breakout: the best five Shorts all stopped at 1.2–2.0K whatever the style. 9 Shorts is too few to call a style winner.
- Lock picking held best to the end (loops), but about half still swiped at the start. **The opening second is the problem, not the middle.**
- Long videos get no impressions yet. Don't build new ones until Shorts bring an audience.
- Audience: 13–17 = 15%, 18–24 = 15%, 25–34 = 36%, 35–44 = 24%. Traffic: Shorts feed 96%.

## 2026-12-28 10:45 UTC: crush Short (Vmz5Ei3_kcU) after 12 hours (owner's Studio screenshot + free YouTube API)
- Views: 45 (API) / 57 (watch page). **Stayed to watch 88.9%**, swiped away 11.1%, average view 0:19 on a 17.4 s video (**about 109%, people rewatch**), 1 like, 0 shares, 0 comments.
- Our best before: 61% stayed (60 years clip), 101% watched (lock picking). So both are channel records, BUT the sample is tiny: 88.9% is exactly 8 of 9 (or 16 of 18, 24 of 27…). The impressions number was not in the screenshot.
- Checked: public, not made for kids, processed, no country blocks, comments open. Nothing technical is holding it back.
- Slower start than escalator (1,836 on day 1), airplane (893) and 60 years (547). Likely reasons (a guess, not proven): new topic for this channel, nothing new had reached viewers since Dec 10, 4 subscribers.
- Read again at 48 h: impressions, stayed, shares, age group. Rule: stayed ≥ 70% after a few hundred impressions = make part 2 with the same cast.

## 2026-12-29 23:00 UTC: crush Short at 48 h + where every video's views came from (YouTube Analytics API, free)
Crush: 132 views on the public counter; the traffic report (still catching up) covers 54: **search 48, Shorts feed 2**, subscribers 4. 105% watched, 0 shares.
| Video | Shorts feed views | How it was uploaded |
|---|---|---|
| Escalator / master key / airplane / lock picking / 60 years / heist / AI IQ | 1,949 / 1,843 / 1,789 / 1,645 / 1,117 / 746 / 459 | owner, by hand in Studio |
| Burglar key (first Short) | **1** | by Claude, through a tool (Composio) |
| Crush Short | **2** | by Claude, through a tool (vidIQ) |
- **Both tool-uploaded Shorts never got into the feed; all seven hand-uploaded ones did.** Only 2 cases, and both had another possible reason (first video ever; new topic after a quiet spell). No official YouTube statement found. Suspicion, not proof, but free to avoid.
- The crush Short's audience question ("made for kids?") was never answered in the upload (API field missing; it is "false" on lock picking, master key and heist). Owner to set "No" in Studio.
- CORRECTION to the 12-hour note: 88.9% stayed was almost certainly about 9 feed impressions, so it says nothing about the video. The crush topic is UNTESTED, not proven bad.
- **Owner decision 2026-12-29:** back to the how-things-work niche; crush parked for later; the OWNER uploads videos from now on. Claude never uploads; it delivers the file + title + description + tags + pinned comment.
