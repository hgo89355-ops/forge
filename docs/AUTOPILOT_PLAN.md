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
