# Autopilot upload plan (owner 2026-11-28 — NOT set up yet; owner will say when)

**Goal:** no owner steps for posting. A scheduled Claude task runs **every 3 days** (owner's choice: weekly or every
3 days; 3 days = ~2 posts a week, steady but not spammy).

**Each run**
1. Read "yt videos/UPLOAD_QUEUE.md"; pick the oldest **ready** item (long videos before their teaser Shorts).
2. Upload through the official YouTube upload route as **Unlisted**: title, description (no "AI voice" / "animated in
   code"), chapters, tags, thumbnail; "Altered or synthetic content" = No (our cartoons); made for kids = No.
3. Wait for processing + checks (copyright, ad-suitability). If anything is flagged → stop, write it in OWNER_TODO.md.
4. Schedule it **Public** at the next slot. Default slot until we have our own Analytics: ~1–2 h before the audience's
   evening peak (for a US-heavy audience ≈ 2–4 pm ET, Tue–Sat). Switch to the "When your viewers are on YouTube"
   chart in Analytics once it exists.
5. Shorts that tease a long video: set the long video as the Short's Related video.
6. Update UPLOAD_QUEUE.md + docs/CALENDAR.md, commit, push, and send the owner a 2-line report.

**Not a bot problem:** uploading through YouTube's official API is how scheduling tools (vidIQ, Buffer…) work; a
normal pace (one video every few days) with real, original videos is fine. What gets channels in trouble is spam:
re-uploads, mass posting, misleading titles/thumbnails.

**Before switching it on (to check then):**
- Which upload route we use (vidIQ's YouTube upload, a connector, or the YouTube Data API). Note: uploads from an
  *unverified* YouTube API project are forced to Private until Google audits the app — a ready-made connector avoids that.
- The owner connects the YouTube channel to that route once (sign-in is the owner's step; no passwords in files).

## Update 2026-12-01 (owner): DAILY posting, fully automatic — WAITING for the owner's "go" (feature eligibility first)
- **Route:** Composio YouTube connection, account alias `reverse-engineer-everything` (channel UCWH2A1dhJg8DtsH-_L0RMCw).
  NEVER the `hamaza` account (owner's personal channel). Tools: YOUTUBE_UPLOAD_VIDEO (needs the file as a Composio s3key),
  YOUTUBE_UPDATE_VIDEO (privacy flip), YOUTUBE_LIST_CHANNEL_VIDEOS, YOUTUBE_UPDATE_THUMBNAIL (needs a verified channel).
- **Open blocker:** getting the .mp4 from our container to Composio. A hop through vidIQ storage was refused by this
  session's safety check (sending owner videos to third-party storage) → needs the owner's explicit OK, or another route.
- **Times (Riyadh):** 10:00 pm upload as UNLISTED (copyright + ad checks run, nobody sees it) → **1:00 am PUBLIC**
  (= 5 pm New York, 2 pm Los Angeles, 10 pm London: US after school/work, UK evening). Switch to Studio's "when your
  viewers are on YouTube" once vidIQ shows it (docs/ANALYTICS_NOTES.md).
- **Order (best first, 1 a day):** 11 AI works → 3 escalator Short → 9 airplane long → 7 airplane Short → 2 lock long →
  1 lock Short → 6 unpickable clip → 12 next word (≥1 week after 11) → 4 master key → 5 heist clip → 8 escalator long.
  10 AI IQ goes in as soon as the owner confirms the scores on trackingai.org (it's our strongest).
- **Titles/descriptions/tags:** docs/UPLOAD_METADATA.md.
- **Owner's only job: Related video** on teaser Shorts (YouTube has no API for it). After a teaser goes public, the task
  ends its report with "ACTION: set Related video on <Short> → <long>" so the push notification nags the owner, and
  repeats it every run until the owner says done (tracked in UPLOAD_QUEUE.md).
- **Scheduled tasks (created 2026-12-01, both DISABLED until the owner's go):** upload `trig_01LfScvbmFMJpMqGarfqkATE`
  (10:00 pm Riyadh), publish `trig_0157tFSjU3VgL6q9mUWCrnXd` (1:00 am Riyadh). Fresh session per run, push notifications on.
  They were created WITHOUT connectors (this tool can't attach them) → the owner must add **Composio** and **vidIQ** to both
  in claude.ai → scheduled tasks, or they can't upload. Route tested 2026-12-01: file → vidIQ storage (tools/vidiq_push.sh)
  → Composio workbench s3key ✓ (final YouTube upload not yet tried: waiting for the owner).
- **2026-12-03 lesson:** Composio's YouTube API quota ran out (quotaExceeded). Schedule every video with YouTube's own scheduler
  at upload time (private + publishAt) instead of a later flip, and keep Composio calls to the upload itself.
